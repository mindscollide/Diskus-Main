import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Renders its children into the search slot of the Talk panel
 * (<div id="talk-search-slot"> in talkMain/mainChatWindow.jsx), which sits
 * between the header and the scrolling chat list.
 *
 * Each list screen (Recent, Private, Groups, ...) owns its own search state and
 * handler, so the input is still written inside that screen; the portal only
 * changes where it is drawn, so it stays fixed while the list scrolls. The slot
 * is looked up after mount because the list renders before the slot exists in
 * the DOM on the first paint.
 */
const TalkSearchPortal = ({ children }) => {
  const [slot, setSlot] = useState(null);

  useEffect(() => {
    setSlot(document.getElementById("talk-search-slot"));
  }, []);

  return slot ? createPortal(children, slot) : null;
};

export default TalkSearchPortal;
