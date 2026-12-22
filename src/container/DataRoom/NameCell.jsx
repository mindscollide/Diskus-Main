import React from "react";
import { Tooltip } from "antd";
import styles from "./DataRoom.module.css";
import sharedIcon from "../../assets/images/shared_icon.svg";
import folderColor from "../../assets/images/folder_color.svg";
import { getFileExtension, getIconSource } from "./SearchFunctionality/option";

/**
 * "Name" cell of the Data Room tables: icon, name and shared mark. A long name
 * is cut with "..." so that both icons always stay visible.
 */
const NameCell = ({ name, isFolder, isShared, onOpen }) => (
  <div className={styles["nameCell"]} onClick={isFolder ? onOpen : undefined}>
    <img
      src={isFolder ? folderColor : getIconSource(getFileExtension(name))}
      alt=''
      draggable='false'
      {...(!isFolder && { width: 25, height: 25 })}
    />
    <Tooltip title={name} showArrow={false} placement='top'>
      <span
        className={styles["dataroom_table_heading"]}
        onClick={isFolder ? undefined : onOpen}>
        {name}
      </span>
    </Tooltip>
    {isShared && <img src={sharedIcon} alt='' draggable='false' />}
  </div>
);

export default NameCell;
