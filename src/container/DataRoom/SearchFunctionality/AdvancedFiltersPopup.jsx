import React, { useRef } from "react";
import { Row, Col } from "react-bootstrap";
import Select from "react-select";
import DatePicker from "react-multi-date-picker";
import InputIcon from "react-multi-date-picker/components/input_icon";
import { useTranslation } from "react-i18next";
import { Button, TextField } from "../../../components/elements";
import styles from "../DataRoom.module.css";
import Cross from "../../../assets/images/cuticon.svg";
import {
  OptionsDocument,
  optionsLocations,
  OptionsOwner,
  optionsLastmodified,
} from "./option";
import useAssigneeOptions from "./useAssigneeOptions";
import useCalendarLocale from "./useCalendarLocale";

// One full-width dropdown row of the popup
const SelectRow = ({ className = "mt-2", children }) => (
  <Row className={className}>
    <Col lg={12} md={12} sm={12} className="select-dropdowns-height">
      {children}
    </Col>
  </Row>
);

/**
 * "Search options" box under the search input: type / people / name /
 * location / date filters with Cancel and Search buttons.
 * It only displays; the handlers live in the search bar.
 */
const AdvancedFiltersPopup = ({
  searchResultsFields,
  itemName,
  customRangeVisible,
  selectedStartDate,
  selectedEndDate,
  onChangeType,
  onChangePeople,
  onChangeItemName,
  onChangeLocation,
  onChangeDate,
  onChangeStartDate,
  onChangeEndDate,
  onClose,
  onSearch,
}) => {
  const { t } = useTranslation();
  const calendRef = useRef();
  const assigneeOptions = useAssigneeOptions();
  const { calendarValue, localValue } = useCalendarLocale();

  const pickerProps = {
    format: "DD MMM, YYYY",
    onOpenPickNewDate: false,
    editable: false,
    containerClassName: styles["datePicker_Container"],
    className: "datePickerTodoCreate2",
    inputMode: "",
    calendar: calendarValue,
    locale: localValue,
    ref: calendRef,
  };

  return (
    <Row>
      <Col
        lg={12}
        md={12}
        sm={12}
        className={styles["Drop_Down_searchBar_Options"]}
      >
        <Row>
          <Col
            lg={12}
            md={12}
            sm={12}
            className="d-flex justify-content-end position-relative"
          >
            <Button
              className={styles["CrossButton"]}
              icon={
                <img
                  draggable="false"
                  className="cursor-pointer"
                  src={Cross}
                  width="10.35px"
                  height="10.01px"
                  alt=""
                />
              }
              onClick={onClose}
            />
          </Col>
        </Row>
        <SelectRow className="mt-1">
          <Select
            options={OptionsDocument(t)}
            placeholder={t("Documents")}
            isSearchable={false}
            onChange={onChangeType}
            value={searchResultsFields.Type}
          />
        </SelectRow>
        <SelectRow>
          <Select
            options={OptionsOwner(t).concat(assigneeOptions)}
            placeholder={t("People")}
            onChange={onChangePeople}
            value={searchResultsFields.People}
          />
        </SelectRow>
        <Row className="mt-2 Inputfield_for_data_room">
          <Col lg={12} md={12} sm={12}>
            <TextField
              labelclass="textFieldSearch d-none"
              placeholder={t("Enter-a-team-the-matches-part-of-the-file-name")}
              value={itemName}
              name="Enterfilename"
              change={onChangeItemName}
            />
          </Col>
        </Row>
        <SelectRow>
          <Select
            options={optionsLocations(t)}
            placeholder={t("Location")}
            onChange={onChangeLocation}
            value={searchResultsFields.Location}
          />
        </SelectRow>
        <SelectRow>
          <Select
            options={optionsLastmodified(t)}
            placeholder={t("Date-modified")}
            onChange={onChangeDate}
            value={searchResultsFields.Date}
          />
        </SelectRow>
        {customRangeVisible && (
          <Row className="mt-2">
            <Col
              lg={6}
              md={6}
              sm={12}
              className={styles["datePickerTodoCreate2"]}
            >
              <DatePicker
                {...pickerProps}
                render={
                  <InputIcon
                    placeholder={t("select-start-date")}
                    className={styles["datepicker_input"]}
                  />
                }
                onChange={onChangeStartDate}
                maxDate={selectedEndDate}
              />
            </Col>
            <Col
              lg={6}
              md={6}
              sm={6}
              className={styles["datePickerTodoCreate2"]}
            >
              <DatePicker
                {...pickerProps}
                render={
                  <InputIcon
                    placeholder={t("select-end-date")}
                    className={styles["datepicker_input"]}
                  />
                }
                onChange={onChangeEndDate}
                minDate={selectedStartDate}
              />
            </Col>
          </Row>
        )}

        <Row className="mt-5">
          <Col
            lg={12}
            md={12}
            sm={12}
            className="d-flex justify-content-end gap-3"
          >
            <Button
              text={t("Cancel")}
              className={styles["cancell_Search_button_Dataroom"]}
              onClick={onClose}
            />
            <Button
              text={t("Search")}
              className={styles["Search_Search_button_Dataroom"]}
              onClick={onSearch}
            />
          </Col>
        </Row>
      </Col>
    </Row>
  );
};

export default AdvancedFiltersPopup;
