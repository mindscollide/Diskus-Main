import React, { useEffect, useRef, useState } from "react";
import { TextField } from "../../../components/elements";
import { searchDocumentsAndFoldersApi } from "../../../store/actions/DataRoom_actions";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import styles from "../DataRoom.module.css";
import blackCrossIcon from "../../../assets/images/BlackCrossIconModals.svg";
import searchicon from "../../../assets/images/searchicon.svg";
import { OptionsDocument } from "./option";
import { formatDateToUTC } from "../../../commen/functions/date_formater";
import { Tooltip } from "antd";
import {
  buildDefaultSearchFields,
  buildSearchPayload,
  getRawDateRange,
  getTypeFlags,
  ALL_TYPE_FLAGS,
  ANY_TYPE_OPTION,
  SEARCH_DEFAULT_SORT,
} from "./searchPayload";
import FileTypePopup from "./FileTypePopup";
import AdvancedFiltersPopup from "./AdvancedFiltersPopup";

// Empty values the search state is reset to
const EMPTY_RESULT_FIELDS = {
  Date: null,
  Type: null,
  Location: null,
  People: null,
};

const EMPTY_BOX_FIELDS = {
  documentType: { value: 0, label: "" },
  lastModifedDate: { value: 0, label: "" },
  documetLocation: { value: 0, label: "" },
  itemname: "",
  haswords: "",
  owner: { value: 0, label: "" },
  specifiPeople: "",
};

