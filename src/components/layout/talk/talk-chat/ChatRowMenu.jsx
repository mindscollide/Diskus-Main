import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

/**
 * The "⋮" options menu at the end of a chat list row (Recent chats, Private
 * groups): Block / Unblock, Leave group, Delete shout.
 *
 * It replaces the old tiny arrow that only appeared on hover and opened a menu
 * on top of the row's date. Compared with that arrow:
 *  - it is a real button: reachable with the keyboard, labelled for screen
 *    readers, and always visible on touch screens (no hover there);
 *  - clicking it never opens the chat underneath (the row itself is clickable);
 *  - the menu closes on an outside click or Escape, and opening another row's
 *    menu closes this one — before, a second click on the arrow was needed;
 *  - destructive actions (`confirm: true`) ask "Cancel / Confirm" inside the
 *    menu instead of acting on the first click. Leave group used to fire the API
 *    call immediately.
 *
 * @param {Array<{key: string, label: string, onSelect: Function, danger?: boolean, confirm?: boolean}>} actions
 */
const ChatRowMenu = ({ actions }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [pendingKey, setPendingKey] = useState(null);
  const rootRef = useRef(null);

  const close = () => {
    setOpen(false);
    setPendingKey(null);
  };

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) close();
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!actions || actions.length === 0) return null;

  const choose = (action) => {
    if (action.confirm) {
      setPendingKey(action.key);
      return;
    }
    close();
    action.onSelect();
  };

  return (
    <div
      ref={rootRef}
      className={`chat-row-menu${open ? " is-open" : ""}`}
      // the row behind is clickable (opens the chat): nothing in here may reach it
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") event.stopPropagation();
      }}>
      <button
        type='button'
        className='chat-row-menu__toggle'
        aria-label={t("Options")}
        aria-haspopup='menu'
        aria-expanded={open}
        onClick={() => (open ? close() : setOpen(true))}>
        <svg width='16' height='16' viewBox='0 0 16 16' aria-hidden='true'>
          <circle cx='8' cy='3' r='1.5' fill='currentColor' />
          <circle cx='8' cy='8' r='1.5' fill='currentColor' />
          <circle cx='8' cy='13' r='1.5' fill='currentColor' />
        </svg>
      </button>

      {open ? (
        <div className='chat-row-menu__list' role='menu'>
          {actions.map((action) =>
            pendingKey === action.key ? (
              <div key={action.key} className='chat-row-menu__confirm'>
                <span className='chat-row-menu__confirm-label'>
                  {action.label}
                </span>
                <div className='chat-row-menu__confirm-buttons'>
                  <button type='button' onClick={close}>
                    {t("Cancel")}
                  </button>
                  <button
                    type='button'
                    className='is-danger'
                    onClick={() => {
                      close();
                      action.onSelect();
                    }}>
                    {t("Confirm")}
                  </button>
                </div>
              </div>
            ) : (
              <button
                key={action.key}
                type='button'
                role='menuitem'
                className={`chat-row-menu__item${action.danger ? " is-danger" : ""}`}
                onClick={() => choose(action)}>
                {action.label}
              </button>
            ),
          )}
        </div>
      ) : null}
    </div>
  );
};

export default ChatRowMenu;
