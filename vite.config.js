import { defineConfig, transformWithEsbuild } from "vite";
import react from "@vitejs/plugin-react";
import obfuscatorPlugin from "vite-plugin-javascript-obfuscator";
import fs from "fs";
import path from "path";

/**
 * Every `process.env.REACT_APP_*` name referenced anywhere in `src`.
 *
 * Needed because a `define` is only generated for variables that are actually
 * SET, and the two sets differ: `REACT_APP_GOOGLE_CLIENT_ID` is read by
 * src/index.js but is absent from .env.local. With no define for it the
 * expression survived minification into the shipped bundle as a live
 * `process.env` property access — which is at best `undefined` and at worst a
 * ReferenceError, since `process` does not exist in a browser.
 *
 * Scanning the source instead of trusting the env file means every reference
 * gets a define regardless of which .env the build used, so no `process.env`
 * can ever reach the output.
 */
function referencedEnvNames(dir, found = new Set()) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      referencedEnvNames(full, found);
    } else if (/\.(js|jsx|ts|tsx)$/.test(entry.name)) {
      const src = fs.readFileSync(full, "utf8");
      for (const m of src.matchAll(/process\.env\.(REACT_APP_[A-Z0-9_]+)/g)) {
        found.add(m[1]);
      }
    }
  }
  return found;
}

/**
 * Vite configuration — replaces Create React App (react-scripts) + craco.
 *
 * Four things here are non-obvious and load-bearing. Read them before changing
 * anything, because each one is working around a real property of this codebase
 * rather than being a stylistic preference.
 */
