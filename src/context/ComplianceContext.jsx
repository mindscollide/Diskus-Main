import { createContext, useContext, useEffect, useState } from "react";
import { clearComplianceDetailsData } from "../store/actions/ComplainSettingActions";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  getAllowedStatuses,
  parseYYYYMMDDToEndOfDay,
} from "../container/ComplianceUser/CommonComponents/commonFunctions";

/**
 * @context ComplianceContext
 * @description Provides comprehensive state management for the Compliance module,
 * covering compliance item creation/editing, checklist management, search/filter
 * payloads, paginated list data (by-me and for-me), reporting, real-time MQTT
 * update handling via Redux selectors, and status/modal UI state.
 *
 * @provides {boolean}  createEditCompliance            - Whether the create/edit compliance form is open
 * @provides {Object}   complianceInfo                  - Basic info (id, name) of the compliance being edited
 * @provides {Object}   checkListData                   - Active checklist item data (id, title, description, due date)
 * @provides {number}   complianceAddEditViewState      - Current step/view index within the add/edit flow (0 = create, 1 = edit, 2 = view)
 * @provides {boolean}  closeConfirmationModal          - Whether the discard-changes confirmation modal is open
 * @provides {number}   mainComplianceTabs              - Active tab index on the main compliance page
 * @provides {number}   checkListTabs                   - Active tab index within the checklist panel
 * @provides {Object}   complianceDetailsState          - Full form state of the compliance being created/edited
 * @provides {Object}   complianceDetailsViewState      - Read-only snapshot of compliance details for the view panel
 * @provides {Object}   searchCompliancePayload         - Search/filter payload for the "by me" compliance list
 * @provides {Array}    complianceByMeList              - Paginated list of compliances created by the current user
 * @provides {number}   complianceByMeTotal             - Total record count for the "by me" list
 * @provides {Array}    complianceForMeList             - Paginated list of compliances assigned to the current user
 * @provides {number}   complianceForMeTotal            - Total record count for the "for me" list
 * @provides {boolean}  isViewDetailsOpen               - Whether the compliance details side-panel is open
 * @provides {string}   complianceViewMode              - Current view mode ("byMe" | "forMe")
 * @provides {Array}    allComplianceStatusForFilter    - Available status options for the compliance filter
 * @provides {Object}   searchComplianceReportPayload   - Search payload for compliance reports
 * @provides {Array}    complianceReportList            - Paginated compliance report records
 * @provides {number}   complianceReportTotal           - Total record count for compliance reports
 * @provides {number}   checklistCount                  - Number of checklist items on the active compliance
 * @provides {number}   taskCount                       - Number of tasks on the active compliance
 *
 * Usage:
 *   import { useComplianceContext } from '../context/ComplianceContext';
 *   const { createEditCompliance, setCreateEditComplaince } = useComplianceContext();
 */

const ComplianceContext = createContext();

