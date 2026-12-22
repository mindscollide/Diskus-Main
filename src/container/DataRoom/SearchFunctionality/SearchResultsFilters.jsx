import React from "react";
import { Row, Col } from "react-bootstrap";
import Select from "react-select";
import { useTranslation } from "react-i18next";
import styles from "./searchComponent.module.css";
import {
  OptionsDocument,
  optionsLastmodified,
  optionsLocations,
  OptionsOwner,
} from "./option";
import useAssigneeOptions from "./useAssigneeOptions";

// One dropdown cell of the filter row
const FilterCol = ({ sm, children }) => (
  <Col
    lg={2}
    md={2}
    sm={sm}
    className={styles["select-dropdowns-height-DataRoom"]}>
    {children}
  </Col>
);

/** Filter row above the results: type / location / people / date + Clear all. */
const SearchResultsFilters = ({
  searchResultsFields,
  dateLabel,
  onChangeType,
  onChangeLocation,
  onChangePeople,
  onChangeDate,
  onClearAll,
}) => {
  const { t } = useTranslation();
  const assigneeOptions = useAssigneeOptions();

  return (
    <Row className='mt-3'>
      <FilterCol sm={12}>
        <Select
          classNamePrefix={"searchResult_Document"}
          options={OptionsDocument(t)}
          placeholder={t("Document-type")}
          isSearchable={false}
          onChange={onChangeType}
          value={searchResultsFields?.Type ?? null}
          menuPortalTarget={document.body}
        />
      </FilterCol>
      <FilterCol sm={3}>
        <Select
          classNamePrefix={"searchResult_Document"}
          options={optionsLocations(t)}
          placeholder={t("Location")}
          isSearchable={false}
          onChange={onChangeLocation}
          menuPortalTarget={document.body}
          value={searchResultsFields?.Location ?? null}
        />
      </FilterCol>
      <FilterCol sm={3}>
        <Select
          options={OptionsOwner(t).concat(assigneeOptions)}
          placeholder={t("People")}
          classNamePrefix={"searchResult_Document"}
          onChange={onChangePeople}
          isSearchable={false}
          menuPortalTarget={document.body}
          value={searchResultsFields?.People ?? null}
        />
      </FilterCol>
      <FilterCol sm={2}>
        <Select
          options={optionsLastmodified(t)}
          classNamePrefix={"searchResult_Document"}
          placeholder={
            <span className={styles["placeholder-text"]}>{dateLabel}</span>
          }
          onChange={onChangeDate}
          isSearchable={false}
          menuPortalTarget={document.body}
          value={searchResultsFields?.Date ?? null}
        />
      </FilterCol>
      <FilterCol sm={2}>
        <span className={styles["Clear_All_btn"]} onClick={onClearAll}>
          {t("Clear-all")}
        </span>
      </FilterCol>
    </Row>
  );
};

export default SearchResultsFilters;
