import React from "react";
import { Row, Col } from "react-bootstrap";
import { Tooltip } from "antd";
import { Dash } from "react-bootstrap-icons";
import styles from "../DataRoom.module.css";
import sharedIcon from "../../../assets/images/shared_icon.svg";
import folderColor from "../../../assets/images/folder_color.svg";
import DescendIcon from "../../../assets/images/sortingIcons/SorterIconDescend.png";
import AscendIcon from "../../../assets/images/sortingIcons/SorterIconAscend.png";
import ArrowDownIcon from "../../../assets/images/sortingIcons/Arrow-down.png";
import ArrowUpIcon from "../../../assets/images/sortingIcons/Arrow-up.png";
import dot from "../../../assets/images/Group 2898.svg";
import { _justShowDateformat } from "../../../commen/functions/date_formater";
import { fileFormatforSignatureFlow } from "../../../commen/functions/utils";
import MenuPopover from "../../../components/elements/popover";
import {
  getFileExtension,
  getIconSource,
  optionsforFile,
  optionsforFileEditableNonShareable,
  optionsforFileEditor,
  optionsforFileViewer,
  optionsforFolder,
  optionsforFolderEditableNonShareable,
  optionsforFolderEditor,
  optionsforFolderViewer,
  optionsforPDFandSignatureFlow,
} from "./option";

// Three-dot menu of a row: depends on shared / permission / file or folder
// (permissionID: 1 = viewer, 2 = editor, 3 = editable but not shareable)
const getRowMenuOptions = (record) => {
  if (record.isShared) {
    const byPermission = record.isFolder
      ? {
          1: optionsforFolderViewer,
          2: optionsforFolderEditor,
          3: optionsforFolderEditableNonShareable,
        }
      : {
          1: optionsforFileViewer,
          2: optionsforFileEditor,
          3: optionsforFileEditableNonShareable,
        };
    return byPermission[record.permissionID] ?? null;
  }
  if (record.isFolder) return optionsforFolder;
  return fileFormatforSignatureFlow.includes(getFileExtension(record.name))
    ? optionsforPDFandSignatureFlow
    : optionsforFile;
};

// "Name" cell: folder or file icon + clickable name (+ shared icon)
const NameCell = ({ text, data, onOpenFolder, onOpenFile }) => {
  const sharedMark = data.isShared ? (
    <img src={sharedIcon} alt='' draggable='false' />
  ) : null;

  if (data.isFolder) {
    return (
      <div
        className={styles["dataFolderRow"]}
        onClick={() => onOpenFolder(data.id)}>
        <Tooltip
          title={text}
          showArrow={false}
          placement='top'
          className='d-flex gap-1'>
          <img src={folderColor} alt='' draggable='false' />
          <span className={`${styles["dataroom_table_heading"]} cursor-pointer`}>
            {text}
          </span>
          {sharedMark}
        </Tooltip>
      </div>
    );
  }
  return (
    <section className={styles["fileRow"]}>
      <Tooltip
        title={text}
        showArrow={false}
        placement='top'
        className='d-flex gap-1 align-items-center'>
        <img
          src={getIconSource(getFileExtension(data.name))}
          alt=''
          width={"25px"}
          height={"25px"}
        />
        <span
          onClick={(e) => onOpenFile(e, data)}
          className={styles["dataroom_table_heading"]}>
          {text}
        </span>
        {sharedMark}
      </Tooltip>
    </section>
  );
};

// Same row key as the main Data Room table
export const searchRowKey = (record) =>
  `${record.isFolder ? "folder" : "file"}-${record.id}`;

/**
 * Columns of the search results table.
 *
 * sorters: { name, owner, modified } -> "ascend" | "descend" | null
 * onSort(1 | 2 | 3): header click (1 = name, 2 = owner, 3 = last modified)
 */
export const getSearchColumns = ({
  t,
  sorters,
  onSort,
  onOpenFolder,
  onOpenFile,
  onMenuSelect,
}) => [
  {
    title: (
      <span className='d-flex gap-2'>
        {t("Name")}{" "}
        <img
          src={sorters.name === "descend" ? DescendIcon : AscendIcon}
          alt=''
        />
      </span>
    ),
    dataIndex: "name",
    key: "name",
    width: 220,
    align: "start",
    sortDirections: ["descend", "ascend"],
    ellipsis: true,
    onHeaderCell: () => ({ onClick: () => onSort(1) }),
    render: (text, data) => (
      <NameCell
        text={text}
        data={data}
        onOpenFolder={onOpenFolder}
        onOpenFile={onOpenFile}
      />
    ),
  },
  {
    title: (
      <span className='d-flex justify-content-center gap-2'>
        {t("Owner")}
        <img
          src={sorters.owner === "descend" ? DescendIcon : AscendIcon}
          alt=''
        />
      </span>
    ),
    dataIndex: "owner",
    key: "owner",
    width: 160,
    align: "center",
    sortDirections: ["descend", "ascend"],
    onHeaderCell: () => ({ onClick: () => onSort(2) }),
    render: (text) => <span className={styles["ownerName"]}>{text}</span>,
  },
  {
    title: (
      <span className='d-flex justify-content-center align-items-center gap-2'>
        {t("Last-modified")}
        <img
          src={sorters.modified === "descend" ? ArrowUpIcon : ArrowDownIcon}
          alt=''
        />
      </span>
    ),
    dataIndex: "modifiedDate",
    key: "modifiedDate",
    width: 160,
    align: "center",
    onHeaderCell: () => ({ onClick: () => onSort(3) }),
    render: (text) => (
      <span className={styles["dataroom_table_heading"]}>
        {_justShowDateformat(text)}
      </span>
    ),
  },
  {
    title: t("File-size"),
    dataIndex: "fileSize",
    key: "fileSize",
    width: 110,
    align: "center",
    sortDirections: ["descend", "ascend"],
    render: (text, record) =>
      record.isFolder ? (
        <Dash />
      ) : (
        <span className={styles["ownerName"]}>{`${text} MB`}</span>
      ),
  },
  {
    title: <span className={styles["dataroom_location"]}>{t("Location")}</span>,
    dataIndex: "location",
    key: "location",
    width: 120,
    sortDirections: ["descend", "ascend"],
    render: (text) => (
      <span className={styles["Dataroom__mydocument_location"]}>{t(text)}</span>
    ),
  },
  {
    dataIndex: "OtherStuff",
    key: "OtherStuff",
    width: 220,
    sortDirections: ["descend", "ascend"],
    render: (text, record) => {
      const listData = getRowMenuOptions(record);
      return (
        <Row>
          <Col
            lg={12}
            md={12}
            sm={12}
            className='d-flex justify-content-end gap-2 position-relative otherstuff'>
            <span className={styles["threeDot__Icon"]}>
              {listData ? (
                <MenuPopover
                  imageImage={dot}
                  listData={listData}
                  record={record}
                  t={t}
                  listOnClickFunction={onMenuSelect}
                />
              ) : null}
            </span>
          </Col>
        </Row>
      );
    },
  },
];
