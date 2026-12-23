import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Row, Col } from "react-bootstrap";
import styles from "./searchComponent.module.css";
import {
  DataRoomDownloadFileApiFunc,
  DataRoomDownloadFileWithFooterApiFunc,
  DataRoomDownloadFolderApiFunc,
  dataBehaviour,
  deleteSharedFileDataroom,
  deleteSharedFolderDataroom,
  getLastSearchRequest,
  searchDocumentsAndFoldersApi,
} from "../../../store/actions/DataRoom_actions";
import {
  getDataAnalyticsCountApi,
  getFilesandFolderDetailsApi,
} from "../../../store/actions/DataRoom2_actions";
import { createWorkflowApi } from "../../../store/actions/workflow_actions";
import { allAssignessList } from "../../../store/actions/Get_List_Of_Assignees";
import {
  checkFeatureIDAvailability,
  openDocumentViewer,
} from "../../../commen/functions/utils";
import {
  buildDefaultSearchFields,
  buildSearchPayload,
  getDateRange,
  getTypeFlags,
  ALL_TYPE_FLAGS,
  ANY_TYPE_OPTION,
} from "./searchPayload";
import { getSearchColumns } from "./searchColumns";
import {
  getNextSort,
  scrollListToTop,
  SORT_BY,
} from "../../../commen/functions/dataRoomSort";
import SearchResultsFilters from "./SearchResultsFilters";
import SearchResultsList from "./SearchResultsList";
import CustomDateRangeModal from "./CustomDateRangeModal";
import { OptionsDocument } from "./option";
import useSearchRealtime from "./useSearchRealtime";

