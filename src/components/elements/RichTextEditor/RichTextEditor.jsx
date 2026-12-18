import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Extension } from "@tiptap/core";
import { TextStyle, Color, FontSize } from "@tiptap/extension-text-style";
import Highlight from "@tiptap/extension-highlight";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import { useTranslation } from "react-i18next";
import styles from "./RichTextEditor.module.css";

// TipTap based replacement for the Quill editor used in Minutes.
//
// The saved HTML stays compatible with what Quill wrote, so the backend, the
// exports and the display CSS (App.css `.ql-font-*`) keep working:
//  - fonts are stored as <span class="ql-font-comic"> (same as Quill)
//  - colours are inline styles, headings are <h2>-<h4>, lists / quotes are plain HTML
//  - a blank line is <p><br></p>

const fontFamilyOf = (value) =>
  ({
    impact: "Impact, sans-serif",
    courier: "Courier, monospace",
    comic: '"Comic Sans MS", cursive',
    Montserrat: "Montserrat, sans-serif",
  })[value];

export const EDITOR_FONTS = [
  { value: "impact", label: "Impact" },
  { value: "courier", label: "Courier" },
  { value: "comic", label: "Comic Sans MS" },
  { value: "Montserrat", label: "Montserrat" },
];
const DEFAULT_FONT = "Montserrat";
const FONT_SIZES = ["12px", "14px", "16px", "18px", "20px", "24px"];
const DEFAULT_SIZE = "14px";
const ALIGNS = ["left", "center", "right", "justify"];

