import { getFileExtension } from "./option";

// File extensions behind each "Type" filter flag
const EXTENSIONS_BY_TYPE = {
  isDocument: ["doc", "docx", "odt", "rtf", "txt"],
  isSpreadSheet: ["xls", "xlsx", "csv", "ods"],
  isPresentation: ["ppt", "pptx", "odp"],
  isImages: ["jpg", "jpeg", "png", "gif", "bmp", "svg", "tif", "tiff"],
  isPDF: ["pdf"],
  isVideos: ["mp4", "mov", "avi", "mkv", "wmv", "webm"],
  isAudios: ["mp3", "wav", "m4a", "aac", "ogg"],
};

const TYPE_FLAGS = [
  ...Object.keys(EXTENSIONS_BY_TYPE),
  "isForms",
  "isFolders",
  "isSites",
];

/** Table row of a "file shared" / "folder shared" MQTT message. */
export const toSharedRow = (data, isFolder) => ({
  id: isFolder ? data.pK_FolderID : data.pK_FileID,
  sharingID: isFolder ? data.pK_FolderSharingID : data.pK_FileSharingID,
  name: isFolder ? data.displayFolderName : data.displayFileName,
  diskusName: null,
  owner: data.sharedByUser,
  modifiedDate: (isFolder ? data.folderDetails : data.filesModel)
    ?.modifiedDate,
  sharedDate: data.sharedDate,
  isFolder,
  permissionID: data.fK_PermissionID,
  fileSize: isFolder ? 0 : data.filesModel?.fileSize,
  fileSizeOnDisk: 0,
  location: "Shared With Me",
  isShared: true,
});

const matchesType = (row, filters) => {
  const selected = TYPE_FLAGS.filter((flag) => filters[flag]);
  // no type chosen, or "Any"
  if (selected.length === 0 || selected.length === TYPE_FLAGS.length) {
    return true;
  }
  if (row.isFolder) return Boolean(filters.isFolders);
  const extension = getFileExtension(row.name);
  return selected.some((flag) =>
    EXTENSIONS_BY_TYPE[flag]?.includes(extension),
  );
};

// Dates are "yyyyMMddHHmmss" UTC strings, so they compare as text
const matchesDate = (row, filters) => {
  const { LastModifiedStartDate: from, LastModifiedEndDate: to } = filters;
  if (from && !(row.modifiedDate >= from)) return false;
  if (to && !(row.modifiedDate <= to)) return false;
  return true;
};

/**
 * Would a newly shared item be part of the results on screen?
 *
 * filters: the latest search request
 * people:  the chosen "People" chip (1 anyone, 2 owned by me, 3 not owned by
 *          me, otherwise a specific user)
 * personName: name of that specific user
 */
export const matchesSearch = (row, filters, people, personName) => {
  // shared items are never in "My Documents" and never owned by me
  if (Number(filters.StatusID) === 1) return false;
  if (people?.value === 2) return false;
  if (people && ![1, 3].includes(people.value) && row.owner !== personName) {
    return false;
  }
  const title = (filters.Title || "").trim().toLowerCase();
  if (title && !row.name?.toLowerCase().includes(title)) return false;
  return matchesType(row, filters) && matchesDate(row, filters);
};
