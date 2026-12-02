# Talk module - Mantis tickets

Branch: DM_WorkFrome25November. Each block maps to Mantis fields:
Summary / Category / Severity / Reproducibility / Description / Steps to Reproduce / Additional Information.
Category for all: Web - Talk. Status of all: fixed, awaiting QA verification.

---

## 1. Chat row has no options menu; hover background hides the date
- **Severity:** Minor (usability) | **Reproducibility:** Always
- **Description:** Chat rows in the Talk panel had no per-chat actions menu. Hover styling put a background on the row control and cut off the date.
- **Steps:** Open Talk > Recent chats > hover a row. Switch to Arabic and check alignment with an unread badge.
- **Fix:** New `ChatRowMenu` (three-dot menu, closes on outside click/Escape, Confirm/Cancel for destructive actions). Hover now only changes pointer and dot colour. RTL-safe logical CSS. Always visible on touch devices.
- **Files:** ChatRowMenu.jsx, Talk-Chat.css, recentChats.jsx, privateGroups.jsx
- **QA:** English + Arabic, row with and without unread badge, keyboard (Enter, Escape).

## 2. No way to leave a group from the Private Groups list
- **Severity:** Feature / Minor | **Reproducibility:** Always
- **Fix:** Leave Group in the row menu with a confirmation step.
- **Files:** privateGroups.jsx
- **QA:** Leave a group, confirm it disappears from Private Groups and Recent chats.

## 3. Crash when a group-left event arrives
- **Severity:** Major | **Reproducibility:** Sometimes (event arrives before the chat list is loaded)
- **Description:** The MQTT_GROUP_LEFT reducer assumed the chat list existed. When it did not, the state was replaced by `{}` instead of `[]`, breaking later `.length` checks.
- **Fix:** Filter only when `allMessages` is an array, otherwise keep the previous state.
- **Files:** Talk_reducer.js
- **QA:** Leave a group from a second device while Talk is open.

## 4. Delivered / Seen ticks do not update in Private messages
- **Severity:** Major | **Reproducibility:** Always
- **Description:** Sender comparison mixed string and number IDs, so the tick condition failed. Recent chats also mutated state on status update.
- **Fix:** Compare with `Number(senderID) === Number(currentUserId)`. Immutable status update in Recent chats.
- **Files:** privateChats.jsx, recentChats.jsx
- **QA:** Send a message, receiver opens it; ticks go single > double (delivered) > seen without refresh.

## 5. Unread count badge missing in Private messages and Shout All
- **Severity:** Minor | **Reproducibility:** Always
- **Fix:** Added the `new-message-count` badge to both tabs.
- **Files:** privateChats.jsx, shoutAll.jsx
- **QA:** Receive a message while on those tabs; badge shows count.

## 6. Search problems in Talk lists
- **Severity:** Minor | **Reproducibility:** Always
- **Description:** (a) A search with no match showed all chats. (b) Search was lost when a new message arrived.
- **Fix:** No match shows an empty list with the No-record-found message. Search is re-applied whenever the list changes. Applies to Recent, Private, Groups and Shout All.
- **QA:** Search a missing name; search an existing name and receive a new message.

## 7. Private Groups: list cleared or duplicated when a group is created
- **Severity:** Major | **Reproducibility:** Sometimes
- **Description:** The group-created effect cleanup could clear the list, duplicates could appear, and rows used an unstable key.
- **Fix:** Removed the clearing cleanup, deduplicated, `key={dataItem.id}`, group-left uses an immutable filter.
- **Files:** privateGroups.jsx
- **QA:** Create a group from another account; it appears once at the top.

## 8. Crash on `frMessages.split` for non-string values
- **Severity:** Major | **Reproducibility:** Sometimes (e.g. "Direct Message" or empty value)
- **Fix:** Guard `typeof === "string"`, not "Direct Message", length > 0 before `.split("|")` in 5 places.
- **Files:** useChatMessagesSync.js (3), oneToOneMessage.js (2)
- **QA:** Open chats with forwarded/direct messages and empty values.

## 9. Talk tabs not real-time; new chat missing in Recent chats
- **Severity:** Major | **Reproducibility:** Always
- **Steps:** Stay on Private messages; a new person messages you; the chat shows in Private messages. Switch to Recent chats: the chat is missing.
- **Cause:** Only the mounted tab applied socket events; the shared chat list in the store was never updated.
- **Fix:** Talk_reducer now updates `AllUserChats.AllUserChatsData.allMessages` for: new one-to-one message, new group message, unread count, delivered/seen, block/unblock, last-message deletion. All tabs read from this list.
- **Files:** Talk_reducer.js (and tab components; useLiveChatUpdates.js removed)
- **QA:** Two real users; send messages while the receiver is on each tab, then switch tabs.

---

## Automated tests (all passing: 14 files, 106 tests)
ChatRowMenu.test.jsx, oneToOneMessage.test.js, privateChats.realtime.test.jsx, privateGroups.realtime.test.jsx, recentChats.realtime.test.jsx, Talk_reducer.mqtt.test.js

## Known gaps (suggest separate tickets)
1. Private messages tab has no Block/Unblock row menu.
2. Shout All: broadcast message does not insert live (payload shape unknown).
3. Unread event with the same `chatID` for a user and a group can update the wrong row.
4. Recent chats still has its own older socket effects that overlap with the reducer.
5. Real browser test with two users over MQTT not yet done.
