import React, { useEffect, useState } from "react";
import styles from "./WebNotification.module.css";
import { Col, Row } from "react-bootstrap";
import { LoadingOutlined } from "@ant-design/icons";
import WebNotificationCard from "./WebNotificationCard/WebNotificationCard";
import InfiniteScroll from "react-infinite-scroll-component";
import { Spin } from "antd";
import { useSelector } from "react-redux";
import BellIconNotificationEmptyState from "../../../assets/images/BellIconEmptyState.png";
import { useTranslation } from "react-i18next";
import moment from "moment";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  GetMeetingStatusDataApi,
  GetMeetingStatusDataAPI,
  proposedMeetingDatesGlobalFlag,
  showEndMeetingModal,
  viewAdvanceMeetingPublishPageFlag,
  viewAdvanceMeetingUnpublishPageFlag,
  viewProposeDateMeetingPageFlag,
} from "../../../store/actions/NewMeetingActions";
import { useMeetingContext } from "../../../context/MeetingContext";
import { getCurrentDateTimeMarkAsReadNotification } from "../../../commen/functions/time_formatter.js";
import {
  DiskusWebNotificationMarkAsReadAPI,
  webNotificationDataLeaveVideoIntiminationModal,
} from "../../../store/actions/UpdateUserNotificationSetting.js";
import { ViewMeeting } from "../../../store/actions/Get_List_Of_Assignees.js";
import { useGroupsContext } from "../../../context/GroupsContext.jsx";
import {
  getbyGroupID,
  viewGroupPageFlag,
} from "../../../store/actions/Groups_actions.js";
import {
  getCommitteesbyCommitteeId,
  viewCommitteePageFlag,
} from "../../../store/actions/Committee_actions.js";
import {
  DataRoomFileSharingPermissionAPI,
  getFolderDocumentsApi,
} from "../../../store/actions/DataRoom_actions.js";
import {
  getPollByPollIdforMeeting,
  getPollsByPollIdApi,
} from "../../../store/actions/Polls_actions.js";
import {
  getResolutionbyResolutionID,
  getResolutionResult,
} from "../../../store/actions/Resolution_actions.js";
import { LeaveInitmationMessegeVideoMeetAction } from "../../../store/actions/VideoMain_actions.js";
import { useResolutionContext } from "../../../context/ResolutionContext.jsx";
import { useComplianceContext } from "../../../context/ComplianceContext.jsx";
import { ViewComplianceDetailsByViewTypeAPI } from "../../../store/actions/ComplainSettingActions.js";
import {
  MeetingProposedForOrganizerProposed,
  MeetingProposedForParticipantProposed,
  ViewMeetingDetails,
} from "../../../store/actions/NotificationRouting_actions.js";
import { useCommitteeContext } from "../../../context/CommitteeContext.jsx";
import { setPendingNotificationClick } from "../../../commen/functions/pendingNotificationClick.js";

