import { formatDateToYMD } from "../../container/ComplianceUser/CommonComponents/commonFunctions";
import * as actions from "../action_types";

const initialState = {
  Loading: false,
  ResponseMessage: "",
  errorSeverity: null,
  severity: null, // success | error | ""
  GetAllAuthorities: null,
  GetAuthorityByID: null,
  DeleteAuthority: null,
  UpdateAuthority: null,
  AddAuthority: null,
  IsShortCodeExists: null,
  IsAuthorityNameExists: null,
  listOfComplianceByCreator: null,
  ViewComplianceByMeDetails: null,
  SearchComplianceForMe: null,
  ViewComplianceForMeById: null,
  GetComplianceChecklistsWithTasksByComplianceIdForMe: null,
  GetComplianceAndTaskStatuses: null,
  EditCompliance: null,
  AddReopenCompliance: null,
  CreateComplianceDataRoomMap: null,
  SaveComplianceFiles: null,
  SaveComplianceDocumentsAndMapping: null,
  DeleteCheckList: null,
  ChangeTaskStatus: null,
  ComplianceDataRoomMapFolderId: 0,
  addReopenComplianceDetails: null,
  changeCheckListStatus: null,
  // MQTT
  SocketAuthorityInactive: null,
  SocketAuthorityActive: null,
  SocketAuthorityDeleted: null,
  SocketAuthorityCreated: null,
  SocketAuthorityUpdated: null,
  MqttOrganizationSettingUpdated: null,
  GetAllAuthoritiesDropdown: null,
  GetAllTagsByOrganizationID: null,
  AddCompliance: null,
  AddComplianceChecklist: null,
  GetComplianceChecklistsByComplianceId: null,
  CheckComplianceTitleExists: null,
  ViewComplianceById: null,
  CheckChecklistTitleExists: null,
  AddTaskMappingToChecklist: null,
  GetComplianceChecklistsWithTasksByComplianceId: null,
  EditComplianceChecklist: null,
  GetQuarterlySubmittedDashboard: null,
  GetUpcomingDealineComplianceDashboard: null,
  GetComplianceByDashboardData: null,
  GetComplianceTasksDashboardData: null,
  GetComplianceReopenDashboardData: null,
  GetComlianceQuarterlyTasksDashboardData: null,
  GetReportListingData: null,
  GetEndOfComplianceReport: null,
  GetQuarterReport: null,
  GetComplianceStandingReport: null,
  GetAccumulativeReport: null,
  complianceCreatedMqttData: null,
  complianceCheckListMqttData: null,
  complianceCheckListUpdatedMqttData: null,
  complianceUpdateMqttData: null,
  complianceReopenMqttData: null,
  taskMappedCheckListData: null,
  ComplianceListData: null,
  taskStatusChangeUserMqtt: null,
  checklistStatusUpdatedMqttData: null,
};

