import { useEffect } from "react";
import { useSelector } from "react-redux";
import { matchesSearch, toSharedRow } from "./searchRealtime";

/**
 * Keeps the search results up to date with the Data Room MQTT messages, without
 * asking the server again: shared items that fit the filters are added on top,
 * deleted or unshared ones are removed, renamed ones get their new name.
 *
 * Must be used by a child of DataRoom: its effects run before DataRoom's, which
 * clear the "shared" messages from the store.
 */
const useSearchRealtime = ({
  rows,
  setRows,
  setTotalRecords,
  setLoadedRows,
  getFilters,
  people,
}) => {
  const {
    FileSharedMQTT,
    FolderSharedMQTT,
    FileRemoveMQTT,
    FolderRemoveMQTT,
    ItemRenamedMQTT,
  } = useSelector((state) => state.DataRoomReducer);
  const users = useSelector((state) => state.assignees.user);

  // the next page offset moves with every row added or removed
  const changeCounts = (by) => {
    setTotalRecords((total) => total + by);
    setLoadedRows((loaded) => loaded + by);
  };

  const isSame = (row, id, isFolder) =>
    row.id === id && Boolean(row.isFolder) === isFolder;

  const addShared = (message, isFolder) => {
    if (!message?.data) return;
    const row = toSharedRow(message.data, isFolder);
    const personName = users?.find((user) => user.pK_UID === people?.value)
      ?.name;
    if (!matchesSearch(row, getFilters(), people, personName)) return;

    // already listed (e.g. permission changed): update it in place
    if (rows.some((item) => isSame(item, row.id, isFolder))) {
      setRows(
        rows.map((item) =>
          isSame(item, row.id, isFolder) ? { ...item, ...row } : item,
        ),
      );
    } else {
      setRows([row, ...rows]);
      changeCounts(1);
    }
  };

  const removeRow = (id, isFolder) => {
    const rest = rows.filter((item) => !isSame(item, Number(id), isFolder));
    if (rest.length === rows.length) return;
    setRows(rest);
    changeCounts(-1);
  };

  useEffect(() => {
    if (!ItemRenamedMQTT?.name) return;
    const { id, name, isFolder } = ItemRenamedMQTT;
    if (!rows.some((item) => isSame(item, id, isFolder))) return;
    setRows(
      rows.map((item) =>
        isSame(item, id, isFolder) ? { ...item, name } : item,
      ),
    );
  }, [ItemRenamedMQTT]);

  useEffect(() => {
    if (FileSharedMQTT) addShared(FileSharedMQTT, false);
  }, [FileSharedMQTT]);

  useEffect(() => {
    if (FolderSharedMQTT) addShared(FolderSharedMQTT, true);
  }, [FolderSharedMQTT]);

  useEffect(() => {
    if (FileRemoveMQTT) removeRow(FileRemoveMQTT, false);
  }, [FileRemoveMQTT]);

  useEffect(() => {
    if (FolderRemoveMQTT) removeRow(FolderRemoveMQTT, true);
  }, [FolderRemoveMQTT]);
};

export default useSearchRealtime;
