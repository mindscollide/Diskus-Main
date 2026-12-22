import React from "react";
import { Row, Col } from "react-bootstrap";
import { useTranslation } from "react-i18next";
import styles from "../DataRoom.module.css";
import { OptionsDocument2 } from "./option";

/**
 * Dropdown under the search input: file-type shortcuts (click = search right
 * away) and the "Show search options" link.
 */
const FileTypePopup = ({ onSelectType, onShowOptions }) => {
  const { t } = useTranslation();
  return (
    <Row>
      <Col lg={12} md={12} sm={12} className={styles["Drop_Down_searchBar"]}>
        <Row className="mt-3">
          <Col
            lg={12}
            md={12}
            sm={12}
            className=" d-flex gap-5 justify-content-center text-center"
          >
            {OptionsDocument2(t).map((data) => (
              <span
                key={data.value}
                onClick={() => onSelectType(data.value)}
                className="cursor-pointer"
              >
                <img
                  draggable="false"
                  src={data.imgSrc}
                  height="19.25px"
                  alt=""
                  width="16.85px"
                />
                <span className={styles["DropDown_name"]}>{data.label}</span>
              </span>
            ))}
          </Col>
        </Row>
        <Row className="mt-4">
          <Col
            lg={12}
            md={12}
            sm={12}
            className={styles["Show_more_options"]}
          >
            <Row>
              <Col
                lg={12}
                md={12}
                sm={12}
                className="d-flex align-items-center mt-2"
              >
                <span
                  className={styles["Search_option_text_span"]}
                  onClick={onShowOptions}
                >
                  {t("Show-search-options")}
                </span>
              </Col>
            </Row>
          </Col>
        </Row>
      </Col>
    </Row>
  );
};

export default FileTypePopup;