export default defineConfig(({ mode }) => {
  /**
   * (1) ENVIRONMENT VARIABLES — deliberately NOT Vite's `loadEnv`.
   *
   * Vite's own env loading would break this project. It always loads
   * `.env.local` on top of `.env.[mode]`, and `.env.local` here holds the DEV
   * API URLs — so `vite build --mode production` would silently ship a bundle
   * pointing at the dev backend.
   *
   * Instead the npm scripts keep using `env-cmd -f .env.<target>`, exactly as
   * they did under CRA, which puts the chosen file's variables on `process.env`
   * before Vite starts. We read them from there, so environment selection
   * behaves identically to before this migration and there is one less thing to
   * re-verify per environment.
   *
   * Each variable is defined individually rather than replacing `process.env`
   * wholesale: a blanket `define` of `process.env` would break
   * `process.env.NODE_ENV`, which is used in the app and injected by Vite.
   */
  const names = new Set([
    // set in the .env file this build was invoked with
    ...Object.keys(process.env).filter((k) => k.startsWith("REACT_APP_")),
    // referenced in source, whether or not this .env happens to set it
    ...referencedEnvNames(path.resolve(__dirname, "src")),
  ]);

  const clientEnv = Object.fromEntries(
    [...names].map((key) => [
      `process.env.${key}`,
      // An unset variable becomes the literal `undefined`, matching CRA, rather
      // than being left as a live property access on a non-existent `process`.
      JSON.stringify(process.env[key] ?? undefined) ?? "undefined",
    ]),
  );

  // Read by a handful of files and by some dependencies; Vite does not inject
  // it into `process.env` the way CRA did.
  clientEnv["process.env.NODE_ENV"] = JSON.stringify(
    mode === "production" ? "production" : "development",
  );

  return {
    plugins: [
      /**
       * (2b) FAST REFRESH FOR JSX-IN-`.js` — dev server only.
       *
       * @vitejs/plugin-react decides whether a file gets React Fast Refresh by
       * looking at its code BEFORE esbuild runs: a `.js` file still holding raw
       * JSX has no `react/jsx-dev-runtime` import yet, so it is treated as
       * non-React and never becomes an HMR boundary. A change to any CSS
       * module (or component) imported from such a file then bubbles up with
       * no boundary to accept it and Vite reloads the WHOLE page.
       *
       * Compiling the JSX in `src/**.js` first (this runs before plugin-react)
       * makes the jsx-dev-runtime import visible, so those files get Fast
       * Refresh like `.jsx` files do. Goes away together with the `.js`->`.jsx`
       * rename described in (2) above. Build output is untouched.
       */
      {
        name: "jsx-in-js-for-fast-refresh",
        enforce: "pre",
        apply: "serve",
        async transform(code, id) {
          const file = id.split("?")[0];
          if (!/\/src\/.*\.js$/.test(file.replace(/\\/g, "/"))) return null;
          return transformWithEsbuild(code, file, {
            loader: "jsx",
            jsx: "automatic",
            jsxDev: true,
          });
        },
      },
      react(),

      /**
       * (2c) JAVASCRIPT OBFUSCATION — production build only.
       *
       * Client requirement: the shipped bundle must not be easy to read.
       * Runs AFTER the JSX/esbuild transform (the plugin is enforce:"post"), on
       * the app's own source only — node_modules is excluded, otherwise every
       * vendor library (antd, moment, mqtt, Apryse client code...) would be
       * obfuscated too, which multiplies build time and bundle size for no gain.
       *
       * Options are deliberately moderate. The heavy ones (controlFlowFlattening,
       * deadCodeInjection, selfDefending, debugProtection) grow the bundle a lot,
       * slow the app at runtime and are the usual cause of "works in dev, blank
       * page in prod". renameProperties is OFF on purpose: it would rename the
       * keys of API request/response objects and Redux state.
       *
       * Opt out for a quick local build with  OBFUSCATE=false  in the
       * environment. Obfuscation is not security: nothing secret may be in the
       * frontend, whatever is done to the bundle.
       */
      ...(mode === "production" && process.env.OBFUSCATE !== "false"
        ? [
            obfuscatorPlugin({
              apply: "build",
              include: [/\/src\/.*\.(js|jsx)$/],
              exclude: [/node_modules/, /\.test\.(js|jsx)$/],
              options: {
                target: "browser",
                compact: true,
                simplify: true,
                identifierNamesGenerator: "hexadecimal",
                renameGlobals: false,
                renameProperties: false,
                // Module specifiers MUST stay literal strings. The obfuscator
                // otherwise moves them into its string array, turning
                // import("../x") into import(_0xabc(1)); Rollup can then no
                // longer see the dependency, emits no chunk for it, and at run
                // time the browser requests the raw source path (404 on every
                // lazy route). Covers relative paths, the "@/" alias and the
                // packages loaded with a dynamic import().
                reservedStrings: [
                  "^\\.{1,2}/",
                  "^@/",
                  "^@pdf-lib/",
                  "^@pdftron/",
                  "^html2pdf\\.js$",
                  "^pdf-lib$",
                ],
                stringArray: true,
                stringArrayRotate: true,
                stringArrayShuffle: true,
                // 1 = EVERY string goes into the encoded array. At 0.75 a quarter
                // of them stayed readable (e.g. API response codes such as
                // ERM_AuthService_AuthManager_Verify2FAOTP_01).
                stringArrayThreshold: 1,
                stringArrayEncoding: ["base64"],
                numbersToExpressions: true,
                splitStrings: false,
                // object keys (e.g. a map of response codes) are not strings, so
                // they need this to be hidden too
                transformObjectKeys: true,
                controlFlowFlattening: false,
                deadCodeInjection: false,
                selfDefending: false,
                debugProtection: false,
                sourceMap: false,
              },
            }),
          ]
        : []),
    ],

    /**
     * (2d) STRIP DEBUG OUTPUT FROM PRODUCTION (and only production).
     *
     * esbuild runs BEFORE the obfuscator, so this has to happen here: once the
     * obfuscator has turned `console.log` into `console[_0x1a2b(3)]`, nothing
     * can recognise and drop it any more. `debugger` is removed; console.log /
     * debug / info are marked pure so the calls go but any side effects in their
     * arguments stay. console.error and console.warn are kept on purpose.
     *
     * Only when the build is for the real production environment
     * (REACT_APP_ENV === "prod": .env.production and .env.pso, the same test
     * src/commen/disableConsole.js uses). UAT, staging and local builds keep
     * every console call, so problems there can still be traced from the
     * browser console.
     */
    esbuild:
      mode === "production" && process.env.REACT_APP_ENV === "prod"
        ? {
            drop: ["debugger"],
            pure: ["console.log", "console.debug", "console.info"],
          }
        : {},

    /**
     * (2) JSX LIVES IN `.jsx` FILES — keep it that way.
     *
     * esbuild parses `.js` as plain JavaScript, so JSX in a `.js` file fails to
     * compile. Worse, @vitejs/plugin-react only adds Fast Refresh to files whose
     * name ends in `x` (it runs before esbuild, on the raw source), so a
     * component in a `.js` file gets no HMR boundary and every save of it
     * triggers a full page reload. New components go in `.jsx`.
     */
    optimizeDeps: {
      /**
       * Without this, Vite's dependency scanner globs EVERY .html in the project
       * and treats each as an entry point — including Apryse's own bundled UI
       * (public/webviewer/lib/ui/index.html, .../core/pdf/iframe.html), the
       * font-icon demo page and talk-chat's print.html. Those are third-party or
       * standalone documents, not app entries, and scanning them produced
       * spurious "Failed to scan for dependencies" errors on dev start.
       *
       * The app has exactly one entry.
       */
      entries: ["index.html"],

      /**
       * moment and its locale files MUST be pre-bundled in the same pass.
       *
       * `import "moment/locale/ar"` works by side effect: it calls
       * `defineLocale` on the moment singleton it imports. If Vite discovers the
       * locales in a later optimize pass than moment itself, it produces two
       * separate copies of moment's implementation — observed here as
       * chunk-CR4OMIWS (147 kB) and chunk-R5GOII4R (128 kB), each containing its
       * own `defineLocale`. The locales then register on an instance the app
       * never uses, and every non-English date silently renders in English.
       *
       * Listing them here forces one pass and one instance. Production is not
       * affected (Rollup dedupes), so this is a dev-only correctness fix — which
       * is exactly the kind that gets missed, because the build looks fine.
       *
       * Keep in sync with the `moment/locale/*` imports in
       * components/elements/calendar/Calendar.jsx and
       * components/elements/time_picker/Time_picker.jsx.
       */
      include: [
        "moment",
        "moment/dist/locale/ar",
        "moment/dist/locale/ar-sa",
        "moment/dist/locale/fr",
        "moment/dist/locale/en-gb",
      ],
    },

    define: clientEnv,

    resolve: {
      alias: [
        // Used by ~312 imports. Was provided by craco under CRA.
        { find: "@", replacement: path.resolve(__dirname, "src") },

        /**
         * Pin `moment` to its ESM build.
         *
         * A locale file registers itself by side effect on whichever moment copy
         * it imports, so everything must end up on ONE instance. It did not:
         * moment's package main is the UMD `moment/moment.js`, and Vite's
         * dependency optimiser bundled the CommonJS locale files into a second
         * private copy. Executing the optimised output proved the consequence —
         * `moment.locales()` returned only `en`, and `moment.locale("ar")`
         * silently fell back to English. Every Arabic and French date in dev
         * rendered in English, with no error anywhere.
         *
         * `moment/dist/moment.js` and `moment/dist/locale/*` are true ESM and
         * import each other by relative path, so aliasing the bare specifier to
         * the ESM build puts the app, antd, moment-timezone and the locale files
         * all on the same module. The exact-match regex matters: a plain "moment"
         * alias would also rewrite `moment-timezone` and `moment/dist/...`.
         *
         * Paired with the `moment/dist/locale/*` imports in
         * components/elements/calendar/Calendar.jsx and
         * components/elements/time_picker/Time_picker.jsx — the two must agree.
         */
        {
          find: /^moment$/,
          replacement: path.resolve(
            __dirname,
            "node_modules/moment/dist/moment.js",
          ),
        },
      ],
    },

    server: {
      // CRA's default, so existing bookmarks, CORS allow-lists and OAuth
      // redirect URIs registered against localhost:3000 keep working.
      port: 3000,
      open: false,
    },

    build: {
      /**
       * (3) OUTPUT DIRECTORY.
       *
       * CRA emitted to `build/`; Vite defaults to `dist/`. Kept as `build/` so
       * deployment scripts, CI config and `.gitignore` need no changes.
       */
      outDir: "build",

      /**
       * (4) SOURCE MAPS OFF.
       *
       * Same decision as the CRA setup: source maps were the single largest
       * slice of production build time, and nothing consumes them. Set to true
       * temporarily if you need to debug a production bundle.
       */
      sourcemap: false,

      /**
       * (4b) FEWER, BIGGER CHUNKS.
       *
       * Opening a page makes the browser fetch every chunk (JS + CSS) it depends
       * on at the same time. With many tiny chunks (icons, helpers, one per small
       * component) that is 30-40 parallel requests over one HTTP/2 connection, and
       * on the production proxy part of them stall for 20-30 s or die with
       * ERR_HTTP2_PROTOCOL_ERROR, leaving pages unstyled or broken. Rollup merges
       * chunks smaller than this size into a neighbour that is always loaded with
       * them, which cuts the request count without changing what loads when.
       */
      /**
       * One CSS file for the whole app instead of ~90 per-chunk CSS files.
       * Opening a page used to request every CSS chunk of the shell and of the
       * page next to its JS (19 of the 54 files of the Dashboard shell). The
       * production IIS rate limit (dynamicIpSecurity) answered 403 to part of
       * those, and a missing CSS file left sidebar/page unstyled. With one file
       * (loaded from index.html) the cascade order is also the same on every
       * load, as it was before the routes were split. To go back to per-chunk
       * CSS, delete this option.
       */
      cssCodeSplit: false,
      rollupOptions: {
        output: {
          experimentalMinChunkSize: 50 * 1024,
        },
      },
    },

    /**
     * (5) TESTS — Vitest.
     *
     * Deliberately configured here rather than in a separate vitest.config.js so
     * tests resolve modules exactly the way the app does: the same `@` alias, the
     * same JSX-in-`.js` loader, the same moment pinning. A separate config drifts
     * from the build config and then tests pass against a module graph the app
     * never actually uses.
     *
     * `environment: "jsdom"` because the code under test is DOM-dependent — the
     * XFDF pipeline runs on DOMParser/XMLSerializer, which do not exist in Node.
     *
     * Run with `npm test` (watch) or `npm run test:run` (single pass, for CI).
     */
    test: {
      environment: "jsdom",
      include: ["src/**/*.{test,spec}.{js,jsx}"],
      // The app is not global-test-API based; import { describe, it, expect }
      // explicitly so a test file reads as ordinary module code.
      globals: false,
    },
  };
});