const WebNotfication = ({
  webNotificationData, // All Web Notification that Includes or Notification Data
  setwebNotificationData, // Set State for Web Notification Data
  totalCountNotification, // Total number of Notification
  fetchNotifications, // Scrolling Function on Lazy Loading,
  unReadCountNotification, //Unread Top Count Number State on Bell Icon
  setUnReadCountNotification, //Unread Top Count Number State on Bell Icon Set State
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { editorRole, viewAdvanceMeetingModal, advanceMeetingModalID } =
    useMeetingContext();
  //           dispatch(showEndMeetingModal(false));

  //Resolution Context
  const location = useLocation();
  const currentURL = window.location.href;
  const todayDate = moment().format("YYYYMMDD"); // Format today's date to match the incoming date format

  const { setResultresolution } = useResolutionContext();
  //Groups Context
  const { setViewGroupPage, setShowModal, setCurrentGroupMeetingTabActive } =
    useGroupsContext();
  const { setCurrentCommitteeMeetingTabActive } = useCommitteeContext();
  //Compliance Context — used to deep-link a Task_Reminder_* notification
  //click straight into that task's Compliance record (see comptask_action
  //email deep-link, same mechanism reused here without the decrypt step
  //since the notification payload already carries plain IDs).
  const {
    setComplianceViewMode,
    setMainComplianceTabs,
    setViewComplianceDetailsTab,
    setDeepLinkTaskId,
    setComplianceAddEditViewState,
    setCreateEditComplaince,
    setShowViewCompliance,
  } = useComplianceContext();
  const [groupedNotifications, setGroupedNotifications] = useState({
    today: [],
    previous: [],
  });

  //Global Loader From Setting Reducer
  const WebNotificaitonLoader = useSelector(
    (state) => state.settingReducer.NotificationSpinner,
  );

  //Global Data State
  const GlobalUnreadCountNotificaitonFromMqtt = useSelector(
    (state) => state.settingReducer.realTimeNotificationCountGlobalData,
  );

  //Extracting Current Meeting Status
  const CurrentMeetingStatus = useSelector(
    (state) => state.NewMeetingreducer.currentMeetingStatus,
  );

  //Spinner Styles in Lazy Loading
  const antIcon = (
    <LoadingOutlined
      style={{
        fontSize: 36,
      }}
      spin
    />
  );

  //Mark All As Read API Hit on the Unmount of the Function
  useEffect(() => {
    return () => {
      //API Call Mark As Read
      if (unReadCountNotification > 0) {
        const currentDateTime = getCurrentDateTimeMarkAsReadNotification();
        let data = { ReadOnDateTime: currentDateTime };
        dispatch(
          DiskusWebNotificationMarkAsReadAPI(
            navigate,
            t,
            data,
            setUnReadCountNotification,
            setwebNotificationData,
          ),
        );
      }
    };
  }, []);

  // Real-time data for notification appending in webNotificationData
  useEffect(() => {
    try {
      if (
        Array.isArray(GlobalUnreadCountNotificaitonFromMqtt) &&
        GlobalUnreadCountNotificaitonFromMqtt.length > 0
      ) {
        // Iterate over each notification object in the array
        const newNotifications = GlobalUnreadCountNotificaitonFromMqtt.map(
          (notification) => notification.notificationData,
        );

        // Prepending the new notifications to the state while ensuring uniqueness
        setwebNotificationData((prevData) => {
          const newData = newNotifications.filter(
            (newNotification) =>
              !prevData.some(
                (existingNotification) =>
                  existingNotification.notificationID ===
                  newNotification.notificationID,
              ),
          );
          return [...newData, ...prevData]; // Add new unique notifications to the front of the list
        });
      }
    } catch (error) {
      console.error(
        "src/components/layout/WebNotfication/WebNotfication.js:",
        error,
      );
    }
  }, [GlobalUnreadCountNotificaitonFromMqtt]);

  // Group notifications whenever webNotificationData changes
  useEffect(() => {
    try {
      if (Object.keys(webNotificationData).length > 0) {
        const uniqueNotifications = Array.from(
          new Map(
            webNotificationData.map((item) => [item.notificationID, item]),
          ).values(),
        );

        const groupNotificationsData = uniqueNotifications.reduce(
          (acc, notification) => {
            // sentDateTime is UTC. Slicing it directly (without the same
            // +5 hours adjustment WebNotificationDateFormatter uses for
            // display) mismatched against todayDate (local), so a
            // notification sent late in the UTC day but already "today"
            // locally was wrongly grouped under Previous.
            const notificationDate = moment
              .utc(notification.sentDateTime, "YYYYMMDDHHmmss")
              .add(5, "hours")
              .format("YYYYMMDD");
            if (notificationDate === todayDate) {
              acc.today.push(notification);
            } else {
              acc.previous.push(notification);
            }
            return acc;
          },
          { today: [], previous: [] },
        );
        setGroupedNotifications(groupNotificationsData);
      }
    } catch (error) {
      console.error(
        "src/components/layout/WebNotfication/WebNotfication.js:",
        error,
      );
    }
  }, [webNotificationData, todayDate]);

  // Fetches the meeting's current status, records it for the destination
  // list page to pick up (proposedAction), and routes to the module that
  // owns this meeting's standardMeetingType (1=Quick Meeting and 2=Board both
  // open on the Meeting page, 3=Committee, 4=Group). Whether it is a quick meeting
  // is passed on as isQuickMeeting, which picks the quick-meeting view there.
  // `pollID` (optional): a poll notification must open that very poll once the
  // meeting's Polls tab is up, not just the polls listing. It is handed over via
  // localStorage ("NotificationClickPollID"), which the Polls tab reads on mount.
  const routeMeetingTypeNotification = async (
    PayLoadData,
    proposedAction,
    message,
    pollID = null,
  ) => {
    let Data = { MeetingID: Number(PayLoadData.MeetingID) };
    let responseData = await dispatch(
      GetMeetingStatusDataApi(navigate, t, Data, "", {}),
    );

    if (responseData.responseCode === 200 && responseData?.responseResult) {
      if (pollID) {
        localStorage.setItem("NotificationClickPollID", pollID);
      }
      const { standardMeetingType } = responseData.responseResult;
      // The notification payload does not always say whether this is a quick
      // meeting (the flag then arrives undefined and the advance-meeting view opened
      // instead). Fall back to what the meeting itself reports: its own flag, or the
      // quick-meeting type (1).
      const isQuickMeeting =
        !!(PayLoadData?.IsQuickMeeting ?? PayLoadData?.isQuickMeeting) ||
        !!responseData.responseResult?.isQuickMeeting ||
        Number(standardMeetingType) === 1;
      dispatch(
        proposedAction({
          ...responseData,
          meetingID: PayLoadData.MeetingID,
          isQuickMeeting,
        }),
      );
      const routeByMeetingType = {
        1: "/Diskus/Meeting",
        2: "/Diskus/Meeting",
        3: "/Diskus/Committee",
        4: "/Diskus/Groups",
      };
      const path = routeByMeetingType[standardMeetingType];

      if (routeByMeetingType === 2) {
        localStorage.setItem("MeetingCurrentView", 2);
      } else if (routeByMeetingType === 3) {
        setCurrentCommitteeMeetingTabActive(2);
      } else if (routeByMeetingType === 4) {
        setCurrentGroupMeetingTabActive(2);
      }
      if (path) {
        navigate(path, {
          state: {
            message,
            response: {
              ...responseData.responseResult,
              MeetingID: PayLoadData.MeetingID,
              isQuickMeeting,
              // Committee.js/Groups.js need to know WHICH committee/group
              // this meeting belongs to (GetMeetingStatusData's own result
              // doesn't carry that — only the meeting itself). Forward it
              // from the notification payload, where it's already used the
              // same way by the other committee/group notification
              // branches (see notificationActionID 16/21 above).
              CommitteeID: responseData?.responseResult?.committeeGroupMeetingID,
              GroupID: responseData?.responseResult?.committeeGroupMeetingID,
            },
          },
        });
      }
    }
  };

  //Handle Click Notification
  // `afterLeavingMeeting` is true when this click was held back by the "leave the
  // meeting?" question and is now replayed because the user confirmed leaving.
  const HandleClickNotfication = async (
    NotificationData,
    afterLeavingMeeting = false,
  ) => {
    // This can run after the notification list has closed (replay after leaving a
    // meeting), when the `currentURL` / `location` captured at render are stale.
    const currentURL = window.location.href;
    const location = window.location;

    //Work For Leave Video Intimination
    let PayLoadData = JSON.parse(NotificationData.payloadData);

    let isMeeting = JSON.parse(localStorage.getItem("isMeeting"));

    try {
      // A notification of the meeting the user is already in must still open it
      // (e.g. its poll after they moved to another screen); only another meeting's
      // notification has to ask to leave first.
      const inActiveMeeting =
        !afterLeavingMeeting &&
        editorRole.status !== null &&
        Number(editorRole?.status) === 10;
      // The "isMeeting" flag is written to localStorage on join and only cleared by a
      // proper leave, so it can outlive the meeting (refresh, host ended it, ...).
      // For an advanced meeting the live in-app role state must agree (status 10);
      // otherwise the flag is stale and must not block this click. A quick meeting
      // never sets that role state, so there the flag stays the only evidence.
      const isQuickMeetingJoined =
        localStorage.getItem("typeOfMeeting") === "isQuickMeeting";
      const isInMeeting =
        !!isMeeting && (isQuickMeetingJoined || inActiveMeeting);
      // "currentMeetingID" is written when the user joins and removed when they
      // leave, so it names the meeting they are in right now.
      const isSameMeeting =
        !afterLeavingMeeting &&
        isInMeeting &&
        (Number(localStorage.getItem("currentMeetingID")) ===
          Number(PayLoadData?.MeetingID) ||
          Number(advanceMeetingModalID) === Number(PayLoadData?.MeetingID));

      if (inActiveMeeting && !isSameMeeting) {
        // Remember the click so it runs once the user has left the meeting.
        setPendingNotificationClick(() =>
          HandleClickNotfication(NotificationData, true),
        );
        dispatch(showEndMeetingModal(true));
        return;
      }
      if (isInMeeting && !isSameMeeting && !afterLeavingMeeting) {
        return;
      } else {
        if (NotificationData.notificationActionID === 1) {
          //  Here we need to open view meeting modal
          await routeMeetingTypeNotification(
            PayLoadData,
            ViewMeetingDetails,
            "ViewMeeting",
          );
        } else if (NotificationData.notificationActionID === 2) {
          //  Here we need to open view meeting modal
          await routeMeetingTypeNotification(
            PayLoadData,
            ViewMeetingDetails,
            "ViewMeeting",
          );
        } else if (NotificationData.notificationActionID === 3) {
          //  Here we need to Join Meeting
          await routeMeetingTypeNotification(
            PayLoadData,
            ViewMeetingDetails,
            "JoinMeeting",
          );
        } else if (NotificationData.notificationActionID === 4) {
          // For Meeting Ended
          await routeMeetingTypeNotification(
            PayLoadData,
            ViewMeetingDetails,
            "MeetingListing",
          );
        } else if (NotificationData.notificationActionID === 5) {
          // If the meeting is Cancelled
          await routeMeetingTypeNotification(
            PayLoadData,
            ViewMeetingDetails,
            "MeetingListing",
          );
        } else if (NotificationData.notificationActionID === 6) {
          // when we remove any user from meeting participants
          await routeMeetingTypeNotification(
            PayLoadData,
            ViewMeetingDetails,
            "MeetingListing",
          );
        } else if (NotificationData.notificationActionID === 7) {
          if (currentURL.includes("/Diskus/Minutes")) {
            localStorage.setItem("MinutesOperations", true);
            localStorage.setItem(
              "NotificationClickMinutesMeetingID",
              PayLoadData.MeetingID,
            );
            let Data = { MeetingID: Number(PayLoadData.MeetingID) };
            dispatch(
              GetMeetingStatusDataAPI(
                navigate,
                t,
                Data,
                false,
                false,
                false,
                3,
              ),
            );
          } else {
            //Notification for being added as a minute reviewer
            navigate("/Diskus/Minutes");

            localStorage.setItem("MinutesOperations", true);
            localStorage.setItem(
              "NotificationClickMinutesMeetingID",
              PayLoadData.MeetingID,
            );
            let Data = { MeetingID: Number(PayLoadData.MeetingID) };
            dispatch(
              GetMeetingStatusDataAPI(
                navigate,
                t,
                Data,
                false,
                false,
                false,
                3,
              ),
            );
          }
        } else if (NotificationData.notificationActionID === 8) {
          if (currentURL.includes("/Diskus/Minutes")) {
            return; // Perform no action if the URL matches
          } else {
            //Notification for Being Removed As a reviwer in Minutes review
            navigate("/Diskus/Minutes");
          }
        } else if (NotificationData.notificationActionID === 9) {
          // Notification For Added as An Participant
          await routeMeetingTypeNotification(
            PayLoadData,
            ViewMeetingDetails,
            "ViewMeeting",
          );
        } else if (NotificationData.notificationActionID === 10) {
          //Notification For Added as An Organizer
          await routeMeetingTypeNotification(
            PayLoadData,
            ViewMeetingDetails,
            "ViewMeeting",
          );
        } else if (NotificationData.notificationActionID === 11) {
          //Notification For Added as An Agenda Contributor
          await routeMeetingTypeNotification(
            PayLoadData,
            ViewMeetingDetails,
            "ViewMeeting",
          );
        } else if (NotificationData.notificationActionID === 12) {
          // //Notification for POlls Created from the Meeting
          await routeMeetingTypeNotification(
            PayLoadData,
            ViewMeetingDetails,
            NotificationData.notificationActionName,
            PayLoadData.PollID,
          );
        } else if (NotificationData.notificationActionID === 13) {
          // this for Particiapnt who needs to submit a proposal date
          await routeMeetingTypeNotification(
            PayLoadData,
            MeetingProposedForParticipantProposed,
            "proposedmeeting",
          );
        } else if (NotificationData.notificationActionID === 14) {
          // Notification When slot is selected by the participant. date wala kam bh yahe ho ga
          await routeMeetingTypeNotification(
            PayLoadData,
            MeetingProposedForParticipantProposed,
            "proposedmeeting",
          );
        } else if (NotificationData.notificationActionID === 15) {
          await routeMeetingTypeNotification(
            PayLoadData,
            MeetingProposedForOrganizerProposed,
            "proposedmeeting",
          );
        } else if (NotificationData.notificationActionID === 16) {
          if (currentURL.includes("/Diskus/groups")) {
            localStorage.setItem("AccessDeniedGroups", true);
            localStorage.setItem(
              "NotifcationClickViewGroupID",
              PayLoadData.GroupID,
            );
            //Here we will be calling the api to cover the scenario that the user dose not belong to this group
            dispatch(
              getbyGroupID(
                navigate,
                Number(PayLoadData.GroupID),
                t,
                false,
                false,
                4,
                false,
              ),
            );
          } else {
            //Notificaiton For Added in Group
            navigate("/Diskus/groups");
            localStorage.setItem("AccessDeniedGroups", true);
            localStorage.setItem(
              "NotifcationClickViewGroupID",
              PayLoadData.GroupID,
            );
            dispatch(
              getbyGroupID(
                navigate,
                Number(PayLoadData.GroupID),
                t,
                false,
                false,
                4,
                false,
              ),
            );
          }
        } else if (NotificationData.notificationActionID === 17) {
          if (currentURL.includes("/Diskus/groups")) {
            return; // Perform no action if the URL matches
          } else {
            //Notificaiton For Removed From Group
            navigate("/Diskus/groups");
          }
        } else if (NotificationData.notificationActionID === 18) {
          if (currentURL.includes("/Diskus/groups")) {
            localStorage.setItem("NotificationClickArchivedGroup", true);
            setShowModal(true);
          } else {
            //Notificaiton For Groups Archived
            navigate("/Diskus/groups");
            //open Archinved Modal Also in this
            localStorage.setItem("NotificationClickArchivedGroup", true);
          }
        } else if (NotificationData.notificationActionID === 19) {
          if (currentURL.includes("/Diskus/groups")) {
            localStorage.setItem("NotificationClickAddedIntoGroup", true);
            localStorage.setItem(
              "NotifcationClickViewGroupID",
              PayLoadData.GroupID,
            );
            // For Notification Added in the Group
            setViewGroupPage(true);
            dispatch(viewGroupPageFlag(true));
          } else {
            //Notificaiton For Groups InActivated
            navigate("/Diskus/groups");
            //using the same logic here Srs say it will function same as Notificaiton ID 16 (Added in Group)
            localStorage.setItem("NotificationClickAddedIntoGroup", true);
            localStorage.setItem(
              "NotifcationClickViewGroupID",
              PayLoadData.GroupID,
            );
          }
        } else if (NotificationData.notificationActionID === 20) {
          if (currentURL.includes("/Diskus/groups")) {
            localStorage.setItem("NotificationClickAddedIntoGroup", true);
            localStorage.setItem(
              "NotifcationClickViewGroupID",
              PayLoadData.GroupID,
            );
            // For Notification Added in the Group
            setViewGroupPage(true);
            dispatch(viewGroupPageFlag(true));
          } else {
            //Notificaiton For Groups Activated
            navigate("/Diskus/groups");
            //using the same logic here Srs say it will function same as Notificaiton ID 16 (Added in Group)
            localStorage.setItem("NotificationClickAddedIntoGroup", true);
            localStorage.setItem(
              "NotifcationClickViewGroupID",
              PayLoadData.GroupID,
            );
          }
        } else if (NotificationData.notificationActionID === 21) {
          if (currentURL.includes("/Diskus/committee")) {
            localStorage.setItem("AccessDeniedCommittee", true);
            localStorage.setItem(
              "NotifcationClickViewCommitteeID",
              PayLoadData.CommitteeID,
            );
            // here calling the getCommitteeByID so that can handle all scenarios including if the user is not present in the committee
            let OrganizationID = JSON.parse(
              localStorage.getItem("organizationID"),
            );
            let Data = {
              CommitteeID: JSON.parse(PayLoadData.CommitteeID),
              OrganizationId: OrganizationID,
            };
            dispatch(
              getCommitteesbyCommitteeId(
                navigate,
                Data,
                t,
                setViewGroupPage,
                false,
                false,
                false,
                1,
              ),
            );
          } else {
            //Notification for being Added in the Committee
            navigate("/Diskus/committee");
            localStorage.setItem("AccessDeniedCommittee", true);
            localStorage.setItem(
              "NotifcationClickViewCommitteeID",
              PayLoadData.CommitteeID,
            );
            // here calling the getCommitteeByID so that can handle all scenarios including if the user is not present in the committee
            let OrganizationID = JSON.parse(
              localStorage.getItem("organizationID"),
            );
            let Data = {
              CommitteeID: JSON.parse(PayLoadData.CommitteeID),
              OrganizationId: OrganizationID,
            };
            dispatch(
              getCommitteesbyCommitteeId(
                navigate,
                Data,
                t,
                setViewGroupPage,
                false,
                false,
                false,
                1,
              ),
            );
          }
        } else if (NotificationData.notificationActionID === 22) {
          if (currentURL.includes("/Diskus/committee")) {
            return; // Perform no action if the URL matches
          } else {
            //Notificaiton For Removed From Committee
            navigate("/Diskus/committee");
          }
        } else if (NotificationData.notificationActionID === 23) {
          if (currentURL.includes("/Diskus/committee")) {
            localStorage.setItem("NotificationClickCommitteeArchived", true);
            setShowModal(true);
          } else {
            //Notificaiton For  Committee Archived
            navigate("/Diskus/committee");
            localStorage.setItem("NotificationClickCommitteeArchived", true);
          }
        } else if (NotificationData.notificationActionID === 24) {
          if (currentURL.includes("/Diskus/committee")) {
            localStorage.setItem("NotificationClickCommitteeOperations", true);
            localStorage.setItem(
              "NotifcationClickViewCommitteeID",
              PayLoadData.CommitteeID,
            );
            setViewGroupPage(true);
            dispatch(viewCommitteePageFlag(true));
          } else {
            //Notificaiton For Committee InActive
            navigate("/Diskus/committee");
            localStorage.setItem("NotificationClickCommitteeOperations", true);
            localStorage.setItem(
              "NotifcationClickViewCommitteeID",
              PayLoadData.CommitteeID,
            );
          }
        } else if (NotificationData.notificationActionID === 25) {
          if (currentURL.includes("/Diskus/committee")) {
            localStorage.setItem("NotificationClickCommitteeOperations", true);
            localStorage.setItem(
              "NotifcationClickViewCommitteeID",
              PayLoadData.CommitteeID,
            );
            setViewGroupPage(true);
            dispatch(viewCommitteePageFlag(true));
          } else {
            //Notificaiton For Committee Active using the same above 24 logic as the operation End result is same
            navigate("/Diskus/committee");
            localStorage.setItem("NotificationClickCommitteeOperations", true);
            localStorage.setItem(
              "NotifcationClickViewCommitteeID",
              PayLoadData.CommitteeID,
            );
          }
        } else if (NotificationData.notificationActionID === 26) {
          if (currentURL.includes("/Diskus/resolution")) {
            localStorage.setItem("ResolutionAccessDenied", true);
            dispatch(
              getResolutionbyResolutionID(
                navigate,
                Number(PayLoadData.ResolutionID),
                t,
                2,
              ),
            );
          } else {
            //Notification for Added as Voter in the resolution
            navigate("/Diskus/resolution");
            localStorage.setItem("ResolutionAccessDenied", true);
            dispatch(
              getResolutionbyResolutionID(
                navigate,
                Number(PayLoadData.ResolutionID),
                t,
                2,
              ),
            );
          }
        } else if (NotificationData.notificationActionID === 27) {
          if (currentURL.includes("/Diskus/resolution")) {
            localStorage.setItem("ResolutionAccessDenied", true);
            dispatch(
              getResolutionbyResolutionID(
                navigate,
                Number(PayLoadData.ResolutionID),
                t,
                2,
              ),
            );
          } else {
            //Notification for Added as Non-Voter in the resolution
            navigate("/Diskus/resolution");
            localStorage.setItem("ResolutionAccessDenied", true);
            dispatch(
              getResolutionbyResolutionID(
                navigate,
                Number(PayLoadData.ResolutionID),
                t,
                2,
              ),
            );
          }
        } else if (NotificationData.notificationActionID === 28) {
          //Resolution Descision Announced
          if (currentURL.includes("/Diskus/resolution")) {
            return; // Perform no action if the URL matches
          } else {
            //Notification for Added as Voter in the resolution
            navigate("/Diskus/resolution");
            localStorage.setItem("ResolutionDecisionDateAnnounced", true);
          }
        } else if (NotificationData.notificationActionID === 29) {
          if (currentURL.includes("/Diskus/polling")) {
            let userID = localStorage.getItem("userID");
            let data = {
              PollID: Number(PayLoadData.PollID),
              UserID: parseInt(userID),
            };
            dispatch(getPollsByPollIdApi(navigate, data, 5, t));
          } else {
            //Notification for Poll has been Created submit your response
            navigate("/Diskus/polling");
            let userID = localStorage.getItem("userID");
            let data = {
              PollID: Number(PayLoadData.PollID),
              UserID: parseInt(userID),
            };
            dispatch(getPollsByPollIdApi(navigate, data, 5, t));
          }
        } else if (NotificationData.notificationActionID === 30) {
          if (currentURL.includes("/Diskus/polling")) {
            return; // Perform no action if the URL matches
          } else {
            //Notification for Poll has been Updated submit your response
            navigate("/Diskus/polling");
          }
        } else if (NotificationData.notificationActionID === 31) {
        } else if (NotificationData.notificationActionID === 32) {
        } else if (NotificationData.notificationActionID === 33) {
          if (
            location.pathname
              .toLowerCase()
              .includes("/Diskus/dataroom".toLowerCase())
          ) {
            // Api Call For Extracting the Permission ID
            let Data = {
              FileFolderID: Number(PayLoadData.FileID),
              IsFolder: false,
            };
            dispatch(
              DataRoomFileSharingPermissionAPI(
                navigate,
                t,
                Data,
                Number(PayLoadData.FileID),
                PayLoadData.FileName,
              ),
            );
          } else {
            //Notification For Being File shared to you as viewer
            // Api Call For Extracting the Permission ID
            let Data = {
              FileFolderID: Number(PayLoadData.FileID),
              IsFolder: false,
            };
            dispatch(
              DataRoomFileSharingPermissionAPI(
                navigate,
                t,
                Data,
                Number(PayLoadData.FileID),
                PayLoadData.FileName,
              ),
            );
          }
        } else if (NotificationData.notificationActionID === 34) {
          if (
            location.pathname
              .toLowerCase()
              .includes("/Diskus/dataroom".toLowerCase())
          ) {
            let Data = {
              FileFolderID: Number(PayLoadData.FileID),
              IsFolder: false,
            };
            dispatch(
              DataRoomFileSharingPermissionAPI(
                navigate,
                t,
                Data,
                Number(PayLoadData.FileID),
                PayLoadData.FileName,
              ),
            );
          } else {
            //Notification For Being File shared to you as Editor
            let Data = {
              FileFolderID: Number(PayLoadData.FileID),
              IsFolder: false,
            };
            dispatch(
              DataRoomFileSharingPermissionAPI(
                navigate,
                t,
                Data,
                Number(PayLoadData.FileID),
                PayLoadData.FileName,
              ),
            );
          }
        } else if (NotificationData.notificationActionID === 35) {
          if (
            location.pathname
              .toLowerCase()
              .includes("/Diskus/dataroom".toLowerCase())
          ) {
            dispatch(
              getFolderDocumentsApi(navigate, Number(PayLoadData.FolderID), t),
            );
          } else {
            //Notification for sharing folder as a viewer
            navigate("/Diskus/dataroom");
            localStorage.setItem(
              "DataRoomOperationsForFolderViewerRights",
              true,
            );
            localStorage.setItem(
              "NotificationClickFolderID",
              PayLoadData.FolderID,
            );
          }
        } else if (NotificationData.notificationActionID === 36) {
          if (
            location.pathname
              .toLowerCase()
              .includes("/Diskus/dataroom".toLowerCase())
          ) {
            dispatch(
              getFolderDocumentsApi(navigate, Number(PayLoadData.FolderID), t),
            );
          } else {
            //Notification for sharing folder as a Editor
            navigate("/Diskus/dataroom");
            localStorage.setItem(
              "DataRoomOperationsForFolderViewerRights",
              true,
            );
            localStorage.setItem(
              "NotificationClickFolderID",
              PayLoadData.FolderID,
            );
          }
        } else if (NotificationData.notificationActionID === 37) {
          if (currentURL.includes("/Diskus/dataroom")) {
            return; // Perform no action if the URL matches
          } else {
            // Notification For Deleted a Folder as Editor
            navigate("/Diskus/dataroom");
          }
        } else if (NotificationData.notificationActionID === 38) {
          if (currentURL.includes("/Diskus/dataroom")) {
            return; // Perform no action if the URL matches
          } else {
            // Notification For Deleted a File as Editor
            navigate("/Diskus/dataroom");
          }
        } else if (NotificationData.notificationActionID === 39) {
          if (currentURL.includes("/Diskus/dataroom")) {
            return; // Perform no action if the URL matches
          } else {
            // Notification For Deleted a Folder as viewer
            navigate("/Diskus/dataroom");
          }
        } else if (NotificationData.notificationActionID === 40) {
          if (currentURL.includes("/Diskus/dataroom")) {
            return; // Perform no action if the URL matches
          } else {
            // Notification For Deleted a file as viewer
            navigate("/Diskus/dataroom");
          }
        } else if (NotificationData.notificationActionID === 41) {
          if (currentURL.includes("/Diskus/Minutes")) {
            localStorage.setItem("MinutesOperations", true);
            localStorage.setItem(
              "NotificationClickMinutesMeetingID",
              PayLoadData.MeetingID,
            );
            let Data = { MeetingID: Number(PayLoadData.MeetingID) };
            dispatch(
              GetMeetingStatusDataAPI(
                navigate,
                t,
                Data,
                false,
                false,
                false,
                3,
              ),
            );
          } else {
            //Notification for being added as a minute reviewer
            navigate("/Diskus/Minutes");

            localStorage.setItem("MinutesOperations", true);
            localStorage.setItem(
              "NotificationClickMinutesMeetingID",
              PayLoadData.MeetingID,
            );
            let Data = { MeetingID: Number(PayLoadData.MeetingID) };
            dispatch(
              GetMeetingStatusDataAPI(
                navigate,
                t,
                Data,
                false,
                false,
                false,
                3,
              ),
            );
          }
        } else if (NotificationData.notificationActionID === 42) {
          //if the Users role has been changed in the Groups
          if (currentURL.includes("/Diskus/groups")) {
            localStorage.setItem("NotificationClickAddedIntoGroup", true);
            localStorage.setItem(
              "NotifcationClickViewGroupID",
              PayLoadData.GroupID,
            );
            // For Notification Added in the Group
            setViewGroupPage(true);
            dispatch(viewGroupPageFlag(true));
          } else {
            //Notificaiton For Added in Group
            navigate("/Diskus/groups");
            //open ViewMode Modal Also in this
            localStorage.setItem("NotificationClickAddedIntoGroup", true);
            localStorage.setItem(
              "NotifcationClickViewGroupID",
              PayLoadData.GroupID,
            );
          }
        } else if (NotificationData.notificationActionID === 43) {
          //if the user role has been changed in the committee
          if (currentURL.includes("/Diskus/committee")) {
            localStorage.setItem("NotificationClickCommitteeOperations", true);
            localStorage.setItem(
              "NotifcationClickViewCommitteeID",
              PayLoadData.CommitteeID,
            );
            setViewGroupPage(true);
            dispatch(viewCommitteePageFlag(true));
          } else {
            //Notification for being Added in the Committee
            navigate("/Diskus/committee");
            localStorage.setItem("NotificationClickCommitteeOperations", true);
            localStorage.setItem(
              "NotifcationClickViewCommitteeID",
              PayLoadData.CommitteeID,
            );
          }
        } else if (NotificationData.notificationActionID === 44) {
          // if the resolution has been deleted
          navigate("/Diskus/resolution");
        } else if (NotificationData.notificationActionID === 45) {
          // if the poll has been deleted in the meeting
          // if (isMeeting && polls) {
          //   return;
          // } else {
          //   if (currentURL.includes("/Diskus/Meeting")) {
          //     localStorage.setItem("AdvanceMeetingOperations", true);
          //     localStorage.setItem(
          //       "NotificationAdvanceMeetingID",
          //       PayLoadData.MeetingID,
          //     );
          //     localStorage.setItem("meetingTitle", PayLoadData.MeetingTitle);
          //     localStorage.setItem(
          //       "NotificationClickPollID",
          //       PayLoadData.PollID,
          //     );
          //     //set Local storage flag for identification for polls
          //     localStorage.setItem("viewadvanceMeetingPolls", true);
          //     setAdvanceMeetingModalID(PayLoadData.MeetingID);
          //     let Data = { MeetingID: Number(PayLoadData.MeetingID) };
          //     dispatch(
          //       GetMeetingStatusDataAPI(
          //         navigate,
          //         t,
          //         Data,
          //         setEditorRole,
          //         true,
          //         setViewAdvanceMeetingModal,
          //         1,
          //         setVideoTalk,
          //       ),
          //     );
          //   } else {
          //     navigate("/Diskus/Meeting");
          //     localStorage.setItem(
          //       "NotificationClickPollID",
          //       PayLoadData.PollID,
          //     );
          //     localStorage.setItem("AdvanceMeetingOperations", true);
          //     localStorage.setItem(
          //       "NotificationAdvanceMeetingID",
          //       PayLoadData.MeetingID,
          //     );
          //     localStorage.setItem("meetingTitle", PayLoadData.MeetingTitle);
          //     //set Local storage flag for identification for polls
          //     localStorage.setItem("viewadvanceMeetingPolls", true);
          //     setAdvanceMeetingModalID(PayLoadData.MeetingID);
          //     let Data = { MeetingID: Number(PayLoadData.MeetingID) };
          //     dispatch(
          //       GetMeetingStatusDataAPI(
          //         navigate,
          //         t,
          //         Data,
          //         setEditorRole,
          //         false,
          //         false,
          //         1,
          //         setVideoTalk,
          //       ),
          //     );
          //   }
          // }
        } else if (NotificationData.notificationActionID === 46) {
          //For Voter Voted on His POll from main poll
          if (currentURL.includes("/Diskus/polling")) {
            let userID = localStorage.getItem("userID");
            let data = {
              PollID: Number(PayLoadData.PollID),
              UserID: parseInt(userID),
            };
            dispatch(getPollsByPollIdApi(navigate, data, 3, t));
          } else {
            //Notification for Poll has been Created submit your response
            navigate("/Diskus/polling");
            let userID = localStorage.getItem("userID");
            let data = {
              PollID: Number(PayLoadData.PollID),
              UserID: parseInt(userID),
            };
            dispatch(getPollsByPollIdApi(navigate, data, 3, t));
          }
        } else if (NotificationData.notificationActionID === 47) {
          //For participant has Give Vote on a Poll inside advance meeting
          // if (isMeeting && polls) {
          //   return;
          // } else {
          //   if (currentURL.includes("/Diskus/Meeting")) {
          //     localStorage.setItem("AdvanceMeetingOperations", true);
          //     localStorage.setItem(
          //       "NotificationAdvanceMeetingID",
          //       PayLoadData.MeetingID,
          //     );
          //     localStorage.setItem("meetingTitle", PayLoadData.MeetingTitle);
          //     localStorage.setItem(
          //       "NotificationClickPollID",
          //       PayLoadData.PollID,
          //     );
          //     //set Local storage flag for identification for polls
          //     localStorage.setItem("viewadvanceMeetingPolls", true);
          //     setAdvanceMeetingModalID(PayLoadData.MeetingID);
          //     let Data = { MeetingID: Number(PayLoadData.MeetingID) };
          //     dispatch(
          //       GetMeetingStatusDataAPI(
          //         navigate,
          //         t,
          //         Data,
          //         setEditorRole,
          //         true,
          //         setViewAdvanceMeetingModal,
          //         1,
          //         setVideoTalk,
          //       ),
          //     );
          //   } else {
          //     navigate("/Diskus/Meeting");
          //     localStorage.setItem(
          //       "NotificationClickPollID",
          //       PayLoadData.PollID,
          //     );
          //     localStorage.setItem("AdvanceMeetingOperations", true);
          //     localStorage.setItem(
          //       "NotificationAdvanceMeetingID",
          //       PayLoadData.MeetingID,
          //     );
          //     localStorage.setItem("meetingTitle", PayLoadData.MeetingTitle);
          //     //set Local storage flag for identification for polls
          //     localStorage.setItem("viewadvanceMeetingPolls", true);
          //     setAdvanceMeetingModalID(PayLoadData.MeetingID);
          //     let Data = { MeetingID: Number(PayLoadData.MeetingID) };
          //     dispatch(
          //       GetMeetingStatusDataAPI(
          //         navigate,
          //         t,
          //         Data,
          //         setEditorRole,
          //         false,
          //         false,
          //         1,
          //         setVideoTalk,
          //       ),
          //     );
          //   }
          // }
        } else if (NotificationData.notificationActionID === 48) {
          //Send Response Date Has been Passed
          //Notification that Proposed Meeting Date Organizer work

          await routeMeetingTypeNotification(
            PayLoadData,
            MeetingProposedForOrganizerProposed,
            "MeetingListing",
          );
          // if (currentURL.includes("/Diskus/Meeting")) {
          //   localStorage.setItem("ProposedMeetingOrganizer", true);
          //   localStorage.setItem(
          //     "ProposedMeetingOrganizerMeetingID",
          //     PayLoadData.MeetingID,
          //   );
          //   let Data = { MeetingID: Number(PayLoadData.MeetingID) };
          //   dispatch(
          //     GetMeetingStatusDataAPI(
          //       navigate,
          //       t,
          //       Data,
          //       setEditorRole,
          //       false,
          //       false,
          //       2,
          //       setVideoTalk,
          //     ),
          //   );
          // } else {
          //   //Call Status API to see what is the status of the meeting eighter proposed or published
          //   navigate("/Diskus/Meeting");
          //   localStorage.setItem("ProposedMeetingOrganizer", true);
          //   localStorage.setItem(
          //     "ProposedMeetingOrganizerMeetingID",
          //     PayLoadData.MeetingID,
          //   );
          //   let Data = { MeetingID: Number(PayLoadData.MeetingID) };
          //   dispatch(GetMeetingStatusDataAPI(navigate, t, Data));
          // }
        } else if (NotificationData.notificationActionID === 49) {
          await routeMeetingTypeNotification(
            PayLoadData,
            ViewMeetingDetails,
            "meetingTask",
          );
          //Assigned You a Task in the Meeting
          // if (currentURL.includes("/Diskus/Meeting")) {
          //   localStorage.setItem("AdvanceMeetingOperations", true);
          //   localStorage.setItem(
          //     "NotificationAdvanceMeetingID",
          //     PayLoadData.MeetingID,
          //   );
          //   localStorage.setItem("viewadvanceMeetingTask", true);
          //   localStorage.setItem("meetingTitle", PayLoadData.MeetingTitle);
          //   localStorage.setItem("NotificationClickTaskID", PayLoadData.TaskID);
          //   setAdvanceMeetingModalID(PayLoadData.MeetingID);
          //   let Data = { MeetingID: Number(PayLoadData.MeetingID) };
          //   dispatch(
          //     GetMeetingStatusDataAPI(
          //       navigate,
          //       t,
          //       Data,
          //       setEditorRole,
          //       true,
          //       setViewAdvanceMeetingModal,
          //       1,
          //       setVideoTalk,
          //     ),
          //   );
          // } else {
          //   navigate("/Diskus/Meeting");
          //   localStorage.setItem("AdvanceMeetingOperations", true);
          //   localStorage.setItem(
          //     "NotificationAdvanceMeetingID",
          //     PayLoadData.MeetingID,
          //   );
          //   localStorage.setItem("viewadvanceMeetingTask", true);
          //   localStorage.setItem("meetingTitle", PayLoadData.MeetingTitle);
          //   localStorage.setItem("NotificationClickTaskID", PayLoadData.TaskID);
          //   setAdvanceMeetingModalID(PayLoadData.MeetingID);
          //   let Data = { MeetingID: Number(PayLoadData.MeetingID) };
          //   dispatch(
          //     GetMeetingStatusDataAPI(
          //       navigate,
          //       t,
          //       Data,
          //       setEditorRole,
          //       false,
          //       false,
          //       1,
          //       setVideoTalk,
          //     ),
          //   );
          // }
        } else if (NotificationData.notificationActionID === 50) {
          // Voter Changes His Vote
          if (currentURL.includes("/Diskus/resolution")) {
            dispatch(
              getResolutionResult(
                navigate,
                Number(PayLoadData.Resolution_ID),
                t,
                setResultresolution,
              ),
            );
          } else {
            //Notification for Added as Voter in the resolution
            navigate("/Diskus/resolution");
            dispatch(
              getResolutionResult(
                navigate,
                Number(PayLoadData.Resolution_ID),
                t,
                setResultresolution,
              ),
            );
          }
        } else if (NotificationData.notificationActionID === 51) {
          // Deleted Main POll
          navigate("/Diskus/polling");
        } else if (
          [69, 70, 71, 72, 73].includes(NotificationData.notificationActionID)
        ) {
          // Task deadline reminders — 69:15-day, 70:7-day, 71:1-day,
          // 72:due-today, 73:overdue. Same click behavior for all five,
          // branching only on whether the task belongs to a Compliance
          // checklist (complianceID present) or a plain ToDoList task.
          if (PayLoadData.complianceID) {
            setComplianceViewMode("forMe");
            setMainComplianceTabs(3); // TAB.FOR_ME
            setViewComplianceDetailsTab(2); // Tasks tab
            setDeepLinkTaskId(PayLoadData.TaskID);
            dispatch(
              ViewComplianceDetailsByViewTypeAPI(
                navigate,
                { complianceId: PayLoadData.complianceID, viewType: 2 },
                t,
                2,
                setComplianceAddEditViewState,
                setCreateEditComplaince,
                setShowViewCompliance,
              ),
            );
            navigate("/Diskus/compliance");
          } else {
            localStorage.setItem("webNotificationTaskId", PayLoadData.TaskID);

            navigate("/Diskus/todolist", {
              state: {
                taskId: PayLoadData.TaskID,
              },
            });
          }
        } else if (NotificationData.notificationActionID === 74) {
          await routeMeetingTypeNotification(
            PayLoadData,
            ViewMeetingDetails,
            "DeleteMeeting",
          );
        }
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <section className={styles["WebNotificationOuterBox"]}>
      <Row className='mt-2'>
        {groupedNotifications.today.length > 0 && (
          <Col lg={12} md={12} sm={12}>
            <span className={styles["NotificationCategories"]}>
              {t("Today")}
            </span>
          </Col>
        )}
      </Row>
      <Row>
        <Col lg={12}>
          <InfiniteScroll
            dataLength={webNotificationData.length}
            next={fetchNotifications}
            hasMore={webNotificationData.length < totalCountNotification}
            loader={
              WebNotificaitonLoader && (
                <Row>
                  <Col
                    sm={12}
                    md={12}
                    lg={12}
                    className='d-flex justify-content-center my-3'>
                    <Spin indicator={antIcon} />
                  </Col>
                </Row>
              )
            }
            height='50vh'
            style={{ overflowX: "hidden" }}>
            {/* Render "Today" Notifications */}
            {groupedNotifications.today.length > 0 &&
              groupedNotifications.today
                .slice() // Create a shallow copy to avoid mutating the original array
                .sort((a, b) => {
                  // Extract the time (last 6 digits) from `sentDateTime` and compare
                  const timeA = parseInt(a.sentDateTime.slice(-6), 10);
                  const timeB = parseInt(b.sentDateTime.slice(-6), 10);
                  return timeB - timeA; // Sort in descending order
                })
                .map((data, index) => (
                  <Row
                    key={data.notificationID || `notification-today-${index}`}
                    className={
                      data.isRead
                        ? styles["BackGroundreadNotifications"]
                        : styles["BackGroundUnreadNotifications"]
                    }
                    onClick={() => HandleClickNotfication(data)}>
                    <Col lg={12} md={12} sm={12}>
                      <WebNotificationCard
                        NotificationMessege={JSON.parse(data.payloadData)}
                        NotificationTime={data.sentDateTime}
                        index={data.notificationID || index}
                        data={data}
                        length={groupedNotifications.today.length}
                        NotificaitonID={data.notificationActionID}
                      />
                    </Col>
                  </Row>
                ))}

            {/* Render "Previous" Header and Notifications */}
            {groupedNotifications.previous.length > 0 && (
              <>
                <Row>
                  <Col lg={12} md={12} sm={12}>
                    <span className={styles["NotificationCategories"]}>
                      {t("Previous")}
                    </span>
                  </Col>
                </Row>
                {groupedNotifications.previous.map((data, index) => (
                  <Row
                    key={
                      data.notificationID || `notification-previous-${index}`
                    }
                    className={
                      data.isRead
                        ? styles["BackGroundreadNotifications"]
                        : styles["BackGroundUnreadNotifications"]
                    }
                    onClick={() => HandleClickNotfication(data)}>
                    <Col lg={12} md={12} sm={12}>
                      <WebNotificationCard
                        NotificationMessege={JSON.parse(data.payloadData)}
                        NotificationTime={data.sentDateTime}
                        index={index}
                        length={groupedNotifications.previous.length}
                        NotificaitonID={data.notificationActionID}
                        data={data}
                      />
                    </Col>
                  </Row>
                ))}
              </>
            )}

            {/* No Notifications */}
            {webNotificationData.length === 0 && (
              <Row>
                <Col lg={12} md={12} sm={12} className={styles["TopMargin"]}>
                  <div className='d-flex flex-column flex-wrap justify-content-center align-items-center'>
                    <img
                      src={BellIconNotificationEmptyState}
                      width='155.35px'
                      height='111px'
                      alt=''
                    />
                    <span className={styles["NotificationEmptyState"]}>
                      {t("You-have-no-notifications")}
                    </span>
                  </div>
                </Col>
              </Row>
            )}
          </InfiniteScroll>
        </Col>
      </Row>
    </section>
  );
};

export default WebNotfication;
