import React from "react";
import { Row, Col } from "react-bootstrap";
import { LoadingOutlined } from "@ant-design/icons";
import { Spin } from "antd/lib";
import InfiniteScroll from "react-infinite-scroll-component";
import { useTranslation } from "react-i18next";
import { TableToDo } from "../../../components/elements";
import GridViewDataRoom from "../GridViewDataRoom/GridViewDataRoom";
import EmptyPNGScreenSearch from "../../../assets/images/EmptySearchPNGDataRoom.png";
import styles from "./searchComponent.module.css";
import { optionsforFile, optionsforFolder } from "./option";
import { searchRowKey } from "./searchColumns";

const loadingIcon = <LoadingOutlined style={{ fontSize: 36 }} spin />;

// Table shown when nothing matches
const NoMatchFound = ({ t }) => (
  <Row>
    <Col
      lg={12}
      md={12}
      sm={12}
      className='d-flex flex-column flex-wrap gap-1 justify-content-center align-items-center'>
      <img
        src={EmptyPNGScreenSearch}
        alt=''
        height='227.48px'
        width='199.04px'
      />
      <span className={styles["NoMatchFoundHeading"]}>
        {t("No-match-found")}
      </span>
      <span className={styles["NoMatchFoundSubHeading"]}>
        {t("Try-another-search")}
      </span>
      <span className={styles["NoMatchFoundSubHeading"]}>
        {t("Find-a-file-by-type-owner-and-more.")}
      </span>
    </Col>
  </Row>
);

/**
 * The results: grid view, list (table) view, or an empty message, loaded
 * page by page while scrolling.
 */
const SearchResultsList = ({
  data,
  totalRecords,
  onScroll,
  gridbtnactive,
  listviewactive,
  columns,
  sort,
  onSort,
  setSearchTabOpen,
  setDetailView,
}) => {
  const { t } = useTranslation();

  if (!gridbtnactive && listviewactive !== true) {
    return (
      <div className={styles["empty-search-state"]}>
        <Row className='mt-2'>
          <Col
            lg={12}
            md={12}
            sm={12}
            className='d-flex justify-content-center'>
            <span className={styles["Message_nofiles"]}>
              {t("There-are-no-items-here")}
            </span>
          </Col>
        </Row>
      </div>
    );
  }

  return (
    <InfiniteScroll
      dataLength={data.length}
      next={onScroll}
      style={
        gridbtnactive
          ? { overflowX: "hidden", overflowY: "auto" }
          : { overflowX: "hidden" }
      }
      hasMore={data.length !== totalRecords}
      height={gridbtnactive ? "54vh" : "57vh"}
      endMessage=''
      loader={
        data.length <= totalRecords && (
          <Row>
            <Col
              sm={12}
              md={12}
              lg={12}
              className='d-flex justify-content-center mt-2'>
              <Spin indicator={loadingIcon} />
            </Col>
          </Row>
        )
      }>
      {gridbtnactive ? (
        <GridViewDataRoom
          data={data}
          sort={sort}
          onSort={onSort}
          optionsforFolder={optionsforFolder(t)}
          optionsforFile={optionsforFile(t)}
          setSearchTabOpen={setSearchTabOpen}
          setDetailView={setDetailView}
        />
      ) : (
        <TableToDo
          rowKey={searchRowKey}
          sortDirections={["descend", "ascend"]}
          column={columns}
          className={"DataRoom_Table"}
          rows={data}
          pagination={false}
          size={"middle"}
          locale={{ emptyText: <NoMatchFound t={t} /> }}
        />
      )}
    </InfiniteScroll>
  );
};

export default SearchResultsList;