// small inline icons (kept here so the toolbar has no extra dependency)
const Icon = ({ children }) => (
  <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
    {children}
  </svg>
);
// Custom dropdown (the native <select> looked dated and, by taking focus, made the
// editor lose its cursor). Opens upwards because the toolbar sits under the text.
const Dropdown = ({ value, options, onSelect, className = "", title }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  const current = options.find((o) => o.value === value) || options[0];
  return (
    <div ref={ref} className={`${styles.dropdown} ${className}`}>
      <button
        type='button'
        title={title}
        className={`${styles.dropdownButton} ${open ? styles.dropdownOpen : ""}`}
        style={current.style}
        onClick={() => setOpen((o) => !o)}>
        <span className={styles.dropdownLabel}>{current.label}</span>
        <svg width='10' height='14' viewBox='0 0 10 14' aria-hidden='true'>
          <path d='M5 1 2 5h6zM5 13 2 9h6z' fill='currentColor' />
        </svg>
      </button>
      {open && (
        <ul className={styles.dropdownMenu} role='listbox'>
          {options.map((o) => (
            <li
              key={o.value}
              role='option'
              aria-selected={o.value === value}
              className={`${styles.dropdownItem} ${o.value === value ? styles.dropdownItemActive : ""}`}
              style={o.style}
              onClick={() => {
                onSelect(o.value);
                setOpen(false);
              }}>
              {o.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const BLOCKS = [
  { value: "0", label: "Normal" },
  { value: "2", label: "Heading 1", style: { fontSize: "20px", fontWeight: 700 } },
  { value: "3", label: "Heading 2", style: { fontSize: "17px", fontWeight: 700 } },
  { value: "4", label: "Heading 3", style: { fontSize: "15px", fontWeight: 700 } },
];

const AlignIcon = ({ type }) => {
  const lines = {
    left: [[3, 21], [3, 15], [3, 21], [3, 13]],
    center: [[3, 21], [7, 17], [3, 21], [8, 16]],
    right: [[3, 21], [9, 21], [3, 21], [11, 21]],
    justify: [[3, 21], [3, 21], [3, 21], [3, 21]],
  }[type];
  return (
    <Icon>
      {lines.map(([x1, x2], i) => (
        <line key={i} x1={x1} y1={6 + i * 4} x2={x2} y2={6 + i * 4} />
      ))}
    </Icon>
  );
};

// font attribute on the text-style mark, read from / written as a Quill class
const QuillFont = Extension.create({
  name: "quillFont",
  addGlobalAttributes() {
    return [
      {
        types: ["textStyle"],
        attributes: {
          quillFont: {
            default: null,
            parseHTML: (element) => {
              const match = /(?:^|\s)ql-font-(\S+)/.exec(
                element.getAttribute("class") || "",
              );
              return match ? match[1] : null;
            },
            renderHTML: (attributes) =>
              attributes.quillFont
                ? { class: `ql-font-${attributes.quillFont}` }
                : {},
          },
        },
      },
    ];
  },
});

// Pasted <p> paragraphs have no blank line between them (their gap is only margin).
// Add one between consecutive text paragraphs, unless the source already has it.
const keepParagraphGap = (html) => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const hasText = (el) => (el.textContent || "").trim().length > 0;
  Array.from(doc.body.children).forEach((el) => {
    const next = el.nextElementSibling;
    if (
      el.tagName === "P" &&
      next &&
      next.tagName === "P" &&
      hasText(el) &&
      hasText(next)
    ) {
      const blank = doc.createElement("p");
      blank.appendChild(doc.createElement("br"));
      el.after(blank);
    }
  });
  return doc.body.innerHTML;
};

// Pasted text keeps the font of the page it was copied from, which is none of the
// editor's fonts, so it came out in another font than the one in use (only the very
// first paste into an empty editor got the chosen font). Give text without its own
// editor font (ql-font-*) the font in use at the cursor.
const withEditorFont = (html, font) => {
  if (!font || /ql-font-/.test(html)) return html;
  const doc = new DOMParser().parseFromString(html, "text/html");
  const fontClass = `ql-font-${font}`;
  // Every text gets the font on ALL the <span>s around it (or on a new <span> when it
  // has none): nested spans each become a text-style mark and the inner one replaces
  // the outer one, so a font set only on the outer span would be lost.
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) {
    if ((walker.currentNode.nodeValue || "").trim()) {
      textNodes.push(walker.currentNode);
    }
  }
  textNodes.forEach((node) => {
    let spanCount = 0;
    for (let el = node.parentElement; el && el !== doc.body; el = el.parentElement) {
      if (el.tagName === "SPAN") {
        el.classList.add(fontClass);
        spanCount += 1;
      }
    }
    if (!spanCount) {
      const span = doc.createElement("span");
      span.className = fontClass;
      node.replaceWith(span);
      span.appendChild(node);
    }
  });
  return doc.body.innerHTML;
};

// TipTap prints a blank paragraph as <p></p>; keep Quill's <p><br></p> so it still
// shows as a line everywhere the HTML is displayed.
const toStoredHtml = (editor) =>
  editor.isEmpty ? "" : editor.getHTML().replace(/<p><\/p>/g, "<p><br></p>");

const RichTextEditor = forwardRef(function RichTextEditor(
  {
    value = "",
    onChange,
    placeholder = "",
    direction = "ltr",
    className = "",
    height,
  },
  ref,
) {
  // follow the app language itself (not only the parent's value, which is read from
  // localStorage and can be a render behind when the language is switched)
  const { i18n } = useTranslation();
  const dir = i18n?.language
    ? String(i18n.language).startsWith("ar")
      ? "rtl"
      : "ltr"
    : direction;
  const placeholderRef = useRef(placeholder);
  placeholderRef.current = placeholder;
  const lastEmitted = useRef(value || "");
  const lastFont = useRef(DEFAULT_FONT);
  const wasEmpty = useRef(!value);
  // Marks picked from the toolbar with just a cursor (no selection), e.g. the font
  // chosen before typing. ProseMirror drops such "stored marks" when the editor
  // regains focus after the toolbar click, so the next typed text came out in the
  // default font. They are kept here and put back as the first character is typed.
  const pendingStored = useRef(null);
  const [alignOpen, setAlignOpen] = useState(false);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] }, link: false }),
      TextStyle,
      Color,
      FontSize,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      QuillFont,
      Placeholder.configure({ placeholder: () => placeholderRef.current }),
    ],
    content: value || "",
    editorProps: {
      transformPastedHTML: (html, view) => {
        const { selection, storedMarks } = view.state;
        const marks = storedMarks || selection.$from.marks();
        const cursorFont = marks.find((m) => m.type.name === "textStyle")?.attrs
          ?.quillFont;
        return withEditorFont(
          keepParagraphGap(html),
          cursorFont || lastFont.current,
        );
      },
      handleTextInput: (view, from, to) => {
        const pending = pendingStored.current;
        pendingStored.current = null;
        const { state } = view;
        if (pending && from === to && from === pending.pos && !state.storedMarks) {
          view.dispatch(state.tr.setStoredMarks(pending.marks));
        }
        return false;
      },
    },
    onUpdate: ({ editor: ed }) => {
      // First text of an empty editor gets the font to use (the one last chosen,
      // else the default), like a word processor, unless the text brings its own.
      const nowEmpty = ed.isEmpty;
      if (
        wasEmpty.current &&
        !nowEmpty &&
        !ed.getHTML().includes("ql-font-")
      ) {
        const { from, to } = ed.state.selection;
        ed.chain()
          .selectAll()
          .setMark("textStyle", { quillFont: lastFont.current })
          .setTextSelection({ from, to })
          .run();
        return; // the chain above triggers another update with the final HTML
      }
      wasEmpty.current = nowEmpty;
      const html = toStoredHtml(ed);
      lastEmitted.current = html;
      onChangeRef.current?.(html);
    },
  });

  // Clicking back into the editor clears ProseMirror's stored marks, so the toolbar
  // briefly fell back to the font of the text under the cursor and the chosen font
  // only came back once something was typed. While the cursor has not moved, put
  // the remembered marks back right away; once it moves, forget them.
  useEffect(() => {
    if (!editor) return undefined;
    const restore = () => {
      const pending = pendingStored.current;
      if (!pending) return;
      const { selection, storedMarks } = editor.state;
      if (!selection.empty || selection.from !== pending.pos) {
        pendingStored.current = null;
        return;
      }
      if (!storedMarks) {
        editor.view.dispatch(editor.state.tr.setStoredMarks(pending.marks));
      }
    };
    editor.on("selectionUpdate", restore);
    return () => editor.off("selectionUpdate", restore);
  }, [editor]);

  // value changed from outside (reset, truncated, loaded for edit)
  useEffect(() => {
    if (!editor) return;
    const incoming = value || "";
    if (incoming === lastEmitted.current) return;
    lastEmitted.current = incoming;
    wasEmpty.current = !incoming;
    // Cleared from outside (saved / reset): start again with the default font.
    if (!incoming) lastFont.current = DEFAULT_FONT;
    editor.commands.setContent(incoming, { emitUpdate: false });
  }, [value, editor]);

  // the placeholder text changed (language switch): repaint the empty-editor hint
  useEffect(() => {
    if (editor && !editor.isDestroyed) {
      editor.view.dispatch(editor.state.tr);
    }
  }, [placeholder, editor]);

  // lets the parent move the cursor into the editor (e.g. Tab from the title field)
  useImperativeHandle(
    ref,
    () => ({ focus: () => editor?.commands.focus() }),
    [editor],
  );

  // re-render the toolbar when the selection / marks change
  const state = useEditorState({
    editor,
    selector: ({ editor: ed }) => {
      if (!ed) return null;
      const pending = pendingStored.current;
      const sel = ed.state.selection;
      const pendingStyle =
        pending &&
        sel.empty &&
        sel.from === pending.pos &&
        !ed.state.storedMarks
          ? pending.marks.find((m) => m.type.name === "textStyle")?.attrs
          : null;
      const style = pendingStyle || ed.getAttributes("textStyle");
      return ed
        ? {
            block: ed.isActive("heading", { level: 2 })
              ? "2"
              : ed.isActive("heading", { level: 3 })
                ? "3"
                : ed.isActive("heading", { level: 4 })
                  ? "4"
                  : "0",
            quote: ed.isActive("blockquote"),
            // An empty editor (e.g. right after saving) gets the last chosen font on the
            // first typed character, so the dropdown shows that font instead of Impact.
            font:
              style.quillFont || (ed.isEmpty ? lastFont.current : ""),
            bold: ed.isActive("bold"),
            italic: ed.isActive("italic"),
            underline: ed.isActive("underline"),
            ordered: ed.isActive("orderedList"),
            bullet: ed.isActive("bulletList"),
            color: style.color || "#000000",
            size: style.fontSize || DEFAULT_SIZE,
            highlight: ed.getAttributes("highlight").color || "#ffff00",
            align:
              ALIGNS.find((a) => ed.isActive({ textAlign: a })) || "left",
          }
        : null;
    },
  });

  if (!editor || !state) return null;

  const keepFocus = (event) => event.preventDefault();
  // run a toolbar command and remember the cursor-only marks it set (see above)
  const run = (command) => {
    command(editor.chain().focus()).run();
    const { selection, storedMarks } = editor.state;
    pendingStored.current =
      selection.empty && storedMarks
        ? { pos: selection.from, marks: storedMarks }
        : null;
  };
  const btn = (active) =>
    `${styles.btn} ${active ? styles.btnActive : ""}`;

  const setBlock = (value) => {
    const level = Number(value);
    run((chain) =>
      level ? chain.setHeading({ level }) : chain.setParagraph(),
    );
  };
  const setFont = (font) => {
    if (font) lastFont.current = font;
    run((chain) => chain.setMark("textStyle", { quillFont: font || null }));
  };

  return (
    <div
      className={`${styles.wrapper} ${className}`}
      dir={dir}
      style={{ direction: dir, height }}>
      <div
        className={styles.toolbar}
        onMouseDown={(e) => {
          // keep the editor selection when clicking toolbar buttons (not the selects)
          if (!["SELECT", "OPTION", "INPUT"].includes(e.target.tagName)) {
            keepFocus(e);
          }
        }}>
        <Dropdown
          title='Style'
          className={styles.blockDropdown}
          value={state.block}
          options={BLOCKS}
          onSelect={setBlock}
        />
        <Dropdown
          title='Font size'
          className={styles.sizeDropdown}
          value={state.size}
          options={FONT_SIZES.map((size) => ({ value: size, label: size }))}
          onSelect={(size) => run((c) => c.setFontSize(size))}
        />
        <Dropdown
          title='Font'
          className={styles.fontDropdown}
          value={state.font || DEFAULT_FONT}
          options={EDITOR_FONTS.map((f) => ({
            value: f.value,
            label: f.label,
            style: { fontFamily: fontFamilyOf(f.value) },
          }))}
          onSelect={setFont}
        />
        <button
          type='button'
          title='Bold'
          className={btn(state.bold)}
          onClick={() => run((c) => c.toggleBold())}>
          <b>B</b>
        </button>
        <button
          type='button'
          title='Italic'
          className={btn(state.italic)}
          onClick={() => run((c) => c.toggleItalic())}>
          <i>I</i>
        </button>
        <button
          type='button'
          title='Underline'
          className={btn(state.underline)}
          onClick={() => run((c) => c.toggleUnderline())}>
          <u>U</u>
        </button>
        <button
          type='button'
          title='Quote'
          className={btn(state.quote)}
          onClick={() => run((c) => c.toggleBlockquote())}>
          <Icon>
            <path d='M3 21c3 0 7-1 7-8V5H3v8h4M14 21c3 0 7-1 7-8V5h-7v8h4' />
          </Icon>
        </button>
        <label className={styles.btn} title='Text colour'>
          <span className={styles.colorA}>
            A
            <span
              className={styles.colorBar}
              style={{ background: state.color }}
            />
          </span>
          <input
            type='color'
            className={styles.hiddenColor}
            value={/^#[0-9a-f]{6}$/i.test(state.color) ? state.color : "#000000"}
            onChange={(e) => run((c) => c.setColor(e.target.value))}
          />
        </label>
        <label className={styles.btn} title='Highlight colour'>
          <span
            className={styles.highlightA}
            style={{ background: state.highlight }}>
            A
          </span>
          <input
            type='color'
            className={styles.hiddenColor}
            value={/^#[0-9a-f]{6}$/i.test(state.highlight) ? state.highlight : "#ffff00"}
            onChange={(e) =>
              run((c) => c.setHighlight({ color: e.target.value }))
            }
          />
        </label>
        <div className={styles.alignWrap}>
          <button
            type='button'
            title='Align'
            className={btn(alignOpen)}
            onClick={() => setAlignOpen((open) => !open)}>
            <AlignIcon type={state.align} />
          </button>
          {alignOpen && (
            <div className={styles.alignMenu}>
              {ALIGNS.map((a) => (
                <button
                  key={a}
                  type='button'
                  title={a}
                  className={btn(state.align === a)}
                  onClick={() => {
                    run((c) => c.setTextAlign(a));
                    setAlignOpen(false);
                  }}>
                  <AlignIcon type={a} />
                </button>
              ))}
            </div>
          )}
        </div>
        <button
          type='button'
          title='Numbered list'
          className={btn(state.ordered)}
          onClick={() => run((c) => c.toggleOrderedList())}>
          <Icon>
            <line x1='10' y1='6' x2='21' y2='6' />
            <line x1='10' y1='12' x2='21' y2='12' />
            <line x1='10' y1='18' x2='21' y2='18' />
            <path d='M4 6h1v4M4 10h2M4 14h2l-2 3h2' />
          </Icon>
        </button>
        <button
          type='button'
          title='Bullet list'
          className={btn(state.bullet)}
          onClick={() => run((c) => c.toggleBulletList())}>
          <Icon>
            <line x1='9' y1='6' x2='21' y2='6' />
            <line x1='9' y1='12' x2='21' y2='12' />
            <line x1='9' y1='18' x2='21' y2='18' />
            <circle cx='4' cy='6' r='1' />
            <circle cx='4' cy='12' r='1' />
            <circle cx='4' cy='18' r='1' />
          </Icon>
        </button>
      </div>
      <EditorContent editor={editor} className={styles.content} />
    </div>
  );
});

export default RichTextEditor;