const SearchBarComponent = ({
  setSearchDataFields,
  searchDataFields,
  setSearchTabOpen,
  searchTabOpen,
  setSearchbarshow,
  searchbarshow,
  setSearchResultFields,
  searchResultsFields,
}) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const searchBarRef = useRef();
  const [searchbarsearchoptions, setSearchbarsearchoptions] = useState(false);
  const userID = localStorage.getItem("userID");
  const organizationID = localStorage.getItem("organizationID");
  const currentView = localStorage.getItem("setTableView");
  const ids = { userID, organizationID };
  // flag for the custom date range
  const [customRangeVisible, setCustomRangeVisible] = useState(false);
  // dates validation of the custom range
  const [selectedStartDate, setSelectedStartDate] = useState(null);
  const [selectedEndDate, setSelectedEndDate] = useState(null);
  const [searchResultBoxFields, setSearchResultBoxFields] =
    useState(EMPTY_BOX_FIELDS);

  // this is used for input title
  const handleTitleSearch = (e) => {
    setSearchDataFields({ ...searchDataFields, Title: e.target.value });
  };

  // Enter in the input: search everywhere by the typed name
  const handleOnEnterTitleSearch = (event) => {
    if (event.key === "Enter" && searchDataFields.Title !== "") {
      setSearchTabOpen(true);
      setSearchbarshow(false);
      const fresh = buildDefaultSearchFields(ids, {
        Title: searchDataFields.Title,
      });
      dispatch(searchDocumentsAndFoldersApi(navigate, t, fresh));
      // isImages / isAudios / isSites keep their previous value, as before
      const { isImages, isAudios, isSites, ...fields } = fresh;
      setSearchDataFields((prev) => ({ ...prev, ...fields }));
    }
  };

  //   this is for oprn drope down on click on input field
  const searchbardropdownShow = () => {
    setSearchbarshow(true);
    if (searchbarsearchoptions === true) {
      setSearchbarsearchoptions(false);
    }
  };

  // this is for reset functionality
  const resteFunctionality = () => {
    setSearchTabOpen(false);
    setSearchbarsearchoptions(false);
    setSearchbarshow(true);
    setSearchDataFields((prev) => ({
      ...prev,
      ...buildDefaultSearchFields(ids, { StatusID: currentView }),
    }));
    setSearchResultFields(EMPTY_RESULT_FIELDS);
    setSearchResultBoxFields(EMPTY_BOX_FIELDS);
    setSelectedStartDate(null);
    setSelectedEndDate(null);
  };

  // this is for Show Search Options onclick function
  const showSearchResultsOptions = () => {
    setSearchbarshow(false);
    setSearchbarsearchoptions(true);
  };

  // this for document selection on search dropdown
  const handleChangeDocuments = (documentID) => {
    const typeFlags = getTypeFlags(documentID);
    if (typeFlags) {
      // the new search starts with the default sorting
      setSearchDataFields({
        ...searchDataFields,
        ...typeFlags,
        ...SEARCH_DEFAULT_SORT,
      });
    }
    const data = buildDefaultSearchFields(ids, typeFlags);
    dispatch(searchDocumentsAndFoldersApi(navigate, t, data));
    setSearchTabOpen(true);
    setSearchbarshow(false);

    const selectedOption = OptionsDocument(t).find(
      (option) => option.value === documentID,
    );

    if (selectedOption) {
      setSearchResultFields({
        ...searchResultsFields,
        Type: {
          value: selectedOption.value,
          label: selectedOption.label,
        },
      });
    }
  };

  // this is cross icon of search modal
  const SearchiconClickOptionsHide = () => {
    setSearchTabOpen(false);
    setSearchbarsearchoptions(false);
    setSearchbarshow(false);
            setCustomRangeVisible(false);
    setSearchDataFields(buildDefaultSearchFields(ids));
    setSearchResultFields(EMPTY_RESULT_FIELDS);
    setSearchResultBoxFields(EMPTY_BOX_FIELDS);
    setSelectedEndDate(null);
    setSelectedStartDate(null);
  };

  const SearchiconClickOptions = () => {
    setSearchbarsearchoptions(true);
    if (searchbarshow === true) {
      setSearchbarshow(false);
    }
  };

  // this is onchange envent of search modal Documnet
  const handleChangeDocumentsOptions = (event) => {
    setSearchResultFields((prevState) => ({ ...prevState, Type: event }));
    const typeFlags = getTypeFlags(event.value);
    if (typeFlags) {
      setSearchDataFields({ ...searchDataFields, ...typeFlags });
    }
  };

  // Search modal Owner handle Change Function
  // (1 = anyone, 2 = owned by me, 3 = not owned by me, else a specific user)
  const handleChangeStatus = (event) => {
    const anyType = OptionsDocument(t).find(
      (option) => option.value === ANY_TYPE_OPTION,
    );
    setSearchResultFields((prevState) => ({
      ...prevState,
      People: event,
      Type: event.value === 1 && prevState.Type?.value ? anyType : prevState.Type,
    }));
    const isFixedOption = [1, 2, 3].includes(event.value);
    setSearchDataFields({
      ...searchDataFields,
      isOwnedByMe: isFixedOption ? event.value : 3,
      isSpecificUser: !isFixedOption,
      UserIDToSearch: isFixedOption ? 0 : parseInt(event.value),
      ...(event.value === 1 && ALL_TYPE_FLAGS),
    });
  };

  // this is location handler of modal search
  const handleChangeLocationValue = (event) => {
    setSearchResultFields((prevState) => ({
      ...prevState, // Copy the existing state
      Location: event, // Update the Type field
    }));

    setSearchDataFields({
      ...searchDataFields,
      StatusID: parseInt(event.value),
      // a chosen "People" filter keeps its own value
      ...(!searchResultsFields?.People?.value && {
        isOwnedByMe: event.value === 2 ? 3 : 1,
      }),
    });
  };
  // "file name" input of the options box
  const handleChangeItemName = (event) => {
    setSearchResultBoxFields({
      ...searchResultBoxFields,
      itemname: event.target.value,
    });
  };

  // Search Box Last modified Date handle Change Function
  const handleChangeLastModifedDate = (event) => {
    setSearchResultFields((prevState) => ({ ...prevState, Date: event }));
    let startDate = null;
    let endDate = null;

    if (event.value === 7) {
      setCustomRangeVisible(true); // Custom range
    } else if (event.value === 1) {
      // Any time
      setSearchDataFields({
        ...searchDataFields,
        LastModifiedEndDate: "",
        LastModifiedStartDate: "",
      });
      setCustomRangeVisible(false);
    } else {
      const range = getRawDateRange(event.value);
      if (range) {
        ({ startDate, endDate } = range);
        setCustomRangeVisible(false);
        setSearchDataFields({
          ...searchDataFields,
          LastModifiedEndDate: endDate,
          LastModifiedStartDate: startDate,
        });
      }
    }
    return { startDate, endDate };
  };

  // this is select for start date
  const handleStartDatePickerChange = (dates) => {
    setSelectedStartDate(dates);
    setSearchDataFields({
      ...searchDataFields,
      LastModifiedStartDate: new Date(dates),
    });
      };

  // this is select for end date
  const handleEndDatePickerChange = (dates) => {
    setSelectedEndDate(dates);
    setSearchDataFields({
      ...searchDataFields,
      LastModifiedEndDate: new Date(dates),
    });
      };

  // this is search button handler of serach modal
  const handleSearch = async () => {
    const { LastModifiedStartDate, LastModifiedEndDate } = searchDataFields;
    const data = buildSearchPayload(searchDataFields, ids, {
      Title: searchResultBoxFields.itemname,
      LastModifiedStartDate: LastModifiedStartDate
        ? formatDateToUTC(LastModifiedStartDate, 1)
        : "",
      LastModifiedEndDate: LastModifiedEndDate
        ? formatDateToUTC(LastModifiedEndDate, 2)
        : "",
    });

    await dispatch(searchDocumentsAndFoldersApi(navigate, t, data));
    setSelectedStartDate(null);
    setSelectedEndDate(null);
    setSearchTabOpen(true);
    setSearchbarsearchoptions(false);
    setSearchbarshow(false);
            setCustomRangeVisible(false);
  };

  // Keep the latest "dropdown open" value for the listener below
  const isDropdownOpen = useRef(false);
  isDropdownOpen.current = searchbarshow;

  // Capture phase: runs before any React onClick, so an element that calls
  // stopPropagation (table rows, buttons...) cannot stop the popup from closing.
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        isDropdownOpen.current &&
        searchBarRef.current &&
        !searchBarRef.current.contains(event.target)
      ) {
        setSearchbarshow(false);
      }
    };
    document.addEventListener("click", handleOutsideClick, true);
    return () => document.removeEventListener("click", handleOutsideClick, true);
  }, []);

  return (
    // The ref covers the input AND the popup: a click on the input is not an
    // "outside" click, otherwise it closes the popup it has just opened.
    <div className="position-relative" ref={searchBarRef}>
      <TextField
        value={searchDataFields.Title}
        change={handleTitleSearch}
        placeholder={t("Search-on-file-and-folder-name")}
        applyClass={"dataRoomSearchInput"}
        labelclass="d-none"
        onClick={searchbardropdownShow}
        onKeyDown={handleOnEnterTitleSearch}
        inputicon={
          searchTabOpen ? (
            <>
              <span className="d-flex gap-2">
                <img
                  draggable="false"
                  src={blackCrossIcon}
                  alt=""
                  className="cursor-pointer"
                  onClick={resteFunctionality}
                />
                <Tooltip placement="bottomLeft" title={t("Search-filters")}>
                  <img
                    draggable="false"
                    src={searchicon}
                    alt=""
                    className="cursor-pointer"
                    onClick={SearchiconClickOptions}
                  />
                </Tooltip>
              </span>
            </>
          ) : (
            <Tooltip placement="bottomLeft" title={t("Search-filters")}>
              <img
                draggable="false"
                src={searchicon}
                alt=""
                className="cursor-pointer"
                onClick={SearchiconClickOptions}
              />
            </Tooltip>
          )
        }
        iconclassname={
          searchTabOpen
            ? styles["dataroom_searchinput"]
            : styles["dataroom_searchinput2"]
        }
      />
      {searchbarsearchoptions ? (
        <AdvancedFiltersPopup
          searchResultsFields={searchResultsFields}
          itemName={searchResultBoxFields.itemname}
          customRangeVisible={customRangeVisible}
          selectedStartDate={selectedStartDate}
          selectedEndDate={selectedEndDate}
          onChangeType={handleChangeDocumentsOptions}
          onChangePeople={handleChangeStatus}
          onChangeItemName={handleChangeItemName}
          onChangeLocation={handleChangeLocationValue}
          onChangeDate={handleChangeLastModifedDate}
          onChangeStartDate={handleStartDatePickerChange}
          onChangeEndDate={handleEndDatePickerChange}
          onClose={SearchiconClickOptionsHide}
          onSearch={handleSearch}
        />
      ) : null}
      {searchbarshow ? (
        <FileTypePopup
          onSelectType={handleChangeDocuments}
          onShowOptions={showSearchResultsOptions}
        />
      ) : null}
    </div>
  );
};
export default SearchBarComponent;
