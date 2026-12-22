import React, { useRef } from "react";
import { Row, Col } from "react-bootstrap";
import DatePicker from "react-multi-date-picker";
import InputIcon from "react-multi-date-picker/components/input_icon";
import { useTranslation } from "react-i18next";
import { Button, Modal } from "../../../components/elements";
import styles from "./searchComponent.module.css";
import stylesss from "../DataRoom.module.css";
import useCalendarLocale from "./useCalendarLocale";

/** "Custom date range" popup: pick a start and an end date, then Search. */
const CustomDateRangeModal = ({
  show,
  onClose,
  selectedStartDate,
  selectedEndDate,
  onChangeStartDate,
  onChangeEndDate,
  onSearch,
}) => {
  const { t } = useTranslation();
  const calendRef = useRef();
  const { calendarValue, localValue } = useCalendarLocale();

  const pickerProps = {
    format: "DD MMM, YYYY",
    containerClassName: stylesss["datePicker_Container"],
    onOpenPickNewDate: true,
    editable: false,
    className: "datePickerTodoCreate2",
    inputMode: "",
    calendar: calendarValue,
    locale: localValue,
    ref: calendRef,
  };

  return (
    <Modal
      show={show}
      onHide={onClose}
      setShow={onClose}
      centered
      ModalTitle={
        <Row>
          <Col>
            <span className={styles["custom_date_range_heading"]}>
              {t("Custom-date-range")}
            </span>
          </Col>
        </Row>
      }
      ModalBody={
        <Row className='mt-2'>
          <Col
            lg={6}
            md={6}
            sm={12}
            className={styles["datePickerTodoCreate2"]}>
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
            className={styles["datePickerTodoCreate2"]}>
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
      }
      ModalFooter={
        <Button
          text={t("Search")}
          className={styles["cancell_Search_button_Dataroom"]}
          onClick={onSearch}
        />
      }
    />
  );
};

export default CustomDateRangeModal;