export const ComlianceProvider = ({ children }) => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const viewComplianceByMeDetails = useSelector(
    (state) => state.ComplainceSettingReducerReducer.ViewComplianceByMeDetails,
  );

  const changeCheckListStatus = useSelector(
    (state) => state.ComplainceSettingReducerReducer.changeCheckListStatus,
  );

  const complianceCreatedMqttData = useSelector(
    (state) => state.ComplainceSettingReducerReducer.complianceCreatedMqttData,
  );

  const complianceCheckListMqttData = useSelector(
    (state) =>
      state.ComplainceSettingReducerReducer.complianceCheckListMqttData,
  );

  const complianceCheckListUpdatedMqttData = useSelector(
    (state) =>
      state.ComplainceSettingReducerReducer.complianceCheckListUpdatedMqttData,
  );

  const complianceCheckListDeletedMqttData = useSelector(
    (state) =>
      state.ComplainceSettingReducerReducer.complianceCheckListDeletedMqttData,
  );

  const complianceUpdateMqttData = useSelector(
    (state) => state.ComplainceSettingReducerReducer.complianceUpdateMqttData,
  );

  const complianceReopenMqttData = useSelector(
    (state) => state.ComplainceSettingReducerReducer.complianceReopenMqttData,
  );

  const GetUpcomingDealineComplianceDashboard = useSelector(
    (state) =>
      state.ComplainceSettingReducerReducer
        .GetUpcomingDealineComplianceDashboard,
  );

  const checklistStatusUpdatedMqttData = useSelector(
    (state) =>
      state.ComplainceSettingReducerReducer.checklistStatusUpdatedMqttData,
  );

  const taskStatusChangedMqttData = useSelector(
    (state) => state.ComplainceSettingReducerReducer.taskStatusChangeUserMqtt,
  );

  const [createEditCompliance, setCreateEditComplaince] = useState(false);
  const [complianceInfo, setComplianceInfo] = useState({
    complianceId: 0,
    complianceName: "",
  });
  const [checkListData, setChecklistData] = useState({
    checklistId: 0,
    checklistTitle: "",
    checklistDescription: "",
    checklistDueDate: "",
  });
  const [complianceAddEditViewState, setComplianceAddEditViewState] =
    useState(0);

  const [closeConfirmationModal, setCloseConfirmationModal] = useState(false);
  const [mainComplianceTabs, setMainComplianceTabs] = useState(1);

  const [checkListTabs, setChecklistTabs] = useState(1);
  const [expandChecklistOnTasksPage, setExpandChecklistOnTasksPage] =
    useState(null);

  // Set by the comptask_action email deep-link handler (MainCompliance) with
  // the taskID to auto-open once ViewComplianceTasks mounts and the correct
  // Compliance/tab is showing. Consumed and reset by ViewComplianceTasks.
  const [deepLinkTaskId, setDeepLinkTaskId] = useState(null);

  const [viewComplianceTasksContextData, setViewComplianceTasksContextData] =
    useState(null);

  const [complianceDetailsState, setComplianceDetailsState] = useState({
    complianceTitle: "",
    complianceId: 0,
    description: "",
    authority: {
      value: 0,
      label: "",
    },
    criticality: {
      value: 0,
      label: "",
    },
    dueDate: null,
    complianceDueDateForChecklist: "",
    tags: [],
    status: {
      value: 0,
      label: "",
    },

    progressPercent: 0,
    createdBy: "",
    totalComplianceTasks: 0,
    showProgressBar: false,
    complianceStatusChangeHistory: [],
  });

  const [complianceDetailsViewState, setComplianceDetailsViewState] = useState({
    complianceTitle: "",
    complianceId: 0,
    description: "",
    authority: {
      value: 0,
      label: "",
    },
    criticality: {
      value: 0,
      label: "",
    },
    dueDate: null,
    complianceDueDateForChecklist: "",
    tags: [],
    status: {
      value: 0,
      label: "",
    },

    progressPercent: 0,
    createdBy: "",
    totalComplianceTasks: 0,
    showProgressBar: false,
    complianceStatusChangeHistory: [],
  });

  const [checkAnyTaskInProgress, setCheckAnyTaskInProgress] = useState(false);

  const [checklistCount, setChecklistCount] = useState(0);
  const [taskCount, setTaskCount] = useState(0);

  //For Compliance Report Title State
  const [searchComplianceReportPayload, setSearchComplianceReportPayload] =
    useState({
      reportTitle: "",
      reportTitleOutside: "",
      reportType: "",
      dueDateFrom: "",
      dueDateTo: "",
      sRow: 0,
      length: 10,
    });

  //For Compliance Report Title State
  const [complianceReportList, setComplianceReportList] = useState([]);
  const [complianceReportTotal, setComplianceReportTotal] = useState(0);

  const [isReopenConfirmed, setIsReopenConfirmed] = useState(false);

  // Search Context for compliance By me

  const [searchCompliancePayload, setSearchCompliancePayload] = useState({
    complianceTitle: "",
    complianceTitleOutside: "",
    dueDateFrom: "",
    dueDateTo: "",
    authorityShortCode: "",
    tagsCSV: "",
    criticalityIds: [],
    statusIds: [],
    pageNumber: 0,
    length: 10,
  });

  const [complianceByMeList, setComplianceByMeList] = useState([]);
  const [complianceByMeTotal, setComplianceByMeTotal] = useState(0);

  const [complianceForMeList, setComplianceForMeList] = useState([]);
  const [complianceForMeTotal, setComplianceForMeTotal] = useState(0);

  const [isViewDetailsOpen, setIsViewDetailsOpen] = useState(false);
  const [complianceViewMode, setComplianceViewMode] = useState("byMe");
  const [allComplianceStatusForFilter, setAllComplianceStatusForFilter] =
    useState([]);
  const [allTasksStatusForFilter, setAllTasksStatusForFilter] = useState([]);

  // Modals For Status
  const [submitForApprovalModal, setSubmitForApprovalModal] = useState(false);
  const [complianceOnHoldModal, setComplianceOnHoldModal] = useState(false);
  const [
    complianceStatusChangeReasonModal,
    setComplianceStatusChangeReasonModal,
  ] = useState(false);
  const [complianceCancelModal, setComplianceCancelModal] = useState(false);
  const [complianceCanceleasonModal, setComplianceCancelReasonModal] =
    useState(false);

  const [comlianceCompleteExceptionModal, setComlianceCompleteExceptionModal] =
    useState(false);

  const [comlianceStatusReopenedModal, setComlianceStatusReopenedModal] =
    useState(false);

  // Modals states
  const [complianceOnHoldSelectOption, setComplianceOnHoldSelectOption] =
    useState(0);
  const [complianceOnHoldReasonState, setComplianceOnHoldReasonState] =
    useState("");

  const [complianceCancelSelectOption, setComplianceCancelSelectOption] =
    useState(0);
  const [complianceCancelReasonState, setComplianceCancelReasonState] =
    useState("");

  const [tempSelectComplianceStatus, setTempSelectedComplianceStatus] =
    useState(null);

  const [complianceReopenDetailsState, setComplianceReopenDetailsState] =
    useState({
      reason: "",
      dueDate: "",
      attachments: [],
    });

  const [upcomingDeadlineDashboard, setUpcomingDeadlineDashboard] =
    useState(null);

  // Delete Checklist Confirmation Modal
  const [
    deleteChecklistConfirmationModalState,
    setDeleteChecklistConfirmationModalState,
  ] = useState(false);

  const [deleteChecklistId, setDeleteChecklistId] = useState(0);

  const [complianceCompleteModalType, setComplianceCompleteModalType] =
    useState(null);

  const [isEditComplianceTrue, setIsEditComplianceTrue] = useState(false);
  const [isComplianceCreatOrEdit, setIsComplianceCreateOrEdit] = useState(0);

  const [statusChangeType, setStatusChangeType] = useState("");
  const [selectedChecklistId, setSelectedChecklistId] = useState(null);
  const [selectedChecklistDueDate, setSelectedChecklistDueDate] = useState("");

  /** Controlled filter values for the Status column (array of statusTitle strings). */
  const [statusFilter, setStatusFilter] = useState([]);

  /** Controlled filter values for the Criticality column (1=High, 2=Med, 3=Low). */
  const [criticalityFilter, setCriticalityFilter] = useState([1, 2, 3]);
  const [criticalityFilterForMe, setCriticalityFilterForMe] = useState([
    1, 2, 3,
  ]);

  /** Controlled filter values for the Report Type column (("End-of-Compliance-Reports") === value: 1, ("Quarterly-reports") === value: 2, ("Accumulative-reports") === value: 3 ). */
  const [reportTypeFilter, setReportTypeFilter] = useState([1, 2, 3]);

  const resetModalStates = () => {
    setSubmitForApprovalModal(false);
    setComplianceOnHoldModal(false);
    setComplianceStatusChangeReasonModal(false);
    setComplianceOnHoldSelectOption(0);
    setComplianceOnHoldReasonState("");
    setTempSelectedComplianceStatus(null);
    setComplianceCancelModal(false);
    setComplianceCancelReasonModal(false);
    setComplianceCancelSelectOption(0);
    setComplianceCancelReasonState(0);
    setComlianceCompleteExceptionModal(false);
    setComlianceStatusReopenedModal(false);
    // setComplianceReopenDetailsState({
    //   reason: "",
    //   dueDate: "",
    //   attachments: [],
    // });
    setDeleteChecklistConfirmationModalState(false);
    setDeleteChecklistId(0);
  };

  const emptyComplianceState = () => {
    dispatch(clearComplianceDetailsData());
    setComplianceInfo({
      complianceId: 0,
      complianceName: "",
    });
    setChecklistData({
      checklistTitle: "",
      checklistDescription: "",
      checklistDueDate: "",
    });
    // setMainComplianceTabs(1);
    setComplianceAddEditViewState(0);
    setChecklistTabs(1);
    setComplianceDetailsState({
      complianceTitle: "",
      complianceId: 0,
      description: "",
      authority: {
        value: 0,
        label: "",
      },
      criticality: {
        value: 0,
        label: "",
      },
      dueDate: "",
      complianceDueDateForChecklist: "",
      tags: [],
      progressPercent: 0,
      createdBy: "",
      totalComplianceTasks: 0,
      showProgressBar: false,
      complianceStatusChangeHistory: [],
      status: {
        value: 0,
        label: "",
      },
    });
    setChecklistCount(0);
    setTaskCount(0);
    setViewComplianceDetailsTab(1);
    setShowViewCompliance(false);
    setAllowedComplianceStatusOptions([]);
    setAllCheckListByComplianceId([]);
    setExpandChecklistOnTasksPage(null);
    setSearchCompliancePayload({
      complianceTitle: "",
      complianceTitleOutside: "",
      dueDateFrom: "",
      dueDateTo: "",
      authorityShortCode: "",
      tagsCSV: "",
      criticalityIds: [],
      statusIds: [],
      pageNumber: 0,
      length: 10,
    });
    setSearchComplianceReportPayload({
      reportTitle: "",
      reportTitleOutside: "",
      reportType: "",
      dueDateFrom: "",
      dueDateTo: "",
      sRow: 0,
      length: 10,
    });
    setComplianceReportList([]);
    setComplianceReportTotal(0);
    setComplianceByMeList([]);
    setComplianceByMeTotal(0);
    setComplianceForMeList([]);
    setIsViewDetailsOpen(false);
    setsearchbox(false);
    setComplianceForMeTotal(0);
    setSubmitForApprovalModal(false);
    setComplianceOnHoldModal(false);
    setComplianceStatusChangeReasonModal(false);
    setComplianceOnHoldReasonState("");
    setComplianceOnHoldSelectOption(0);
    setTempSelectedComplianceStatus(null);
    setDeleteChecklistId(0);
  };
  const criticalityOptions = [
    {
      label: t("High"),
      value: 1,
      labelString: "High",
    },
    {
      label: t("Medium"),
      value: 2,
      labelString: "Medium",
    },
    {
      label: t("Low"),
      value: 3,
      labelString: "Low",
    },
  ];
  const [checkAnyChecklistOnPendingState, setCheckAnyChecklistOnPendingState] =
    useState(false);
  const [checkAnyTaskOnPendingState, setCheckAnyTaskOnPendingState] =
    useState(false);
  // view compliance
  const [showViewCompliance, setShowViewCompliance] = useState(false);
  const [viewComplianceDetailsTab, setViewComplianceDetailsTab] = useState(1);
  const [allowedComplianceStatusOptions, setAllowedComplianceStatusOptions] =
    useState([]);
  const [allCheckListByComplianceId, setAllCheckListByComplianceId] = useState(
    [],
  );

  const [searchbox, setsearchbox] = useState(false);

  // View Type for Compliance Dashboard Manager View Type is 1 which is by default User View is 2
  const [viewTypeDashboard, setViewTypeDashboard] = useState(1);

  // 1 = Progress (default) Compliance Dropdown Filter
  const [complianceDashboardFilter, setComplianceDashboardFilter] = useState(1);

  // 1 Overdue (default filter) Compliance task dropdown Filter
  const [complianceTaskDashboardFilter, setComplianceTaskDashboardFilter] =
    useState(1);

  // 1 Duedate (default filter) Reopend Compliance dropdown Filter
  const [
    reopendComplianceDashboardFilter,
    setReopendComplianceDashboardFilter,
  ] = useState(1);

  // Compliance Standing Report Open
  const [complianceStatndingReport, setComplianceStandingReport] =
    useState(false);

  // End Of Compliance Report Open
  const [endOfComplianceReport, setEndOfComplianceReport] = useState(false);

  // End Of Quarter Report Open
  const [endOfQuarterReport, setEndOfQuarterReport] = useState(false);

  // Accumulative Report Open
  const [accumulativeReport, setAccumulativeReport] = useState(false);

  // To Download automatically Report State
  const [autoPdfDownload, setAutoPdfDownload] = useState(false);

  //For Reopen dashboard Card Data in COmpliance
  const [reopenDashboardList, setReopenDashboardList] = useState([]);

  const [newChecklistIds, setNewChecklistIds] = useState([]);

  const [
    viewAllReopenDashboardButtonFlag,
    setViewAllReopenDashboardButtonFlag,
  ] = useState(false);

  // True when user clicks the Upcoming Compliance Deadline dashboard card.
  // ComplainceByMe reads this on mount to pre-select active statuses, then resets it.
  const [upcomingDeadlineFilterFlag, setUpcomingDeadlineFilterFlag] =
    useState(false);

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState(null);

  //Reset Compliance Dashboard Filter  State
  const resetComplianceDashboardFilter = () => {
    setComplianceDashboardFilter(1);
  };

  //Reset Compliance Dashboard Filter  State
  const resetComplianceTaskDashboardFilter = () => {
    setComplianceTaskDashboardFilter(1);
  };

  //Reset Reopend-Compliance Dashboard Filter State
  const resetReopenComplianceDashboardFilter = () => {
    setReopendComplianceDashboardFilter(1);
  };

  //When checklist update to Inprogress From pending then it works in viewDetail of compliance
  // useEffect(() => {
  //   if (!changeCheckListStatus) return;
  //   const { responseMessage } = changeCheckListStatus;
  //   if (
  //     responseMessage ===
  //     "Compliance_ComplianceServiceManager_ChangeChecklistStatus_01"
  //   ) {
  //     // Checklist status changed successfully
  //     setCheckAnyChecklistOnPendingState(false);
  //   }
  // }, [changeCheckListStatus]);

  useEffect(() => {
    if (
      viewComplianceByMeDetails !== null &&
      complianceAddEditViewState === 3
    ) {
      try {
        const {
          allowedComplianceStatuses,
          authority,
          checklistTasks,
          checklists,
          completedTasks,
          complianceId,
          complianceStatus,
          complianceTitle,
          createdBy,
          criticalityLevel,
          description,
          dueDate,
          isExecuted,
          progressPercent,
          showProgressBar,
          tags,
          totalTasks,
        } = viewComplianceByMeDetails;

        setComplianceInfo({
          complianceId: complianceId,
          complianceName: complianceTitle,
        });

        const selectedCriticality = criticalityOptions.find(
          (item) => item.labelString === criticalityLevel,
        );

        setComplianceDetailsViewState((prev) => ({
          ...prev,
          complianceTitle: complianceTitle,
          complianceId: complianceId,
          description: description,
          authority: {
            ...authority,
            value: authority.authorityId,
            label: `${authority.authorityName} (${authority.authorityShortCode})`,
          },
          criticality: selectedCriticality,
          dueDate: `${dueDate}235958`,
          tags: Array.isArray(tags) && tags.length > 0 ? tags : prev.tags,
          status: {
            value: complianceStatus.statusId,
            label: complianceStatus.statusName,
          },
        }));

        if (allowedComplianceStatuses && allowedComplianceStatuses.length > 0) {
          const allowedStatuses = allowedComplianceStatuses.map((data) => ({
            ...data,
            value: data.statusId,
            label: data.statusName,
          }));
          setAllowedComplianceStatusOptions(allowedStatuses);
        }

        if (complianceId !== 0) {
          let Data = { complianceId: complianceId };
          // dispatch(GetComplianceChecklistsByComplianceIdAPI(navigate, Data, t));
          // dispatch(GetComplianceChecklistsWithTasksByComplianceIdAPI(navigate, Data, t));
        }

        // ✅ Updated: check if any checklist or checklistTask status is Pending/In Progress/On Hold
        if (
          (Array.isArray(checklists) && checklists.length > 0) ||
          (Array.isArray(checklistTasks) && checklistTasks.length > 0)
        ) {
          const hasPendingChecklist =
            (Array.isArray(checklists) &&
              checklists.some((cl) =>
                ["Pending", "In Progress", "On Hold"].includes(
                  cl.status.statusName,
                ),
              )) ||
            (Array.isArray(checklistTasks) &&
              checklistTasks.some((task) =>
                ["Pending", "In Progress", "On Hold"].includes(
                  task.taskStatus.statusName,
                ),
              ));

          setCheckAnyChecklistOnPendingState(hasPendingChecklist);
        } else {
          setCheckAnyChecklistOnPendingState(false);
        }

        // Check if any task status is Pending/In Progress/On Hold (for other modals)
        if (Array.isArray(checklistTasks) && checklistTasks.length > 0) {
          const hasPendingTask = checklistTasks.some((task) =>
            ["Pending", "In Progress", "On Hold"].includes(
              task.taskStatus.statusName,
            ),
          );
          setCheckAnyTaskOnPendingState(hasPendingTask);

          const hasTaskInProgress = checklistTasks.some(
            (task) => task.taskStatus.statusName === "In Progress",
          );
          setCheckAnyTaskInProgress(hasTaskInProgress);
        } else {
          setCheckAnyTaskOnPendingState(false);
          setCheckAnyTaskInProgress(false);
        }
      } catch (error) {
        console.error("src/context/ComplianceContext.js:", error);
      }
    }
  }, [viewComplianceByMeDetails, complianceAddEditViewState]);

  //When COmpliance Created Then "Compliance-created" mqtt come and update this context state
  useEffect(() => {
    if (complianceCreatedMqttData !== null) {
      try {
        const {
          complianceID,
          complianceTitle,
          authorityShortCode,
          requestData,
        } = complianceCreatedMqttData;

        const {
          authorityId,
          criticality,
          description,
          dueDate,
          tags,
          tagsCSV,
        } = requestData;
        let findIsExist = complianceByMeList.find(
          (data, index) => data.complianceId === complianceID,
        );

        if (findIsExist === undefined) {
          let criticalityObj = criticalityOptions.find(
            (data, index) => data.value === criticality,
          );
          // Your logic here
          let complianceObj = {
            complianceId: complianceID,
            complianceTitle: complianceTitle,
            authorityId: authorityId,
            organizationId: localStorage.getItem("organizationID"),
            description: description,
            criticality: criticalityObj !== undefined ? criticality : null,
            complianceStatusId: 1,
            complianceStatusTitle: "Not Started",
            dueDate: dueDate,
            dueTime: "185958",
            createdBy: localStorage.getItem("userID"),
            createdDate: "",
            createdTime: "",
            authorityShortCode: authorityShortCode || "",
          };
          setComplianceByMeList((prev) => [complianceObj, ...prev]);
          setComplianceByMeTotal((prev) => prev + 1);
        }
      } catch (error) {
        console.error("src/context/ComplianceContext.js:", error);
      }
    }
  }, [complianceCreatedMqttData]);

  // WHen CheckList Data Added Mqtt Coming
  useEffect(() => {
    if (!complianceCheckListMqttData) return;

    try {
      // handle both structures safely
      const data = complianceCheckListMqttData;
      const { checklistID, checklistTitle, requestData } = data || {};
      if (!checklistID) return;
      const { description, dueDate } = requestData || {};
      const alreadyExists = allCheckListByComplianceId?.some(
        (item) => item.checklistId === checklistID,
      );

      if (!alreadyExists) {
        const newChecklistObj = {
          checklistId: checklistID,
          checklistTitle,
          description,
          dueDate,
          status: {
            statusId: 1,
            statusName: "In Progress",
          },
          tasksCount: 0,
          completedTasks: 0,
          checklistProgress: 0,
          showViewTasksLink: false,
          noTasksMessage: "No tasks created",
          complianceCheckListAllowed: [
            { statusId: 5, statusName: "Cancelled" },
            { statusId: 4, statusName: "Completed" },
            { statusId: 3, statusName: "On Hold" },
          ],
        };

        setAllCheckListByComplianceId((prev) => [
          newChecklistObj,
          ...(prev || []),
        ]);
      }
    } catch (error) {
      console.error("src/context/ComplianceContext.js:", error);
    }
  }, [complianceCheckListMqttData]);

  // WHen CheckList Data Update Mqtt Coming
  useEffect(() => {
    if (!complianceCheckListUpdatedMqttData) return;

    try {
      const data = complianceCheckListUpdatedMqttData;

      const { checklistID, requestData } = data || {};
      if (!checklistID) return;

      const { description, dueDate, checkListTitle } = requestData || {};

      setAllCheckListByComplianceId((prev) =>
        prev.map((item) =>
          item.checklistId === checklistID
            ? {
                ...item,
                checklistTitle: checkListTitle || item.checklistTitle,
                description: description || item.description,
                dueDate: dueDate || item.dueDate,
              }
            : item,
        ),
      );
    } catch (error) {
      console.error("src/context/ComplianceContext.js:", error);
    }
  }, [complianceCheckListUpdatedMqttData]);

  // WHen CheckList Data Delete Mqtt Coming
  useEffect(() => {
    if (!complianceCheckListDeletedMqttData) return;

    try {
      const data = complianceCheckListDeletedMqttData;

      const { checklistId } = data || {};
      if (!checklistId) return;

      // 🔥 Remove checklist from state
      setAllCheckListByComplianceId((prev) =>
        prev.filter((item) => Number(item.checklistId) !== Number(checklistId)),
      );
    } catch (error) {
      console.error("src/context/ComplianceContext.js:", error);
    }
  }, [complianceCheckListDeletedMqttData]);

  // When CHECKLIST_STATUS_UPDATED Mqtt Coming (another user changed the status)
  useEffect(() => {
    if (!checklistStatusUpdatedMqttData) return;

    try {
      const { checklistID, complianceID, requestData } =
        checklistStatusUpdatedMqttData;
      if (!checklistID) return;

      const newStatusId = Number(requestData?.newStatusID);
      const updatedDueDate = requestData?.updatedDueDate;

      // The payload carries the id only, so resolve the name from the
      // statuses already known for this checklist, then the standard ones.
      const knownNames = {
        1: "In Progress",
        3: "On Hold",
        4: "Completed",
        5: "Cancelled",
      };

      setAllCheckListByComplianceId((prev) => {
        if (!Array.isArray(prev)) return prev;
        return prev.map((item) => {
          if (Number(item.checklistId) !== Number(checklistID)) return item;
          const fromAllowed = item.complianceCheckListAllowed?.find(
            (s) => Number(s.statusId) === newStatusId,
          )?.statusName;
          return {
            ...item,
            status: {
              statusId: newStatusId,
              statusName:
                fromAllowed ||
                knownNames[newStatusId] ||
                item.status?.statusName,
            },
            // the payload's due date is yyyymmddhhmmss; the list keeps yyyymmdd
            dueDate: updatedDueDate
              ? String(updatedDueDate).slice(0, 8)
              : item.dueDate,
          };
        });
      });
    } catch (error) {
      console.error("src/context/ComplianceContext.js:", error);
    }
  }, [checklistStatusUpdatedMqttData]);

  // WHen COMPLIANCE_UPDATED Mqtt Coming
  useEffect(() => {
    if (!complianceUpdateMqttData) return;
    try {
      const data = complianceUpdateMqttData.payload || complianceUpdateMqttData;
      const { complianceID, requestData, authorityName, authorityShortCode } =
        data || {};
      if (!complianceID) return;
      const {
        authorityId,
        criticality,
        description,
        dueDate,
        newStatusId,
        complianceTitle,
      } = requestData || {};

      try {
        const {
          allowedComplianceStatuses,
          authority,
          checklistTasks,
          checklists,
          completedTasks,
          complianceId,
          complianceStatus,
          complianceTitle,
          createdBy,
          criticality,
          description,
          dueDate,
          isExecuted,
          progressPercent,
          showProgressBar,
          tags,
          tagsCSV,
          totalTasks,
          newStatusId,
        } = requestData || {};

        setComplianceInfo({
          complianceId: complianceId,
          complianceName: complianceTitle,
        });

        const selectedCriticality = criticalityOptions.find(
          (item) => item.value === criticality,
        );

        const { currentStatus, allowedStatuses } =
          getAllowedStatuses(newStatusId);

        const formattedTags = Array.isArray(tags)
          ? tags.map((tag) =>
              typeof tag === "string" ? { tagTitle: tag, tagID: tag } : tag,
            )
          : [];

        // Set state directly, no remap
        setComplianceDetailsViewState((prev) => ({
          ...prev,
          complianceTitle,
          complianceId,
          description,
          authority: {
            value: authorityId,
            label: `${authorityName || ""} ${authorityShortCode || ""}` || "",
          },
          criticality: selectedCriticality,
          dueDate: prev.dueDate
            ? prev.dueDate
            : parseYYYYMMDDToEndOfDay(dueDate),
          tags: formattedTags.length > 0 ? formattedTags : prev.tags,
          status: currentStatus, // value & label format expected by UI
        }));

        //  ADD THIS
        setComplianceDetailsState((prev) => ({
          ...prev,
          complianceTitle,
          complianceId,
          description,
          authority: {
            value: authorityId,
            label: `${authorityName || ""} ${authorityShortCode || ""}` || "",
          },
          criticality: selectedCriticality,
          dueDate: prev.dueDate
            ? prev.dueDate
            : parseYYYYMMDDToEndOfDay(dueDate),
          tags: formattedTags.length > 0 ? formattedTags : prev.tags,
          status: currentStatus,
        }));

        //  Set allowed status options directly
        setAllowedComplianceStatusOptions(allowedStatuses);

        // if (allowedStatuses && allowedStatuses.length > 0) {
        //   const allowedStatusesArr = allowedStatuses.map((data, index) => {
        //     return {
        //       ...data,
        //       value: data.statusId,
        //       label: data.statusName,
        //     };
        //   });
        //   setAllowedComplianceStatusOptions(allowedStatusesArr);
        // }
        if (complianceId !== 0) {
          let Data = {
            complianceId: complianceId,
          };
          // dispatch(GetComplianceChecklistsByComplianceIdAPI(navigate, Data, t));
          // dispatch(
          //   GetComplianceChecklistsWithTasksByComplianceIdAPI(
          //     navigate,
          //     Data,
          //     t,
          //   ),
          // );
        }
      } catch (error) {
        console.error("src/context/ComplianceContext.js:", error);
      }

      setComplianceByMeList((prev) =>
        prev.map((item) =>
          item.complianceId === complianceID
            ? {
                ...item,
                complianceTitle: complianceTitle || item.complianceTitle,
                authorityId: authorityId ?? item.authorityId,
                criticality: criticality ?? item.criticality,
                description: description ?? item.description,
                dueDate: dueDate
                  ? dueDate.substring(0, 8) // if coming as YYYYMMDDHHMMSS
                  : item.dueDate,
                complianceStatusId: newStatusId ?? item.complianceStatusId,
                // the listing column shows the title, not the id
                complianceStatusTitle:
                  getAllowedStatuses(newStatusId)?.currentStatus?.label ??
                  item.complianceStatusTitle,
              }
            : item,
        ),
      );

      setComplianceInfo((prev) => {
        return {
          ...prev,
          complianceName: complianceTitle,
        };
      });
    } catch (error) {
      console.error("src/context/ComplianceContext.js:", error);
    }
  }, [complianceUpdateMqttData]);

  // WHEN COMPLIANCE_REOPEN_MQTT comes
  useEffect(() => {
    if (!complianceReopenMqttData) return;

    try {
      const data = complianceReopenMqttData;
      const { complianceId, complianceStatusChangeHistory } = data || {};

      if (!complianceId || !complianceStatusChangeHistory) return;

      setComplianceDetailsState((prev) => {
        if (!prev || prev.complianceId !== complianceId) return prev;

        // Get latest status from newest history item
        const latestHistory = complianceStatusChangeHistory[0];

        return {
          ...prev,
          status: {
            value: latestHistory?.toStatus?.statusId,
            label: latestHistory?.toStatus?.statusName,
          },
          complianceStatusChangeHistory: complianceStatusChangeHistory,
        };
      });
    } catch (error) {
      console.error("src/context/ComplianceContext.js:", error);
    }
  }, [complianceReopenMqttData]);

  // FOr Task Status Update
  useEffect(() => {
    if (!taskStatusChangedMqttData) return;

    try {
      const checklistList = taskStatusChangedMqttData?.checklistList;

      if (!checklistList || checklistList.length === 0) return;

      // "For User" events belong to the For Me screen, "For Manager" events
      // to the By Me screen — ignore the one that doesn't match what's open.
      const eventName = String(taskStatusChangedMqttData?.message || "")
        .toLowerCase();
      if (
        (eventName.endsWith("_for_user") && complianceViewMode !== "forMe") ||
        (eventName.endsWith("_for_manager") && complianceViewMode !== "byMe")
      )
        return;

      //  PRESERVE EXPANDED STATE + UPDATE DATA
      setViewComplianceTasksContextData((prev) => {
        // The payload carries no complianceId; only apply it when it is for
        // the compliance currently shown (same checklists), so a change in
        // another compliance doesn't replace this list.
        if (
          prev?.length > 0 &&
          !checklistList.some((c) =>
            prev.some((p) => p.checklistId === c.checklistId),
          )
        )
          return prev;

        return checklistList.map((newChecklist) => {
          const oldChecklist = prev?.find(
            (c) => c.checklistId === newChecklist.checklistId,
          );

          return {
            ...newChecklist,
            //  preserve expand state
            isExpanded: oldChecklist?.isExpanded || false,
          };
        });
      });
    } catch (error) {
      console.error("src/context/ComplianceContext.js:", error);
    }
  }, [taskStatusChangedMqttData]);

  // Keep the By Me listing in step with the status shown in the View Compliance
  // modal. The modal refetches the details after a status change; nothing
  // copied that status back to the list row (its column reads
  // complianceStatusTitle), and the user who made the change gets no MQTT.
  useEffect(() => {
    const status = complianceDetailsState?.status;
    const id = complianceDetailsState?.complianceId;
    if (!id || !status?.value || !status?.label) return;

    setComplianceByMeList((prev) => {
      if (!Array.isArray(prev)) return prev;
      const row = prev.find((item) => item.complianceId === id);
      if (
        !row ||
        (row.complianceStatusId === status.value &&
          row.complianceStatusTitle === status.label)
      )
        return prev;
      return prev.map((item) =>
        item.complianceId === id
          ? {
              ...item,
              complianceStatusId: status.value,
              complianceStatusTitle: status.label,
            }
          : item,
      );
    });
  }, [complianceDetailsState?.status?.value, complianceDetailsState?.complianceId]);

  return (
    <ComplianceContext.Provider
      value={{
        createEditCompliance,
        setCreateEditComplaince,
        complianceAddEditViewState,
        setComplianceAddEditViewState,
        closeConfirmationModal,
        setCloseConfirmationModal,
        complianceInfo,
        setComplianceInfo,
        checkListTabs,
        setChecklistTabs,
        mainComplianceTabs,
        setMainComplianceTabs,
        complianceDetailsState,
        setComplianceDetailsState,
        checklistCount,
        setChecklistCount,
        taskCount,
        setTaskCount,
        checkListData,
        setChecklistData,
        emptyComplianceState,
        showViewCompliance,
        setShowViewCompliance,
        viewComplianceDetailsTab,
        setViewComplianceDetailsTab,
        allowedComplianceStatusOptions,
        setAllowedComplianceStatusOptions,
        allCheckListByComplianceId,
        setAllCheckListByComplianceId,
        expandChecklistOnTasksPage,
        setExpandChecklistOnTasksPage,
        deepLinkTaskId,
        setDeepLinkTaskId,
        complianceByMeList,
        setComplianceByMeList,
        complianceByMeTotal,
        setComplianceByMeTotal,
        complianceForMeList,
        setComplianceForMeList,
        isViewDetailsOpen,
        setIsViewDetailsOpen,
        complianceViewMode,
        setComplianceViewMode,
        setSearchCompliancePayload,
        searchCompliancePayload,
        complianceForMeTotal,
        setComplianceForMeTotal,
        searchbox,
        setsearchbox,
        allComplianceStatusForFilter,
        setAllComplianceStatusForFilter,
        allTasksStatusForFilter,
        setAllTasksStatusForFilter,
        submitForApprovalModal,
        setSubmitForApprovalModal,
        complianceOnHoldModal,
        setComplianceOnHoldModal,
        complianceStatusChangeReasonModal,
        setComplianceStatusChangeReasonModal,
        complianceOnHoldReasonState,
        setComplianceOnHoldReasonState,
        complianceOnHoldSelectOption,
        setComplianceOnHoldSelectOption,
        tempSelectComplianceStatus,
        setTempSelectedComplianceStatus,
        resetModalStates,
        complianceCancelModal,
        setComplianceCancelModal,
        complianceCanceleasonModal,
        setComplianceCancelReasonModal,
        complianceCancelSelectOption,
        setComplianceCancelSelectOption,
        complianceCancelReasonState,
        setComplianceCancelReasonState,
        comlianceCompleteExceptionModal,
        setComlianceCompleteExceptionModal,
        comlianceStatusReopenedModal,
        setComlianceStatusReopenedModal,
        complianceReopenDetailsState,
        setComplianceReopenDetailsState,
        deleteChecklistConfirmationModalState,
        setDeleteChecklistConfirmationModalState,
        deleteChecklistId,
        setDeleteChecklistId,
        viewTypeDashboard,
        setViewTypeDashboard,
        complianceDashboardFilter,
        setComplianceDashboardFilter,
        resetComplianceDashboardFilter,
        complianceTaskDashboardFilter,
        setComplianceTaskDashboardFilter,
        resetComplianceTaskDashboardFilter,
        reopendComplianceDashboardFilter,
        setReopendComplianceDashboardFilter,
        resetReopenComplianceDashboardFilter,
        complianceStatndingReport,
        setComplianceStandingReport,
        endOfComplianceReport,
        setEndOfComplianceReport,
        endOfQuarterReport,
        setEndOfQuarterReport,
        accumulativeReport,
        setAccumulativeReport,
        searchComplianceReportPayload,
        setSearchComplianceReportPayload,
        complianceReportList,
        setComplianceReportList,
        complianceReportTotal,
        setComplianceReportTotal,
        complianceDetailsViewState,
        setComplianceDetailsViewState,
        autoPdfDownload,
        setAutoPdfDownload,
        checkAnyTaskOnPendingState,
        checkAnyChecklistOnPendingState,
        checkAnyTaskInProgress,
        setCheckAnyTaskInProgress,
        reopenDashboardList,
        setReopenDashboardList,
        viewComplianceTasksContextData,
        setViewComplianceTasksContextData,
        criticalityOptions,
        pendingNavigation,
        setPendingNavigation,
        viewAllReopenDashboardButtonFlag,
        setViewAllReopenDashboardButtonFlag,
        upcomingDeadlineFilterFlag,
        setUpcomingDeadlineFilterFlag,
        newChecklistIds,
        setNewChecklistIds,
        complianceCompleteModalType,
        setComplianceCompleteModalType,
        isEditComplianceTrue,
        setIsEditComplianceTrue,
        isComplianceCreatOrEdit,
        setIsComplianceCreateOrEdit,
        statusChangeType,
        setStatusChangeType,
        selectedChecklistId,
        setSelectedChecklistId,
        selectedChecklistDueDate,
        setSelectedChecklistDueDate,
        isReopenConfirmed,
        setIsReopenConfirmed,
        statusFilter,
        setStatusFilter,
        criticalityFilter,
        setCriticalityFilter,
        criticalityFilterForMe,
        setCriticalityFilterForMe,
        reportTypeFilter,
        setReportTypeFilter,
      }}>
      {children}
    </ComplianceContext.Provider>
  );
};

/**
 * @hook useComplianceContext
 * @description Consumes ComplianceContext and returns all compliance state values
 *   and setters. Throws an error if called outside of ComlianceProvider.
 * @returns {Object} All compliance state values and setter functions from ComlianceProvider
 */
export const useComplianceContext = () => {
  const context = useContext(ComplianceContext);

  if (!context) {
    throw new Error(
      "useComplianceContext must be used within a ComlianceProvider",
    );
  }
  return context;
};