const SearchComponent = ({
  setSearchDataFields,
  searchDataFields,
  getFolderDocuments,
  gridbtnactive,
  listviewactive,
  setSearchResultFields,
  searchResultsFields,
  setSearchTabOpen,
  showShareFileModal,
  setShowreanmemodal,
  setRenameFolderData,
  setShowRenameFile,
  setRenameFileData,
  setDetailView,
  setIsFolderDeleteId,
  setIsFolderDelete,
  setIsFileDeleteId,
  setIsFileDelete,
  setFileDataforAnalyticsCount,
  showShareFolderModal,
}) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const DataRoomReducer = useSelector((state) => state.DataRoomReducer);
  const assignees = useSelector((state) => state.assignees);
  const [searchAllData, setSearchAllData] = useState([]);
  const [sRowsData, setSRowsData] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);
  const [customRangeVisible, setCustomRangeVisible] = useState(false);
  const [dateValue, setDateValue] = useState(t("Date-modified"));
  const [selectedStartDate, setSelectedStartDate] = useState(null);
  const [selectedEndDate, setSelectedEndDate] = useState(null);
  // selected column, kept in the search fields so filters and scroll use it too
  const sort = {
    sortBy: searchDataFields.SortBy,
    isDescending: searchDataFields.isDescending,
  };
  const userID = localStorage.getItem("userID");
  const organizationID = localStorage.getItem("organizationID");
  const ids = { userID, organizationID };

  // the People dropdown needs the assignees list
  useEffect(() => {
    if (assignees?.user && assignees?.user?.length === 0) {
      dispatch(allAssignessList(navigate, t, false));
    }
  }, []);

  // Filters of the results on screen (same request as the one that was sent)
  const getCurrentRequest = () =>
    getLastSearchRequest() ?? buildSearchPayload(searchDataFields, ids);

  // Sort the results (column header or grid dropdown)
  const applySort = (next) => {
    scrollListToTop();
    setSearchDataFields({
      ...searchDataFields,
      SortBy: next.sortBy,
      isDescending: next.isDescending,
    });
    const data = {
      ...getCurrentRequest(),
      sRow: 0,
      SortBy: next.sortBy,
      isDescending: next.isDescending,
    };
    dispatch(searchDocumentsAndFoldersApi(navigate, t, data, 1));
  };

  const handeClickSortingFunc = (sortBy) => {
    applySort(getNextSort(sort, sortBy));
  };

  const handleLinkClick = (e, record) => {
    e.preventDefault();
    if (checkFeatureIDAvailability(20)) {
      const pdfData = {
        taskId: record.id,
        commingFrom: 4,
        fileName: record.name,
        attachmentID: record.id,
        isPermission: record.permissionID,
      };
      const pdfDataJson = JSON.stringify(pdfData);
      let ext = record.name.split(".").pop();

      openDocumentViewer(ext, pdfDataJson, dispatch, navigate, t, record);
    }
  };

  const fileOptionsSelect = (data, record, pdfDataJson) => {
    if (data.value === 1) {
      if (checkFeatureIDAvailability(20)) {
        // Open on Apryse
        let ext = record?.name?.split(".").pop();
        openDocumentViewer(ext, pdfDataJson, dispatch, navigate, t, record);
      }
    } else if (data.value === 2) {
      // Share File Modal
      if (record.isFolder) {
        showShareFolderModal(record.id, record.name);
      } else {
        showShareFileModal(record.id, record.name);
      }
    } else if (data.value === 3) {
      // Rename Folder and File
      if (record.isFolder) {
        setShowreanmemodal(true);
        setRenameFolderData(record);
      } else {
        setShowRenameFile(true);
        setRenameFileData(record);
      }
    } else if (data.value === 4) {
      // View Details File and Folder
      let Data = {
        ID: record.id,
        isFolder: !!record.isFolder,
      };
      dispatch(getFilesandFolderDetailsApi(navigate, t, Data, setDetailView));
    } else if (data.value === 5) {
      // Download File and Folder
      if (record.isFolder === true) {
        let data = {
          FolderID: Number(record.id),
        };
        dispatch(DataRoomDownloadFolderApiFunc(navigate, data, t, record.name));
      } else {
        let data = {
          FileID: Number(record.id),
        };
        if (record.name?.split(".")[1] === "pdf") {
          dispatch(
            DataRoomDownloadFileWithFooterApiFunc(
              navigate,
              data,
              t,
              record.name,
            ),
          );
        } else {
          dispatch(DataRoomDownloadFileApiFunc(navigate, data, t, record.name));
        }
      }
    } else if (data.value === 6) {
      // Delete File and Folder
      if (record.isFolder) {
        setIsFolderDeleteId(record.id);
        setIsFolderDelete(true);
      } else {
        setIsFileDeleteId(record.id);
        setIsFileDelete(true);
      }
      // Delete File
    } else if (data.value === 7) {
      // Analytics (folder and file use the same request)
      let Data = {
        FileID: Number(record.id),
      };
      dispatch(
        getDataAnalyticsCountApi(
          navigate,
          t,
          Data,
          record,
          setFileDataforAnalyticsCount,
        ),
      );
    } else if (data.value === 8) {
      // Create Signature Flow
      let dataRoomData = {
        FileID: Number(record.id),
      };
      dispatch(createWorkflowApi(dataRoomData, navigate, t, pdfDataJson));
    } else if (data.value === 9) {
      if (record.isFolder) {
        let removeSharedFolder = {
          FolderSharingID: record.sharingID,
        };
        dispatch(deleteSharedFolderDataroom(navigate, removeSharedFolder, t));
      } else {
        // Remove Shared File
        let removeShareData = {
          FileSharingID: Number(record.sharingID),
        };
        dispatch(deleteSharedFileDataroom(navigate, removeShareData, t));
      }
    }
  };
  // this is for deta set into table
  useEffect(() => {
    try {
      if (
        DataRoomReducer.SearchFilesAndFoldersResponse !== null &&
        DataRoomReducer.SearchFilesAndFoldersResponse !== undefined &&
        DataRoomReducer.SearchFilesAndFoldersResponse.length > 0
      ) {
        if (DataRoomReducer.dataBehaviour) {
          dispatch(dataBehaviour(false));
          let copyData = [...searchAllData];
          DataRoomReducer.SearchFilesAndFoldersResponse.forEach((data) => {
            copyData.push(data);
          });
          setSearchAllData(copyData);
          setTotalRecords(DataRoomReducer.SearchFileListCount);
          setSRowsData(
            (prev) =>
              prev + DataRoomReducer.SearchFilesAndFoldersResponse.length,
          );
        } else {
          if (DataRoomReducer.SearchFilesAndFoldersResponse.length > 0) {
            dispatch(dataBehaviour(false));
            setSearchAllData(DataRoomReducer.SearchFilesAndFoldersResponse);
            setTotalRecords(DataRoomReducer.SearchFileListCount);
            setSRowsData(DataRoomReducer.SearchFilesAndFoldersResponse.length);
          } else {
            setSearchAllData([]);
            setTotalRecords(0);
            setSRowsData(0);
          }
        }
      } else if (DataRoomReducer.dataBehaviour === false) {
        setSearchAllData([]);
        setTotalRecords(0);
        setSRowsData(0);
      }
    } catch (error) {
      console.error("src/container/DataRoom/SearchFunctionality/searchComponent.js:", error);
    }
  }, [
    DataRoomReducer.SearchFilesAndFoldersResponse,
    DataRoomReducer.SearchFileListCount,
  ]);

  // MQTT: add / update / remove rows without searching again
  useSearchRealtime({
    rows: searchAllData,
    setRows: setSearchAllData,
    setTotalRecords,
    setLoadedRows: setSRowsData,
    getFilters: getCurrentRequest,
    people: searchResultsFields?.People,
  });

  // api call onscroll
  const handleScroll = async (e) => {
    if (sRowsData <= totalRecords) {
      await dispatch(dataBehaviour(true));
      const data = { ...getCurrentRequest(), sRow: sRowsData };

      await dispatch(searchDocumentsAndFoldersApi(navigate, t, data, 1));
    }
  };

  // "Type" dropdown: only the chosen file type stays on (1 = every type)
  const handleChangeDocumentsOptions = async (event) => {
    setSearchResultFields((prevState) => ({ ...prevState, Type: event }));
    const typeFlags = getTypeFlags(event.value);
    if (typeFlags) {
      setSearchDataFields({ ...searchDataFields, ...typeFlags });
      const data = buildSearchPayload(searchDataFields, ids, {
        ...typeFlags,
      });
      dispatch(searchDocumentsAndFoldersApi(navigate, t, data));
    }
    await dispatch(dataBehaviour(false));
  };

  // "Location" dropdown (the value is also sent as isOwnedByMe)
  const handleChangeLocationValue = async (event) => {
    setSearchResultFields((prevState) => ({ ...prevState, Location: event }));
    setSearchDataFields({
      ...searchDataFields,
      StatusID: parseInt(event.value),
    });
    const data = buildSearchPayload(searchDataFields, ids, {
      StatusID: parseInt(event.value),
      // a chosen "People" filter keeps its own values
      ...(!searchResultsFields?.People?.value && {
        UserIDToSearch: 0,
        isOwnedByMe: Number(event.value),
      }),
    });
    dispatch(searchDocumentsAndFoldersApi(navigate, t, data));
    await dispatch(dataBehaviour(false));
  };

  // "People" dropdown: 1 = anyone, 2 = owned by me, 3 = not owned by me,
  // any other value is the id of a specific user
  const handleChangeStatus = async (event) => {
    const anyType = OptionsDocument(t).find(
      (option) => option.value === ANY_TYPE_OPTION,
    );
    setSearchResultFields((prevState) => ({
      ...prevState,
      People: event,
      Type: event.value === 1 && prevState.Type?.value ? anyType : prevState.Type,
    }));
    if ([1, 2, 3].includes(event.value)) {
      const people = {
        isOwnedByMe: event.value,
        isSpecificUser: false,
        UserIDToSearch: 0,
        ...(event.value === 1 && ALL_TYPE_FLAGS),
      };
      setSearchDataFields({ ...searchDataFields, ...people });
      const data = buildSearchPayload(searchDataFields, ids, people);
      dispatch(searchDocumentsAndFoldersApi(navigate, t, data));
    } else {
      setSearchDataFields({
        ...searchDataFields,
        isOwnedByMe: 3,
        isSpecificUser: true,
        UserIDToSearch: parseInt(event.value),
      });
      const data = buildSearchPayload(searchDataFields, ids, {
        isOwnedByMe: 3,
        isSpecificUser: true,
        UserIDToSearch: parseInt(event.value),
      });
      dispatch(searchDocumentsAndFoldersApi(navigate, t, data));
    }
    await dispatch(dataBehaviour(false));
  };

  // "Last modified" dropdown (7 = custom range, searched from the modal)
  const handleChangeLastModifedDate = async (event) => {
    setSearchResultFields((prevState) => ({ ...prevState, Date: event }));
    setDateValue(event.label);
    let startDate = null;
    let endDate = null;
    if (event.value === 7) {
      setCustomRangeVisible(true);
    } else {
      const range = getDateRange(event.value);
      if (range) {
        ({ startDate, endDate } = range);
        setCustomRangeVisible(false);
        setSearchDataFields({
          ...searchDataFields,
          LastModifiedEndDate: endDate,
          LastModifiedStartDate: startDate,
        });
        const data = buildSearchPayload(searchDataFields, ids, {
          LastModifiedStartDate: range.payloadStart,
          LastModifiedEndDate: range.payloadEnd,
        });
        dispatch(searchDocumentsAndFoldersApi(navigate, t, data));
      }
    }
    await dispatch(dataBehaviour(false));

    return { startDate, endDate };
  };

  // Clear all filters and search again with the defaults
  const handleClearAllSearchOptions = async () => {
    setSearchTabOpen(false);
    setDateValue(t("Date-modified"));
    const defaultFields = buildDefaultSearchFields(ids);
    setSearchDataFields({ ...defaultFields });
    dispatch(searchDocumentsAndFoldersApi(navigate, t, { ...defaultFields }));
    setSearchResultFields({
      Date: null,
      Type: null,
      Location: {
        value: 3,
        label: t("Any-where-in-dataRoom"),
      },
      People: null,
    });

    setSelectedStartDate(null);
    setSelectedEndDate(null);
    await dispatch(dataBehaviour(false));
  };

  // Custom range pickers (start / end date)
  const handleStartDatePickerChange = (dates) => {
    const dateObj = new Date(dates);
    setSelectedStartDate(dateObj);
    setSearchDataFields({
      ...searchDataFields,
      LastModifiedStartDate: dateObj,
    });
  };

  const handleEndDatePickerChange = (dates) => {
    const dateObj = new Date(dates);
    setSelectedEndDate(dateObj);
    setSearchDataFields({
      ...searchDataFields,
      LastModifiedEndDate: dateObj,
    });
  };

  // Search button of the custom range modal
  const handleSearchThroughCustomeRange = async () => {
    const data = buildSearchPayload(searchDataFields, ids, {
      SortBy: searchDataFields.SortBy,
    });
    await dispatch(searchDocumentsAndFoldersApi(navigate, t, data));
    setCustomRangeVisible(false);
    await dispatch(dataBehaviour(false));
  };

  const sorterFor = (sortBy) => {
    if (sort.sortBy !== sortBy) return null;
    return sort.isDescending ? "descend" : "ascend";
  };

  const columns = getSearchColumns({
    t,
    sorters: {
      name: sorterFor(SORT_BY.NAME),
      owner: sorterFor(SORT_BY.OWNER),
      modified: sorterFor(SORT_BY.MODIFIED_DATE),
    },
    onSort: handeClickSortingFunc,
    onOpenFolder: getFolderDocuments,
    onOpenFile: handleLinkClick,
    onMenuSelect: fileOptionsSelect,
  });

  return (
    <>
      <Row className='mt-3'>
        <Col lg={12} md={12} sm={12}>
          <span className={styles["Search_result_Heading"]}>
            {t("Search-results")}
          </span>
        </Col>
      </Row>
      <SearchResultsFilters
        searchResultsFields={searchResultsFields}
        dateLabel={dateValue}
        onChangeType={handleChangeDocumentsOptions}
        onChangeLocation={handleChangeLocationValue}
        onChangePeople={handleChangeStatus}
        onChangeDate={handleChangeLastModifedDate}
        onClearAll={handleClearAllSearchOptions}
      />
      <SearchResultsList
        data={searchAllData}
        totalRecords={totalRecords}
        onScroll={handleScroll}
        gridbtnactive={gridbtnactive}
        listviewactive={listviewactive}
        columns={columns}
        sort={sort}
        onSort={applySort}
        setSearchTabOpen={setSearchTabOpen}
        setDetailView={setDetailView}
      />
      <CustomDateRangeModal
        show={customRangeVisible}
        onClose={() => setCustomRangeVisible(false)}
        selectedStartDate={selectedStartDate}
        selectedEndDate={selectedEndDate}
        onChangeStartDate={handleStartDatePickerChange}
        onChangeEndDate={handleEndDatePickerChange}
        onSearch={handleSearchThroughCustomeRange}
      />
    </>
  );
};
export default SearchComponent;
