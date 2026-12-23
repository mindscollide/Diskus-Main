import { dateConverterIntoUTCForDataroom } from "../../../commen/functions/date_formater";
import { getDefaultSort } from "../../../commen/functions/dataRoomSort";

// The file-type switches of the search request.
export const TYPE_FLAG_KEYS = [
  "isDocument",
  "isSpreadSheet",
  "isPresentation",
  "isForms",
  "isPDF",
  "isFolders",
  "isVideos",
  "isImages",
  "isAudios",
  "isSites",
];

const flagsWith = (value, only = []) =>
  Object.fromEntries(TYPE_FLAG_KEYS.map((key) => [key, value || only.includes(key)]));

export const NO_TYPE_FLAGS = flagsWith(false);

// "Type" dropdown option value -> flags it switches on (1 = every type).
const TYPE_OPTION_FLAGS = {
  1: flagsWith(true),
  2: flagsWith(false, ["isDocument"]),
  3: flagsWith(false, ["isSpreadSheet"]),
  4: flagsWith(false, ["isPresentation"]),
  5: flagsWith(false, ["isForms"]),
  6: flagsWith(false, ["isImages"]),
  7: flagsWith(false, ["isPDF"]),
  8: flagsWith(false, ["isVideos"]),
  10: flagsWith(false, ["isFolders"]),
  11: flagsWith(false, ["isSites"]),
  12: flagsWith(false, ["isAudios"]),
};

// Returns the flags for a "Type" option, or undefined for an unknown option.
export const getTypeFlags = (optionValue) => TYPE_OPTION_FLAGS[optionValue];

// "Anyone" (People) searches every file type
export const ANY_TYPE_OPTION = 1;
export const ALL_TYPE_FLAGS = TYPE_OPTION_FLAGS[ANY_TYPE_OPTION];

// Search follows the "All" tab: newest first by default
const { sortBy, isDescending } = getDefaultSort(3);
export const SEARCH_DEFAULT_SORT = { SortBy: sortBy, isDescending };

/**
 * A fresh search: no filters, "anywhere in the Data Room", first page.
 * Used as the reset state and as the body of the quick-search requests.
 */
export const buildDefaultSearchFields = (ids, overrides = {}) => ({
  UserID: ids.userID ? parseInt(ids.userID) : 0,
  OrganizationID: ids.organizationID
    ? parseInt(ids.organizationID)
    : ids.organizationID,
  StatusID: 3,
  Title: "",
  ...NO_TYPE_FLAGS,
  LastModifiedStartDate: "",
  LastModifiedEndDate: "",
  UserIDToSearch: 0,
  isOwnedByMe: 2,
  isSpecificUser: false,
  sRow: 0,
  Length: 10,
  ...SEARCH_DEFAULT_SORT,
  ...overrides,
});

/**
 * Request body of searchDocumentsAndFoldersApi: the current search fields with
 * the first page defaults. `overrides` replaces whatever the caller changes.
 */
export const buildSearchPayload = (fields, ids, overrides = {}) => {
  const typeFlags = Object.fromEntries(
    TYPE_FLAG_KEYS.map((key) => [key, fields[key]]),
  );
  return {
    UserID: parseInt(ids.userID),
    OrganizationID: parseInt(ids.organizationID),
    StatusID: Number(fields.StatusID),
    Title: fields.Title,
    ...typeFlags,
    LastModifiedStartDate: dateConverterIntoUTCForDataroom(
      fields.LastModifiedStartDate,
      1,
    ),
    LastModifiedEndDate: dateConverterIntoUTCForDataroom(
      fields.LastModifiedEndDate,
      2,
    ),
    UserIDToSearch: fields.UserIDToSearch,
    isOwnedByMe: fields.isOwnedByMe,
    isSpecificUser: fields.isSpecificUser,
    sRow: 0,
    Length: 10,
    SortBy: fields.SortBy,
    isDescending: fields.isDescending,
    ...overrides,
  };
};

/**
 * Plain start/end dates of a "Last modified" option 2-6 (today, last 7 days,
 * last 30 days, this year, last year). Null for any other option.
 */
export const getRawDateRange = (optionValue, now = new Date()) => {
  const year = now.getFullYear();
  const daysBack = (days) => {
    const start = new Date(now);
    start.setDate(now.getDate() - days);
    return { startDate: start, endDate: new Date(now) };
  };
  switch (optionValue) {
    case 2: // Today
      return { startDate: new Date(now), endDate: new Date(now) };
    case 3: // Last 7 days
      return daysBack(7);
    case 4: // Last 30 days
      return daysBack(30);
    case 5: // This year
      return { startDate: new Date(year, 0, 1), endDate: new Date(now) };
    case 6: // Last year
      return {
        startDate: new Date(year - 1, 0, 1),
        endDate: new Date(year - 1, 11, 31),
      };
    default:
      return null;
  }
};

/**
 * "Last modified" option (1-6) -> the range to keep in the search fields
 * (startDate/endDate) and the values sent to the API (payloadStart/payloadEnd).
 * Returns null for the custom range (7) and unknown options.
 */
export const getDateRange = (optionValue, now = new Date()) => {
  if (optionValue === 1) {
    // Any time
    return { startDate: null, endDate: null, payloadStart: "", payloadEnd: "" };
  }
  const range = getRawDateRange(optionValue, now);
  if (!range) return null;
  return {
    ...range,
    payloadStart: dateConverterIntoUTCForDataroom(range.startDate, 1),
    payloadEnd: dateConverterIntoUTCForDataroom(range.endDate, 2),
  };
};