const ComplainceSettingReducerReducer = (state = initialState, action) => {
  switch (action.type) {
    // ================= GET ALL AUTHORITY =================
    case actions.GET_ALL_AUTHORITY_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.GET_ALL_AUTHORITY_SUCCESS:
      return {
        ...state,
        Loading: false,
        GetAllAuthorities: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.GET_ALL_AUTHORITY_FAIL:
      return {
        ...state,
        Loading: false,
        GetAllAuthorities: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    // ================= INITIAL RESET =================
    case actions.INITIAL_STATE_ADD_AUTHORITY:
      return {
        ...state,
        GetAuthorityByID: null,
        severity: null,
      };

    // ================= GET AUTHORITY BY ID =================
    case actions.GET_AUTHORITY_BY_ID_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.GET_AUTHORITY_BY_ID_SUCCESS:
      return {
        ...state,
        Loading: false,
        GetAuthorityByID: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.GET_AUTHORITY_BY_ID_FAIL:
      return {
        ...state,
        Loading: false,
        GetAuthorityByID: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    // ================= DELETE AUTHORITY =================
    case actions.DELETE_AUTHORITY_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.DELETE_AUTHORITY_SUCCESS:
      return {
        ...state,
        Loading: false,
        DeleteAuthority: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.DELETE_AUTHORITY_FAIL:
      return {
        ...state,
        Loading: false,
        DeleteAuthority: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    // ================= UPDATE AUTHORITY =================
    case actions.UPDATE_AUTHORITY_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.UPDATE_AUTHORITY_SUCCESS:
      return {
        ...state,
        Loading: false,
        UpdateAuthority: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.UPDATE_AUTHORITY_FAIL:
      return {
        ...state,
        Loading: false,
        UpdateAuthority: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    // ================= ADD AUTHORITY =================
    case actions.ADD_AUTHORITY_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.ADD_AUTHORITY_SUCCESS:
      return {
        ...state,
        Loading: false,
        AddAuthority: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.ADD_AUTHORITY_FAIL:
      return {
        ...state,
        Loading: false,
        AddAuthority: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    // ================= IsShortCodeExists =================
    case actions.IS_SHORT_CODE_EXIST_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.IS_SHORT_CODE_EXIST_SUCCESS:
      return {
        ...state,
        Loading: false,
        IsShortCodeExists: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.IS_SHORT_CODE_EXIST_FAIL:
      return {
        ...state,
        Loading: false,
        IsShortCodeExists: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };
    // ================= IsAuthorityNameExists =================
    case actions.IS_AUTHORITY_NAME_EXIST_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.IS_AUTHORITY_NAME_EXIST_SUCCESS:
      return {
        ...state,
        Loading: false,
        IsAuthorityNameExists: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.IS_AUTHORITY_NAME_EXIST_FAIL:
      return {
        ...state,
        Loading: false,
        IsAuthorityNameExists: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    // GetAllAuthoritiesDropDown
    case actions.GET_ALL_AUTHORITIES_DROPDOWN_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.GET_ALL_AUTHORITIES_DROPDOWN_SUCCESS:
      return {
        ...state,
        Loading: false,
        GetAllAuthoritiesDropdown: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.GET_ALL_AUTHORITIES_DROPDOWN_FAIL:
      return {
        ...state,
        Loading: false,
        GetAllAuthoritiesDropdown: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    // GetAllTagsByOrganizationID
    case actions.GET_ALL_TAGS_BY_ORGANIZATION_ID_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.GET_ALL_TAGS_BY_ORGANIZATION_ID_SUCCESS:
      return {
        ...state,
        Loading: false,
        GetAllTagsByOrganizationID: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.GET_ALL_TAGS_BY_ORGANIZATION_ID_FAIL:
      return {
        ...state,
        Loading: false,
        GetAllTagsByOrganizationID: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    // AddCompliance
    case actions.ADD_COMPLIANCE_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.ADD_COMPLIANCE_SUCCESS:
      return {
        ...state,
        Loading: false,
        AddCompliance: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.ADD_COMPLIANCE_FAIL:
      return {
        ...state,
        Loading: false,
        AddCompliance: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    // AddComplianceChecklist
    case actions.ADD_COMPLIANCE_CHECKLIST_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.ADD_COMPLIANCE_CHECKLIST_SUCCESS:
      return {
        ...state,
        Loading: false,
        AddComplianceChecklist: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.ADD_COMPLIANCE_CHECKLIST_FAIL:
      return {
        ...state,
        Loading: false,
        AddComplianceChecklist: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    // GetComplianceChecklistsByComplianceId
    case actions.GET_COMPLIANCE_CHECKLIST_BY_COMPLIANCE_ID_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.GET_COMPLIANCE_CHECKLIST_BY_COMPLIANCE_ID_SUCCESS:
      return {
        ...state,
        Loading: false,
        GetComplianceChecklistsByComplianceId: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.GET_COMPLIANCE_CHECKLIST_BY_COMPLIANCE_ID_FAIL:
      return {
        ...state,
        Loading: false,
        GetComplianceChecklistsByComplianceId: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    // CheckComplianceTitleExists
    case actions.CHECK_COMPLIANCE_TITLE_EXIST_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.CHECK_COMPLIANCE_TITLE_EXIST_SUCCESS:
      return {
        ...state,
        Loading: false,
        CheckComplianceTitleExists: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.CHECK_COMPLIANCE_TITLE_EXIST_FAIL:
      return {
        ...state,
        Loading: false,
        CheckComplianceTitleExists: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    // ViewComplianceById
    case actions.VIEW_COMPLIANCE_BY_ID_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.VIEW_COMPLIANCE_BY_ID_SUCCESS:
      return {
        ...state,
        Loading: false,
        ViewComplianceById: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.VIEW_COMPLIANCE_BY_ID_FAIL:
      return {
        ...state,
        Loading: false,
        ViewComplianceById: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    // CheckChecklistTitleExists
    case actions.CHECK_CHECKLIST_TITLE_EXISTS_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.CHECK_CHECKLIST_TITLE_EXISTS_SUCCESS:
      return {
        ...state,
        Loading: false,
        CheckChecklistTitleExists: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.CHECK_CHECKLIST_TITLE_EXISTS_FAIL:
      return {
        ...state,
        Loading: false,
        CheckChecklistTitleExists: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    // AddTaskMappingToChecklist
    case actions.ADD_TASK_MAPPIING_TO_CHECKLIST_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.ADD_TASK_MAPPIING_TO_CHECKLIST_SUCCESS:
      return {
        ...state,
        Loading: false,
        AddTaskMappingToChecklist: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.ADD_TASK_MAPPIING_TO_CHECKLIST_FAIL:
      return {
        ...state,
        Loading: false,
        AddTaskMappingToChecklist: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    // GetComplianceChecklistsWithTasksByComplianceId
    case actions.GET_TASK_BY_COMPLIANCE_ID_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.GET_TASK_BY_COMPLIANCE_ID_SUCCESS:
      return {
        ...state,
        Loading: false,
        GetComplianceChecklistsWithTasksByComplianceId: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.GET_TASK_BY_COMPLIANCE_ID_FAIL:
      return {
        ...state,
        Loading: false,
        GetComplianceChecklistsWithTasksByComplianceId: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    // EditComplianceChecklist
    case actions.EDIT_COMPLIANCE_CHECKLIST_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.EDIT_COMPLIANCE_CHECKLIST_SUCCESS:
      return {
        ...state,
        Loading: false,
        EditComplianceChecklist: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.EDIT_COMPLIANCE_CHECKLIST_FAIL:
      return {
        ...state,
        Loading: false,
        EditComplianceChecklist: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    // GetComplianceChecklistsWithTasksByComplianceId
    case actions.GET_COMPLIANCE_TASK_BY_COMPLIANCE_ID_FOR_ME_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.GET_COMPLIANCE_TASK_BY_COMPLIANCE_ID_FOR_ME_SUCCESS:
      return {
        ...state,
        Loading: false,
        GetComplianceChecklistsWithTasksByComplianceIdForMe: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.GET_COMPLIANCE_TASK_BY_COMPLIANCE_ID_FOR_ME_FAIL:
      return {
        ...state,
        Loading: false,
        GetComplianceChecklistsWithTasksByComplianceIdForMe: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    //MQTT for Authority Work
    case actions.AUTHORITY_INACTIVE:
      return {
        ...state,
        SocketAuthorityInactive: action.response,
        ResponseMessage: action.message,
      };

    case actions.AUTHORITY_ACTIVE:
      return {
        ...state,
        SocketAuthorityInactive: action.response,
        ResponseMessage: action.message,
      };
    case actions.AUTHORITY_DELETED:
      return {
        ...state,
        SocketAuthorityDeleted: action.response,
        ResponseMessage: action.message,
      };
    case actions.AUTHORITY_CREATED:
      return {
        ...state,
        SocketAuthorityCreated: action.response,
        ResponseMessage: action.message,
      };

    // AUTHORITY_UPDATED
    case actions.AUTHORITY_UPDATED:
      return {
        ...state,
        SocketAuthorityUpdated: action.response,
        ResponseMessage: action.message,
      };

    // Settings updated
    case actions.ORGANIZATION_SETTINGS_UPDATED:
      return {
        ...state,
        MqttOrganizationSettingUpdated: action.response,
        ResponseMessage: action.message,
      };

    case actions.GET_CLEAREMESSAGE_AUTHORITY:
      return {
        ...state,
        ResponseMessage: "",
        severity: null,
        errorSeverity: null,
      };

    case actions.CLEAR_COMPLIANCEDETAILS_DATA:
      return {
        ...state,
        GetComplianceChecklistsWithTasksByComplianceId: null,
        GetComplianceChecklistsByComplianceId: null,
        ViewComplianceByMeDetails: null,
      };
    case actions.CLEAR_COMPLIANCEDETAILS_TAB:
      return {
        ...state,
        ViewComplianceByMeDetails: null,
      };
    case actions.LIST_OF_COMPLIANCE_BY_CREATOR_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.LIST_OF_COMPLIANCE_BY_CREATOR_SUCCESS:
      return {
        ...state,
        Loading: false,
        listOfComplianceByCreator: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.LIST_OF_COMPLIANCE_BY_CREATOR_FAIL:
      return {
        ...state,
        Loading: false,
        listOfComplianceByCreator: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    case actions.VIEW_COMPLIANCE_BY_ME_DETAILS_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.VIEW_COMPLIANCE_BY_ME_DETAILS_SUCCESS:
      return {
        ...state,
        Loading: false,
        ViewComplianceByMeDetails: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.VIEW_COMPLIANCE_BY_ME_DETAILS_FAIL:
      return {
        ...state,
        Loading: false,
        ViewComplianceByMeDetails: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    case actions.SEARCH_COMPLIANCE_FOR_ME_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.SEARCH_COMPLIANCE_FOR_ME_SUCCESS:
      return {
        ...state,
        Loading: false,
        SearchComplianceForMe: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.SEARCH_COMPLIANCE_FOR_ME_FAIL:
      return {
        ...state,
        Loading: false,
        SearchComplianceForMe: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    case actions.VIEW_COMPLIANCE_FOR_ME_BY_ID_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.VIEW_COMPLIANCE_FOR_ME_BY_ID_SUCCESS:
      return {
        ...state,
        Loading: false,
        ViewComplianceForMeById: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.VIEW_COMPLIANCE_FOR_ME_BY_ID_FAIL:
      return {
        ...state,
        Loading: false,
        ViewComplianceForMeById: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    case actions.GET_COMPLIACE_STATUS_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.GET_COMPLIACE_STATUS_SUCCESS:
      return {
        ...state,
        Loading: false,
        GetComplianceAndTaskStatuses: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.GET_COMPLIACE_STATUS_FAIL:
      return {
        ...state,
        Loading: false,
        GetComplianceAndTaskStatuses: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    // Get Quarterly Submitted Compliance Dashboard

    case actions.GET_QUARTERLY_SUBMITTED_COMPLIANCES_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.GET_QUARTERLY_SUBMITTED_COMPLIANCES_SUCCESS:
      return {
        ...state,
        Loading: false,
        GetQuarterlySubmittedDashboard: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.GET_QUARTERLY_SUBMITTED_COMPLIANCES_FAIL:
      return {
        ...state,
        Loading: false,
        GetQuarterlySubmittedDashboard: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    //GET Compliance Dashboard Upcoming Deadline API

    case actions.GET_UPCOMING_COMPLIANCES_DEADLINE_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.GET_UPCOMING_COMPLIANCES_DEADLINE_SUCCESS:
      return {
        ...state,
        Loading: false,
        GetUpcomingDealineComplianceDashboard: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.GET_UPCOMING_COMPLIANCES_DEADLINE_FAIL:
      return {
        ...state,
        Loading: false,
        GetUpcomingDealineComplianceDashboard: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    //GET Compliance By Dashboard API

    case actions.GET_COMPLIANCE_BY_DASHBOARD_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.GET_COMPLIANCE_BY_DASHBOARD_SUCCESS:
      return {
        ...state,
        Loading: false,
        GetComplianceByDashboardData: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.GET_COMPLIANCE_BY_DASHBOARD_FAIL:
      return {
        ...state,
        Loading: false,
        GetComplianceByDashboardData: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    //GET Compliance Tasks Dashboard API
    case actions.GET_COMPLIANCE_TASKS_DASHBOARD_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.GET_COMPLIANCE_TASKS_DASHBOARD_SUCCESS:
      return {
        ...state,
        Loading: false,
        GetComplianceTasksDashboardData: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.GET_COMPLIANCE_TASKS_DASHBOARD_FAIL:
      return {
        ...state,
        Loading: false,
        GetComplianceTasksDashboardData: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    //GET Compliance Reopen Dashboard API
    case actions.GET_COMPLIANCE_REOPEN_DASHBOARD_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.GET_COMPLIANCE_REOPEN_DASHBOARD_SUCCESS:
      return {
        ...state,
        Loading: false,
        GetComplianceReopenDashboardData: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.GET_COMPLIANCE_REOPEN_DASHBOARD_FAIL:
      return {
        ...state,
        Loading: false,
        GetComplianceReopenDashboardData: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    //GET Compliance Quarterly Tasks Dashboard API
    case actions.GET_COMPLIANCE_QUARTERLY_TASK_DASHBOARD_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.GET_COMPLIANCE_QUARTERLY_TASK_DASHBOARD_SUCCESS:
      return {
        ...state,
        Loading: false,
        GetComlianceQuarterlyTasksDashboardData: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.GET_COMPLIANCE_QUARTERLY_TASK_DASHBOARD_FAIL:
      return {
        ...state,
        Loading: false,
        GetComlianceQuarterlyTasksDashboardData: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    //Reducer
    // EditCompliance
    case actions.EDIT_COMPLIANCE_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.EDIT_COMPLIANCE_SUCCESS:
      return {
        ...state,
        Loading: false,
        EditCompliance: action.response,
        ResponseMessage: action.message,
        severity: "success",
        ComplianceDataRoomMapFolderId: 0,
        addReopenComplianceDetails: null,
        errorSeverity: "success",
      };

    case actions.EDIT_COMPLIANCE_FAIL:
      return {
        ...state,
        Loading: false,
        EditCompliance: null,
        ResponseMessage: action.message,
        severity: "error",
        ComplianceDataRoomMapFolderId: 0,
        addReopenComplianceDetails: null,
        errorSeverity: "error",
      };

    //API For Report Compliance Listing
    case actions.COMPLIANCE_REPORT_LISTING_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.COMPLIANCE_REPORT_LISTING_SUCCESS:
      return {
        ...state,
        Loading: false,
        GetReportListingData: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.COMPLIANCE_REPORT_LISTING_FAIL:
      return {
        ...state,
        Loading: false,
        GetReportListingData: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    // Reopen Compliance Step 1
    // AddReopenCompliance
    case actions.ADD_REOPEN_COMPLIANCE_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.ADD_REOPEN_COMPLIANCE_SUCCESS:
      return {
        ...state,
        Loading: false,
        AddReopenCompliance: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.ADD_REOPEN_COMPLIANCE_FAIL:
      return {
        ...state,
        Loading: false,
        AddReopenCompliance: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    // Reopen Complaince Step 2
    // CreateComplianceDataRoomMap
    case actions.CREATE_COMPLIANCE_DATA_ROOM_MAP_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.CREATE_COMPLIANCE_DATA_ROOM_MAP_SUCCESS:
      return {
        ...state,
        Loading: false,
        CreateComplianceDataRoomMap: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.CREATE_COMPLIANCE_DATA_ROOM_MAP_FAIL:
      return {
        ...state,
        Loading: false,
        CreateComplianceDataRoomMap: null,
        ResponseMessage: action.message,
        ComplianceDataRoomMapFolderId: 0,

        severity: "error",
        errorSeverity: "error",
      };

    // Reopen Complaince Step 3
    // UploadDocuments already made

    // Reopen Complaince Step 4
    // SaveComplianceFiles
    case actions.SAVE_COMPLIANCE_FILES_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.SAVE_COMPLIANCE_FILES_SUCCESS:
      return {
        ...state,
        Loading: false,
        SaveComplianceFiles: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.SAVE_COMPLIANCE_FILES_FAIL:
      return {
        ...state,
        Loading: false,
        SaveComplianceFiles: null,
        ResponseMessage: action.message,
        ComplianceDataRoomMapFolderId: 0,

        severity: "error",
        errorSeverity: "error",
      };

    // Reopen Complaince Step 5 (After this Edit api will be hit in edit flow)
    // SaveComplianceDocumentsAndMapping
    case actions.SAVE_COMPLIANCE_DOCUMENTS_AND_MAPPING_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.SAVE_COMPLIANCE_DOCUMENTS_AND_MAPPING_SUCCESS:
      return {
        ...state,
        Loading: false,
        SaveComplianceDocumentsAndMapping: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.SAVE_COMPLIANCE_DOCUMENTS_AND_MAPPING_FAIL:
      return {
        ...state,
        Loading: false,
        SaveComplianceDocumentsAndMapping: null,
        ComplianceDataRoomMapFolderId: 0,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    //----------Reopen Flow ended-----------------
    // DeleteCheckList
    case actions.DELETE_CHECKLIST_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.DELETE_CHECKLIST_SUCCESS:
      return {
        ...state,
        Loading: false,
        DeleteCheckList: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.DELETE_CHECKLIST_FAIL:
      return {
        ...state,
        Loading: false,
        DeleteCheckList: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    // ChangeTaskStatus
    case actions.CHANGE_TASK_STATUS_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.CHANGE_TASK_STATUS_SUCCESS:
      return {
        ...state,
        Loading: false,
        ChangeTaskStatus: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.CHANGE_TASK_STATUS_FAIL:
      return {
        ...state,
        Loading: false,
        ChangeTaskStatus: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    case actions.CREATE_COMPLAINCE_DATAROOM_MAP: {
      return {
        ComplianceDataRoomMapFolderId: action.response,
        addReopenComplianceDetails: action.response2,
      };
    }

    //API For Get End Of Compliance Report
    case actions.Get_END_OF_COMPLIANCE_REPORT_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.Get_END_OF_COMPLIANCE_REPORT_SUCCESS:
      return {
        ...state,
        Loading: false,
        GetEndOfComplianceReport: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.Get_END_OF_COMPLIANCE_REPORT_FAIL:
      return {
        ...state,
        Loading: false,
        GetEndOfComplianceReport: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    //API For Get Quarter Report
    case actions.Get_QUARTER_REPORT_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.Get_QUARTER_REPORT_SUCCESS:
      return {
        ...state,
        Loading: false,
        GetQuarterReport: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.Get_QUARTER_REPORT_FAIL:
      return {
        ...state,
        Loading: false,
        GetQuarterReport: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    //API For Get Compliance Standing Report
    case actions.Get_COMPLIANCE_STANDING_REPORT_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.Get_COMPLIANCE_STANDING_REPORT_SUCCESS:
      return {
        ...state,
        Loading: false,
        GetComplianceStandingReport: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.Get_COMPLIANCE_STANDING_REPORT_FAIL:
      return {
        ...state,
        Loading: false,
        GetComplianceStandingReport: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    //API For Get Accumulative Report
    case actions.Get_ACCUMULATIVE_REPORT_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.Get_ACCUMULATIVE_REPORT_SUCCESS:
      return {
        ...state,
        Loading: false,
        GetAccumulativeReport: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.Get_ACCUMULATIVE_REPORT_FAIL:
      return {
        ...state,
        Loading: false,
        GetAccumulativeReport: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    case actions.COMPLIANCE_CREATED_MQTT: {
      return {
        ...state,
        complianceCreatedMqttData: action.payload,
      };
    }

    // For Compliance Checklist Added Mqtt
    case actions.COMPLIANCE_CHECKLIST_ADDED_MQTT: {
      return {
        ...state,
        complianceCheckListMqttData: action.payload,
      };
    }

    // For Compliance Checklist UPDATED Mqtt
    case actions.COMPLIANCE_CHECKLIST_UPDATED_MQTT: {
      return {
        ...state,
        complianceCheckListUpdatedMqttData: action.payload,
      };
    }

    // For Compliance Checklist DELETED Mqtt
    case actions.COMPLIANCE_CHECKLIST_DELETED_MQTT: {
      return {
        ...state,
        complianceCheckListDeletedMqttData: action.payload,
      };
    }

    // For COMPLIANCE UPDATED MQTT
    case actions.COMPLIANCE_UPDATED_MQTT: {
      return {
        ...state,
        complianceUpdateMqttData: action.payload,
      };
    }

    // For COMPLIANCE REOPENED MQTT
    case actions.COMPLIANCE_REOPEN_MQTT: {
      return {
        ...state,
        complianceReopenMqttData: action.payload,
      };
    }

    // For TASK MAPPED WITH CHECKLIST MQTT
    case actions.TASK_MAPPED_WITH_CHECKLIST_MQTT: {
      return {
        ...state,
        taskMappedCheckListData: action.payload,
      };
    }

    // For Compliance UPCOMING DEADLINE DASHBOARD MANAGER MQTT
    case actions.UPCOMING_DEADLINE_DASHBOARD_MANAGER_MQTT:
      return {
        ...state,
        GetUpcomingDealineComplianceDashboard: action.payload,
      };

    // For Compliance UPCOMING COMPLIANCE DEADLINE USER MQTT
    case actions.UPCOMING_COMPLIANCE_DEADLINE_USER_MQTT:
      return {
        ...state,
        GetUpcomingDealineComplianceDashboard: action.payload,
      };

    // For Compliance UPCOMING COMPLIANCE DEADLINE USER MQTT
    case actions.QUARTERLY_TASK_DASHBOARD_FOR_USER_MQTT:
      return {
        ...state,
        GetComlianceQuarterlyTasksDashboardData: action.payload,
      };

    // For Compliance UPCOMING COMPLIANCE DEADLINE MANAGER MQTT
    case actions.QUARTERLY_TASK_DASHBOARD_FOR_MANAGER_MQTT:
      return {
        ...state,
        GetComlianceQuarterlyTasksDashboardData: action.payload,
      };

    // For Compliance Tasks Dashboard Mqtt User
    case actions.TASK_DASHBOARD_FOR_USER_MQTT:
      return {
        ...state,
        GetComplianceTasksDashboardData: action.payload,
      };

    // For Compliance Tasks Dashboard Mqtt Manager
    case actions.TASK_DASHBOARD_FOR_MANAGER_MQTT:
      return {
        ...state,
        GetComplianceTasksDashboardData: action.payload,
      };

    //For Compliance By Dashboard Mqtt User
    case actions.COMPLIANCE_BY_DASHBOARD_USER_MQTT:
      return {
        ...state,
        GetComplianceByDashboardData: action.payload,
      };

    //For Compliance By Dashboard Mqtt Manager
    case actions.COMPLIANCE_BY_DASHBOARD_MANAGER_MQTT:
      return {
        ...state,
        GetComplianceByDashboardData: action.payload,
      };

    // For Quarterly Submitted Dashboard Mqtt For User
    case actions.QUARTERLY_SUBMITTED_DASHBOARD_USER_MQTT:
      return {
        ...state,
        GetQuarterlySubmittedDashboard: action.payload,
      };

    // For Quarterly Submitted Dashboard Mqtt For Manager
    case actions.QUARTERLY_SUBMITTED_DASHBOARD_MANAGER_MQTT:
      return {
        ...state,
        GetQuarterlySubmittedDashboard: action.payload,
      };

    // For Reopen Compliance Dashboard Mqtt For User
    case actions.REOPEN_COMPLIANCE_DASHBOARD_USER_MQTT:
      return {
        ...state,
        GetComplianceReopenDashboardData: action.payload,
      };

    // For Reopen Compliance Dashboard Mqtt For MANAGER
    case actions.REOPEN_COMPLIANCE_DASHBOARD_MANAGER_MQTT:
      return {
        ...state,
        GetComplianceReopenDashboardData: action.payload,
      };

    //GET Compliance By Authorities Api
    case actions.GET_ALL_COMPLIANCE_AUTHORITIES_INIT:
      return {
        ...state,
        Loading: true,
        severity: null,
      };

    case actions.GET_ALL_COMPLIANCE_AUTHORITIES_SUCCESS:
      return {
        ...state,
        Loading: false,
        ComplianceListData: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };

    case actions.GET_ALL_COMPLIANCE_AUTHORITIES_FAIL:
      return {
        ...state,
        Loading: false,
        ComplianceListData: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    case actions.CHANGE_CHECKLIST_STATUS_INIT:
      return {
        ...state,
        Loading: true,
      };

    case actions.CHANGE_CHECKLIST_STATUS_SUCCESS:
      return {
        ...state,
        Loading: false,
        changeCheckListStatus: action.response,
        ResponseMessage: action.message,
        severity: "success",
        errorSeverity: "success",
      };
    case actions.CHANGE_CHECKLIST_STATUS_FAIL:
      return {
        ...state,
        Loading: false,
        changeCheckListStatus: null,
        ResponseMessage: action.message,
        severity: "error",
        errorSeverity: "error",
      };

    // For TASK STATUS CHANGED FOR USER
    case actions.TASK_STATUS_CHANGED_FOR_USER_MQTT: {
      return {
        ...state,
        taskStatusChangeUserMqtt: action.payload,
      };
    }

    // For CHECKLIST STATUS UPDATED MQTT
    case actions.CHECKLIST_STATUS_UPDATED_MQTT: {
      return {
        ...state,
        checklistStatusUpdatedMqttData: action.payload,
      };
    }

    // ================= DEFAULT =================
    default:
      return state;
  }
};

export default ComplainceSettingReducerReducer;
