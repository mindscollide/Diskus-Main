// Data Room sorting rules, as implemented by the backend.
// StatusID: 1 = My Documents, 2 = Shared with me, 3 = All

// "SortBy" values for My Documents / All (and search)
export const SORT_BY = {
  NAME: 1,
  MODIFIED_DATE: 2,
  MODIFIED_BY: 3,
  OPENED_BY: 4,
  OWNER: 5,
};

// Shared with me: 2 = shared date, anything else = name
export const SHARED_SORT_BY = { NAME: 1, SHARED_DATE: 2 };

const SHARED_WITH_ME = 2;
const STORAGE_KEY = "dataRoomSort";

/**
 * Default sorting of a tab, newest first: Share Date on "Shared with me",
 * Last Modified on My Documents and All.
 */
export const getDefaultSort = (statusID) => ({
  sortBy:
    Number(statusID) === SHARED_WITH_ME
      ? SHARED_SORT_BY.SHARED_DATE
      : SORT_BY.MODIFIED_DATE,
  isDescending: true,
});

/** Header click: same column flips the direction, a new one starts descending. */
export const getNextSort = (current, sortBy) => ({
  sortBy: Number(sortBy),
  isDescending:
    current.sortBy === Number(sortBy) ? !current.isDescending : true,
});

// The selected sorting is kept so that reloads done by other actions (rename,
// delete, upload, opening a folder) use the same order as the screen shows.
export const setActiveSort = (statusID, sort) => {
  sessionStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ statusID: Number(statusID), ...sort }),
  );
};

export const clearActiveSort = () => sessionStorage.removeItem(STORAGE_KEY);

/**
 * Selected sorting of a tab, or its default. Without a statusID (folder
 * contents) it is the sorting of the tab that is currently open.
 */
export const getActiveSort = (statusID) => {
  const tab = Number(statusID ?? localStorage.getItem("setTableView") ?? 3);
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
    if (saved && saved.statusID === tab) {
      return { sortBy: saved.sortBy, isDescending: saved.isDescending };
    }
  } catch (error) {
    console.error("src/commen/functions/dataRoomSort.js:", error);
  }
  return getDefaultSort(tab);
};

/** A new sorting starts from the first row: move the open list back to the top. */
export const scrollListToTop = () => {
  document
    .querySelectorAll(".ant-table-body, .infinite-scroll-component")
    .forEach((list) => {
      list.scrollTop = 0;
    });
};
