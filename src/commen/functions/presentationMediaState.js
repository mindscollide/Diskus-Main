// Mic/camera state a meeting-video user (participant or guest) had before joining a presentation (true = muted / camera hidden)
const KEY = "preDsPresentationMedia";

export const savePreMediaState = (muted, hidden) => {
  try {
    sessionStorage.setItem(
      KEY,
      JSON.stringify({ muted: Boolean(muted), hidden: Boolean(hidden) }),
    );
  } catch {}
};

// Returns { muted, hidden } once and clears it; null when nothing valid was saved
export const takePreMediaState = () => {
  try {
    const raw = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    const value = JSON.parse(raw);
    if (typeof value?.muted === "boolean" && typeof value?.hidden === "boolean") {
      return value;
    }
  } catch {}
  return null;
};
