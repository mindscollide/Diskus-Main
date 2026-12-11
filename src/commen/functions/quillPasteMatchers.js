// Quill drops the visual gap between pasted <p> paragraphs (it only keeps gaps larger
// than ~1.5 lines). This matcher adds one blank line between consecutive pasted
// paragraphs so pasted text keeps its paragraph spacing, but only when Quill has not
// already produced a blank line (otherwise the gap would be doubled).
const trailingText = (delta, length = 2) => {
  let text = "";
  const ops = delta.ops || [];
  for (let i = ops.length - 1; i >= 0 && text.length < length; i--) {
    if (typeof ops[i].insert !== "string") break;
    text = ops[i].insert + text;
  }
  return text.slice(-length);
};

export const keepParagraphGapOnPaste = (node, delta) => {
  const next = node.nextElementSibling;
  const hasText = (node.textContent || "").trim().length > 0;
  if (!hasText || !next || next.tagName !== "P") return delta;
  const nextHasText = (next.textContent || "").trim().length > 0;
  if (!nextHasText) return delta;

  const tail = trailingText(delta);
  if (tail === "\n\n") return delta; // gap already there
  return delta.insert(tail.endsWith("\n") ? "\n" : "\n\n");
};

export const pasteClipboardModule = (matchVisual = true) => ({
  matchVisual,
  matchers: [["p", keepParagraphGapOnPaste]],
});
