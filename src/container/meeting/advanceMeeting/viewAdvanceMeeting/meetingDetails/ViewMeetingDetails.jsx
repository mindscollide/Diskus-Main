import React, { useEffect, useState } from "react";
import { isVideoIconStateStuck } from "@/commen/functions/videoIconState";
import styles from "./ViewMeetingDetails.module.css";
import { useTranslation } from "react-i18next";
import { Col, Row, Container } from "react-bootstrap";
import {
  Button,
  Notification,
  Modal,
} from "../../../../../components/elements";
import Messegeblue from "../../../../../assets/images/blue Messege.svg";
import CopyLinkBtn from "../../../../../assets/images/CopyLink_Image.png";
import { useDispatch } from "react-redux";
import {
  cleareAllState,
  CleareMessegeNewMeeting,
  viewMeetingFlag,
} from "../../../../../store/actions/NewMeetingActions";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  resolutionResultTable,
  forRecentActivity,
} from "../../../../../commen/functions/date_formater";
import {
  GetAllUsers,
  GetAllUserChats,
  GetGroupMessages,
  activeChat,
  GetAllUsersGroupsRoomsList,
} from "@/store/actions/Talk_action";
import {
  recentChatFlag,
  headerShowHideStatus,
  footerShowHideStatus,
  createShoutAllScreen,
  addNewChatScreen,
  footerActionStatus,
  createGroupScreen,
  chatBoxActiveFlag,
  activeChatBoxGS,
} from "@/store/actions/Talk_Feature_actions";
import CancelButtonModal from "./CancelButtonModal/CancelButtonModal";
import moment from "moment";
import { FetchMeetingURLApi } from "@/store/actions/NewMeetingActions";
import { setViewTab } from "@/store/actions/ModalStates_actions";
import {
  callRequestReceivedMQTT,
  LeaveCall,
} from "@/store/actions/VideoMain_actions";
import {
  normalizeVideoPanelFlag,
  videoChatPanel,
  maximizeVideoPanelFlag,
  minimizeVideoPanelFlag,
  leaveCallModal,
  participantPopup,
  maxParticipantVideoCallPanel,
  nonMeetingVideoGlobalModal,
  videoIconOrButtonState,
  participantVideoButtonState,
  clearMessegesVideoFeature,
  getParticipantMeetingJoinMainApi,
  disableZoomBeforeJoinSession,
} from "@/store/actions/VideoFeature_actions";
import {
  ClearResponseMessageGuest,
  getMeetingGuestVideoMainApi,
} from "@/store/actions/Guest_Video";

import EndMeetingConfirmationModal from "@/container/meeting/commonComponents/EndMeetingConfirmationModal/EndMeetingConfirmationModal.jsx";
import { useMeetingContext } from "@/context/MeetingContext";
import { useCallback } from "react";
import useSnackbar from "../../../../../components/elements/snack_bar/useSnackbar";
import MaxHostVideoCallComponent from "../../../commonComponents/meetingVideoCall/maxHostVideoCallComponent/MaxHostVideoCallComponent";
import NormalHostVideoCallComponent from "../../../commonComponents/meetingVideoCall/normalHostVideoCallComponent/NormalHostVideoCallComponent";
import MaxParticipantVideoDeniedComponent from "../../../commonComponents/meetingVideoCall/maxParticipantVideoDeniedComponent/maxParticipantVideoDeniedComponent";
import MaxParticipantVideoRemovedComponent from "../../../commonComponents/meetingVideoCall/maxParticipantVideoRemovedComponent/maxParticipantVideoRemovedComponent";
import NormalParticipantVideoComponent from "../../../commonComponents/meetingVideoCall/normalParticipantVideoComponent/NormalParticipantVideoComponent";
import NonMeetingVideoModal from "../nonMeetingVideoModal/NonMeetingVideoModal";
import {
  getMeetingDetailsByMeetingIdApi,
  UpdateMeetingStatusApi,
} from "../../../../../store/actions/NewMeeting2.actions";
import { HIDE_VIDEO } from "../../../../../commen/featureFlags";
// styles of classes used below that live in plain .css files (not CSS modules): without these imports a lazily loaded page loses them in production
import "../../../../../components/layout/talk/videoCallScreen/videoCallHeader/videoCallHeader.css";

const ViewMeetingDetails = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    setEndMeetingConfirmationModal,
    endMeetingConfirmationModal,
    editorRole,
    setEditorRole,
    setViewAdvanceMeetingModal,
    advanceMeetingModalID,
    setAdvanceMeetingModalID,
    setDataroomMapFolderId,
    handleCloseMeeting,
  } = useMeetingContext();

  const { meetingID, meetingTitle, mapFolderId } = useSelector(
    (state) => state.NewMeetingreducer.currentMeetingInfo,
  );

  const presenterViewFlag = useSelector(
    (state) => state.videoFeatureReducer.presenterViewFlag,
  );

  const presenterViewHostFlag = useSelector(
    (state) => state.videoFeatureReducer.presenterViewHostFlag,
  );

  const presenterViewJoinFlag = useSelector(
    (state) => state.videoFeatureReducer.presenterViewJoinFlag,
  );

  // Same "is a presentation running for THIS meeting" check AgendaViewer uses
  // for its video icon: presenterViewFlag only covers people already in the
  // presentation, activePresentationMeetingID covers everyone else too
  // (set on MEETING_PRESENTATION_STARTED, cleared on STOPPED).
  const presenterMeetingId = useSelector(
    (state) => state.videoFeatureReducer.presenterMeetingId,
  );
  const activePresentationMeetingID = useSelector(
    (state) => state.videoFeatureReducer.activePresentationMeetingID,
  );
  const thisPageMeetingID = Number(
    advanceMeetingModalID === "0" ||
      advanceMeetingModalID === 0 ||
      advanceMeetingModalID === null ||
      advanceMeetingModalID === undefined
      ? meetingID
      : advanceMeetingModalID,
  );
  const isPresentationForThisMeeting =
    (presenterViewFlag && Number(presenterMeetingId) === thisPageMeetingID) ||
    (activePresentationMeetingID !== null &&
      Number(activePresentationMeetingID) === thisPageMeetingID);

  const getAllMeetingDetails = useSelector(
    (state) => state.NewMeetingreducer.getAllMeetingDetails,
  );

  const ResponseMessage = useSelector(
    (state) => state.NewMeetingreducer.ResponseMessage,
  );

  const AllUserChats = useSelector((state) => state.talkStateData.AllUserChats);

  const MaximizeHostVideoFlag = useSelector(
    (state) => state.videoFeatureReducer.MaximizeHostVideoFlag,
  );

  const NormalHostVideoFlag = useSelector(
    (state) => state.videoFeatureReducer.NormalHostVideoFlag,
  );

  const maximizeParticipantVideoFlag = useSelector(
    (state) => state.videoFeatureReducer.maximizeParticipantVideoFlag,
  );

  const normalParticipantVideoFlag = useSelector(
    (state) => state.videoFeatureReducer.normalParticipantVideoFlag,
  );

  const maxParticipantVideoDeniedFlag = useSelector(
    (state) => state.videoFeatureReducer.maxParticipantVideoDeniedFlag,
  );

  const maxParticipantVideoRemovedFlag = useSelector(
    (state) => state.videoFeatureReducer.maxParticipantVideoRemovedFlag,
  );

  const enableDisableVideoState = useSelector(
    (state) => state.videoFeatureReducer.enableDisableVideoState,
  );

  const AgendaVideoResponseMessage = useSelector(
    (state) => state.videoFeatureReducer.ResponseMessage,
  );

  // FOr Participant Enable and Disable check Video Icon
  const participantEnableVideoState = useSelector(
    (state) => state.videoFeatureReducer.participantEnableVideoState,
  );

  //For Non Video MEeting Modal
  const nonMeetingVideo = useSelector(
    (state) => state.videoFeatureReducer.nonMeetingVideo,
  );

  // For cancel with no modal Open
  let userID = localStorage.getItem("userID");
  let meetingpageRow = localStorage.getItem("MeetingPageRows");
  let meetingPageCurrent = localStorage.getItem("MeetingPageCurrent");
  let currentView = localStorage.getItem("MeetingCurrentView");
  let currentUserID = Number(localStorage.getItem("userID"));
  let currentOrganization = Number(localStorage.getItem("organizationID"));
  let currentMeetingID = Number(localStorage.getItem("currentMeetingID"));
  let currentMeetingVideoURL = localStorage.getItem("videoCallURL");
  let initiateRoomID = localStorage.getItem("initiateCallRoomID");
  let currentCallType = Number(localStorage.getItem("CallType"));
  let callTypeID = Number(localStorage.getItem("callTypeID"));
  let callerID = Number(localStorage.getItem("callerID"));

  const [talkGroupID, setTalkGroupID] = useState(0);

  const [rows, setRows] = useState([
    {
      selectedOption: "",
      dateForView: "",
      startDate: "",
      startTime: "",
      endDate: "",
      endTime: "",
    },
  ]);

  const [cancelModalView, setCancelModalView] = useState(false);

  const [meetingStatus, setMeetingStatus] = useState(0);

  const [initiateVideoModalOto, setInitiateVideoModalOto] = useState(false);

  const [viewFlag, setViewFlag] = useState(false);

  //For Custom language datepicker
  const [show, SnackBar] = useSnackbar();

  const [meetingDetails, setMeetingDetailsData] = useState({
    MeetingTitle: "",
    MeetingType: 0,
    Location: "",
    Description: "",
    Link: "",
    ReminderFrequency: {
      value: 0,
      label: "",
    },
    ReminderFrequencyTwo: {
      value: 0,
      label: "",
    },
    ReminderFrequencyThree: {
      value: 0,
      label: "",
    },
    Notes: "",
    groupChat: false,
    AllowRSPV: false,
    NotifyMeetingOrganizer: false,
    RecurringOptions: {
      value: 0,
      label: "",
    },
    IsVideoCall: false,
    TalkGroupID: 0,
  });

  const callApiOnComponentMount = async () => {
    //Notification if Published Advance meeting is Triggered
    if (JSON.parse(localStorage.getItem("AdvanceMeetingOperations")) === true) {
      let AdvanceNotificationClickMeetingID = localStorage.getItem(
        "NotificationAdvanceMeetingID",
      );
      let Data = {
        MeetingID:
          meetingID === "0" ||
          meetingID === 0 ||
          meetingID === null ||
          meetingID === undefined
            ? Number(AdvanceNotificationClickMeetingID)
            : Number(meetingID),
      };
      await dispatch(
        getMeetingDetailsByMeetingIdApi(
          navigate,
          t,
          Data,
          "ViewMeetingFromTitle",
          {},
          // true,
          // setAdvanceMeetingModalID,
          // setViewAdvanceMeetingModal,
          // setDataroomMapFolderId,
        ),
      );
      dispatch(
        GetAllUserChats(
          navigate,
          parseInt(currentUserID),
          parseInt(currentOrganization),
          t,
        ),
      );
    } else {
      let Data = {
        MeetingID:
          meetingID === "0" ||
          meetingID === 0 ||
          meetingID === null ||
          meetingID === undefined
            ? 0
            : Number(meetingID),
      };
      await dispatch(
        getMeetingDetailsByMeetingIdApi(
          navigate,
          t,
          Data,
          "ViewMeetingFromTitle",
          {},
          // true,
          // setAdvanceMeetingModalID,
          // setViewAdvanceMeetingModal,
          // setDataroomMapFolderId,
        ),
      );
      dispatch(
        GetAllUserChats(
          navigate,
          parseInt(currentUserID),
          parseInt(currentOrganization),
          t,
        ),
      );
    }
  };

  useEffect(() => {
    callApiOnComponentMount();
    return () => {
      setMeetingDetailsData({
        MeetingTitle: "",
        MeetingType: 0,
        Location: "",
        Description: "",
        Link: "",
        ReminderFrequency: {
          value: 0,
          label: "",
        },
        ReminderFrequencyTwo: {
          value: 0,
          label: "",
        },
        ReminderFrequencyThree: {
          value: 0,
          label: "",
        },
        Notes: "",
        groupChat: false,
        AllowRSPV: false,
        NotifyMeetingOrganizer: false,
        RecurringOptions: {
          value: 0,
          label: "",
        },
        IsVideoCall: false,
        TalkGroupID: 0,
      });
      dispatch(cleareAllState());
      dispatch(viewMeetingFlag(false));
    };
  }, []);

  const handleUpdateNext = () => {
    if (editorRole.role === "Participant") {
      dispatch(setViewTab("agendaViewer"));
    } else if (editorRole.role === "Agenda Contributor") {
      dispatch(setViewTab("agenda"));
    } else {
      dispatch(setViewTab("organizers"));
    }
  };

  //Fetching All Saved Data
  useEffect(() => {
    try {
      if (getAllMeetingDetails !== null && getAllMeetingDetails !== undefined) {
        let MeetingData = getAllMeetingDetails.advanceMeetingDetails;
        localStorage.setItem("meetingTitle", MeetingData.meetingTitle);
        localStorage.setItem(
          "isMinutePublished",
          MeetingData.isMinutePublished,
        );
        let getmeetingDates = MeetingData.meetingDates;
        let getmeetingRecurrance = MeetingData.meetingRecurrance;
        let getmeetingReminders = MeetingData.meetingReminders;
        let getmeetingStatus = MeetingData.meetingStatus.status;
        //
        setMeetingStatus(Number(getmeetingStatus));
        let getmeetingType = MeetingData.meetingType;
        setMeetingDetailsData({
          MeetingTitle: MeetingData.meetingTitle,
          MeetingType: {
            PK_MTID: getmeetingType.pK_MTID,
            Type: getmeetingType.type,
          },
          Location: MeetingData.location,
          Description: MeetingData.description,
          Link: MeetingData.videoCallURl,
          ReminderFrequency: {
            value:
              getmeetingReminders[0] !== undefined
                ? getmeetingReminders[0]?.pK_MRID
                : 0,
            label:
              getmeetingReminders[0] !== undefined
                ? getmeetingReminders[0]?.description
                : "",
          },
          ReminderFrequencyTwo: {
            value:
              getmeetingReminders[1] !== undefined
                ? getmeetingReminders[1]?.pK_MRID
                : 0,
            label:
              getmeetingReminders[1] !== undefined
                ? getmeetingReminders[1]?.description
                : "",
          },
          ReminderFrequencyThree: {
            value:
              getmeetingReminders[2] !== undefined
                ? getmeetingReminders[2]?.pK_MRID
                : 0,
            label:
              getmeetingReminders[2] !== undefined
                ? getmeetingReminders[2]?.description
                : "",
          },
          Notes: MeetingData.notes,
          groupChat: MeetingData.isTalkGroup,
          AllowRSPV: MeetingData.allowRSVP,
          NotifyMeetingOrganizer: MeetingData.notifyAdminOnRSVP,
          RecurringOptions: {
            value: getmeetingRecurrance.recurranceID,
            label: getmeetingRecurrance.recurrance,
          },
          IsVideoCall: MeetingData.isVideo,
          TalkGroupID: MeetingData.talkGroupID,
        });
        let newDateTimeData = [];
        if (
          getmeetingDates !== null &&
          getmeetingDates !== undefined &&
          getmeetingDates.length > 0
        ) {
          getmeetingDates.forEach((data, index) => {
            newDateTimeData.push({
              selectedOption: data.meetingDate,
              startDate: data.startTime,
              endDate: data.endTime,
              endTime: resolutionResultTable(data.meetingDate + data.endTime),
              startTime: resolutionResultTable(
                data.meetingDate + data.startTime,
              ),
              dateForView: resolutionResultTable(
                data.meetingDate + data.startTime,
              ),
            });
          });
        }
        setRows(newDateTimeData);
      }
    } catch (error) {
      console.error(
        "src/container/meeting/advanceMeeting/viewAdvanceMeeting/meetingDetails/ViewMeetingDetails.js:",
        error,
      );
    }
  }, [getAllMeetingDetails]);

  const leaveCallHost = () => {
    let Data = {
      OrganizationID: currentOrganization,
      RoomID: initiateRoomID,
      IsCaller: true,
      CallTypeID: currentCallType,
    };

    dispatch(LeaveCall(Data, navigate, t));
    let Data2 = {
      VideoCallURL: currentMeetingVideoURL,
    };
    dispatch(
      FetchMeetingURLApi(
        Data2,
        navigate,
        t,
        currentUserID,
        currentOrganization,
        0,
        meetingDetails.MeetingTitle,
        meetingID,
      ),
    );
    localStorage.setItem("meetingTitle", meetingDetails.MeetingTitle);
    const emptyArray = [];
    localStorage.setItem("callerStatusObject", JSON.stringify(emptyArray));
    dispatch(normalizeVideoPanelFlag(true));
    dispatch(maximizeVideoPanelFlag(false));
    dispatch(minimizeVideoPanelFlag(false));
    dispatch(leaveCallModal(false));
    setInitiateVideoModalOto(false);
    dispatch(participantPopup(false));
    // localStorage.setItem("activeCall", true);

    localStorage.setItem("activeCall", false);
    sessionStorage.setItem("activeCallSessionforOtoandGroup", false);

    localStorage.setItem("callerID", 0);
    localStorage.setItem("recipentCalledID", 0);
    dispatch(callRequestReceivedMQTT({}, ""));
    dispatch(videoChatPanel(false));
    localStorage.setItem("isMeetingVideo", true);
  };

  const leaveCallParticipant = () => {
    let roomID = localStorage.getItem("acceptedRoomID");
    let Data = {
      OrganizationID: currentOrganization,
      RoomID: roomID,
      IsCaller: false,
      CallTypeID: callTypeID,
    };

    dispatch(LeaveCall(Data, navigate, t));
    let Data2 = {
      VideoCallURL: currentMeetingVideoURL,
    };
    dispatch(
      FetchMeetingURLApi(
        Data2,
        navigate,
        t,
        currentUserID,
        currentOrganization,
        0,
        meetingDetails.MeetingTitle,
        meetingID,
      ),
    );
    localStorage.setItem("meetingTitle", meetingDetails.MeetingTitle);
    const emptyArray = [];
    localStorage.setItem("callerStatusObject", JSON.stringify(emptyArray));
    dispatch(normalizeVideoPanelFlag(true));
    dispatch(maximizeVideoPanelFlag(false));
    dispatch(minimizeVideoPanelFlag(false));
    dispatch(leaveCallModal(false));
    setInitiateVideoModalOto(false);
    dispatch(participantPopup(false));
    localStorage.setItem("CallType", 0);
    // localStorage.setItem("activeCall", true);

    localStorage.setItem("activeCall", false);
    sessionStorage.setItem("activeCallSessionforOtoandGroup", false);

    dispatch(callRequestReceivedMQTT({}, ""));
    dispatch(videoChatPanel(false));
    localStorage.setItem("isMeetingVideo", true);
  };

  const joinMeetingCall = () => {
    let isMeetingVideoHostCheck = JSON.parse(
      localStorage.getItem("isMeetingVideoHostCheck"),
    );
    let nonMeetingCheck = JSON.parse(
      sessionStorage.getItem("NonMeetingVideoCall"),
    );
    dispatch(disableZoomBeforeJoinSession(true));

    // Orgainzer  = 10 ,Participant = 2 , Agenda Contributor = 3,

    if (nonMeetingCheck) {
      dispatch(nonMeetingVideoGlobalModal(true));
    } else {
      if (!isMeetingVideoHostCheck) {
        dispatch(participantVideoButtonState(true));
        // Jab ParticipantEnableVideoState False hoga tab maxParticipantVideoPanel open hoga
        if (
          !participantEnableVideoState ||
          isVideoIconStateStuck(participantEnableVideoState)
        ) {
          dispatch(maxParticipantVideoCallPanel(true));
        }
      } else {
        localStorage.setItem("isMeetingVideoHostCheck", true);
        dispatch(videoIconOrButtonState(true));
        if (
          !enableDisableVideoState ||
          isVideoIconStateStuck(enableDisableVideoState)
        ) {
          let data = {
            MeetingId: Number(currentMeetingID),
            VideoCallURL: String(currentMeetingVideoURL),
            IsMuted: false,
            HideVideo: false,
            isHost: true,
          };
          dispatch(getParticipantMeetingJoinMainApi(navigate, t, data));
        } else {
        }
      }
    }
  };

  const copyToClipboardd = () => {
    let MeetingData = getAllMeetingDetails.advanceMeetingDetails;
    if (MeetingData.isVideo === true) {
      let data = {
        MeetingId: Number(meetingID),
      };
      dispatch(getMeetingGuestVideoMainApi(navigate, t, data));
    }
    show(t("Link-copied"), "success");
  };

  // const groupChatInitiation = (data) => {
  //   if (
  //     data.TalkGroupID !== 0 &&
  //     AllUserChats.AllUserChatsData !== undefined &&
  //     AllUserChats.AllUserChatsData !== null &&
  //     AllUserChats.AllUserChatsData.length !== 0
  //   ) {
  //     dispatch(createShoutAllScreen(false));
  //     dispatch(addNewChatScreen(false));
  //     dispatch(footerActionStatus(false));
  //     dispatch(createGroupScreen(false));
  //     dispatch(chatBoxActiveFlag(false));
  //     dispatch(recentChatFlag(true));
  //     dispatch(activeChatBoxGS(true));
  //     dispatch(chatBoxActiveFlag(true));
  //     dispatch(headerShowHideStatus(true));
  //     dispatch(footerShowHideStatus(true));
  //     let chatGroupData = {
  //       UserID: parseInt(userID),
  //       ChannelID: currentOrganization,
  //       GroupID: data.TalkGroupID,
  //       NumberOfMessages: 50,
  //       OffsetMessage: 0,
  //     };
  //     dispatch(GetGroupMessages(navigate, chatGroupData, t));
  //     dispatch(GetAllUsers(navigate, parseInt(userID), currentOrganization, t));

  //     let allChatMessages = AllUserChats.AllUserChatsData.allMessages;
  //     const foundRecord = allChatMessages.find(
  //       (item) => item.id === data.TalkGroupID
  //     );
  //     if (foundRecord) {
  //       dispatch(activeChat(foundRecord));
  //     }
  //     localStorage.setItem("activeOtoChatID", data.TalkGroupID);
  //   }
  // };
  const groupChatInitiation = async (data) => {
    if (data.TalkGroupID !== 0) {
      await dispatch(createShoutAllScreen(false));
      await dispatch(addNewChatScreen(false));
      await dispatch(footerActionStatus(false));
      await dispatch(createGroupScreen(false));
      await dispatch(recentChatFlag(true));
      await dispatch(activeChatBoxGS(true));
      await dispatch(headerShowHideStatus(true));
      await dispatch(footerShowHideStatus(true));
      setTalkGroupID(data.TalkGroupID);
      let currentUserId = localStorage.getItem("userID");
      let currentOrganizationId = localStorage.getItem("organizationID");
      let chatGroupData = {
        UserID: parseInt(currentUserId),
        ChannelID: currentOrganizationId,
        GroupID: data.TalkGroupID,
        NumberOfMessages: 50,
        OffsetMessage: 0,
      };
      await dispatch(
        GetAllUserChats(
          navigate,
          parseInt(currentUserId),
          parseInt(currentOrganizationId),
          t,
        ),
      );
      await dispatch(GetGroupMessages(navigate, chatGroupData, t));
      await dispatch(
        GetAllUsers(
          navigate,
          parseInt(currentUserId),
          parseInt(currentOrganizationId),
          t,
        ),
      );
      await dispatch(
        GetAllUsersGroupsRoomsList(
          navigate,
          parseInt(currentUserId),
          parseInt(currentOrganizationId),
          t,
        ),
      );
    }
  };

  useEffect(() => {
    if (
      AllUserChats?.AllUserChatsData !== null &&
      AllUserChats?.AllUserChatsData !== undefined &&
      Object.keys(AllUserChats?.AllUserChatsData).length > 0 &&
      talkGroupID !== 0
    ) {
      let allChatMessages = AllUserChats?.AllUserChatsData;
      const foundRecord = allChatMessages.allMessages.find(
        (item) => Number(item.id) === Number(talkGroupID),
      );
      if (foundRecord) {
        dispatch(chatBoxActiveFlag(true));
        localStorage.setItem("activeOtoChatID", talkGroupID);

        dispatch(activeChat(foundRecord));
      } else {
        show(t("Chat-not-found"), "error");
        localStorage.removeItem("activeOtoChatID");
        dispatch(chatBoxActiveFlag(false));
      }
      setTalkGroupID(0);
    }
  }, [AllUserChats.AllUserChatsData, talkGroupID]);

  const handleClickEndMeeting = useCallback(async () => {
    let requestData = {
      MeetingID: Number(meetingID),
      StatusID: 9,
    };
    dispatch(
      UpdateMeetingStatusApi(
        navigate,
        t,
        requestData,
        "EndMeetingFromMeetingDetailsModal",
        { setEndMeetingConfirmationModal },
      ),
    );

    localStorage.removeItem("NotificationAdvanceMeetingID");
    localStorage.removeItem("QuickMeetingCheckNotification");
    localStorage.removeItem("viewadvanceMeetingPolls");
    localStorage.removeItem("NotificationClickPollID");
    localStorage.removeItem("AdvanceMeetingOperations");
    localStorage.removeItem("NotificationClickTaskID");
    localStorage.removeItem("viewadvanceMeetingTask");
  }, [meetingID]);

  // to show message when join meeting Video Response comes 4
  useEffect(() => {
    if (AgendaVideoResponseMessage === t("Could-not-join-call")) {
      show(t("Could-not-join-call"), "Success");
      dispatch(clearMessegesVideoFeature(""));
    }
  }, [AgendaVideoResponseMessage]);

  return (
    <>
      <section>
        {meetingStatus === 10 && (
          <Row className='mt-3'>
            <Col lg={12} md={12} sm={12} className='d-flex justify-content-end'>
              {Number(editorRole.status) === 10 &&
              editorRole.role === "Organizer" ? (
                <>
                  <Button
                    text={t("End-meeting")}
                    className={styles["LeaveMeetinButton"]}
                    onClick={() => {
                      setEndMeetingConfirmationModal(true);
                    }}
                  />
                </>
              ) : null}
            </Col>
          </Row>
        )}

        <Row className='mt-4'>
          <Col
            lg={12}
            md={12}
            sm={12}
            className={styles["ScrollerMeeting_Active"]}>
            <Row className={meetingStatus === 10 ? "mt-4" : ""}>
              <Col lg={12} md={12} sm={12}>
                <span className={styles["Heading_Gray_meeting"]}>
                  {meetingDetails.MeetingType?.Type}{" "}
                  {meetingDetails.Location === "" ? "" : <>|</>}{" "}
                  {meetingDetails.Location}
                </span>
              </Col>
            </Row>
            <Row className='mt-2'>
              <Col lg={12} md={12} sm={12}>
                <span className={styles["MeetingTitle_Heading"]}>
                  {meetingDetails.MeetingTitle}
                </span>
              </Col>
            </Row>
            <Row className='mt-2'>
              <Col lg={12} md={12} sm={12}>
                <span className={styles["ParaGraph_SavedMeeting"]}>
                  {meetingDetails.Description}
                </span>
              </Col>
            </Row>
            <Row className='mt-3'>
              <Col lg={5} md={5} sm={5}>
                <Row className='mt-1'>
                  <Col lg={12} md={12} sm={12}>
                    <span className={styles["NOtes_heading"]}>
                      {t("Notes")}
                    </span>
                  </Col>
                </Row>
                <Row>
                  <Col lg={12} md={12} sm={12}>
                    <span className={styles["ParaGraph_SavedMeeting"]}>
                      {meetingDetails.Notes}
                    </span>
                  </Col>
                </Row>
                <Row className='mt-2'>
                  <Col lg={12} md={12} sm={12}>
                    <span className={styles["Scedule_OnHeading"]}>
                      {t("Scheduled-on")}
                    </span>
                  </Col>
                </Row>
                <Row>
                  {rows.length > 0 &&
                    rows.map((data, index) => {
                      if (
                        !data?.selectedOption ||
                        !data?.startDate ||
                        !data?.endDate
                      ) {
                        return null; // skip rendering until data is valid
                      }
                      let formattedStartDate1 = `${data.selectedOption}${data.startDate}`;
                      let formattedEndDate1 = `${data.selectedOption}${data.endDate}`;

                      const formattedStartDate =
                        forRecentActivity(formattedStartDate1);
                      const formattedEndDate =
                        forRecentActivity(formattedEndDate1);

                      if (!formattedStartDate || !formattedEndDate) {
                        return null;
                      }

                      const formattedStartedDate =
                        moment(formattedStartDate).format("hh:mm a");

                      const formattedEndedDate =
                        moment(formattedEndDate).format("hh:mm a");

                      const formattedDate =
                        moment(formattedEndDate).format("DD MMM YYYY");

                      return (
                        <Col key={index} lg={12} md={12} sm={12}>
                          {formattedStartedDate &&
                            formattedEndedDate &&
                            formattedDate && (
                              <span className={styles["ScheduledDateTime"]}>
                                {formattedStartedDate} - {formattedEndedDate},{" "}
                                {formattedDate}
                              </span>
                            )}
                        </Col>
                      );
                    })}
                </Row>
              </Col>
              <Col lg={7} md={7} sm={7}>
                <Row>
                  <Col
                    lg={12}
                    md={12}
                    sm={12}
                    className='d-flex align-items-center gap-1'>
                    {meetingDetails.groupChat && (
                      <img
                        src={Messegeblue}
                        height='20.44px'
                        width='25.68px'
                        alt=''
                        onClick={() => groupChatInitiation(meetingDetails)}
                        className='cursor-pointer mx-2'
                      />
                    )}
                    {meetingDetails.IsVideoCall && !HIDE_VIDEO && (
                      <>
                        <Button
                          icon={<img src={CopyLinkBtn} alt='' />}
                          text={t("Copy-invite-link")}
                          className={styles["CopyLinkButton"]}
                          onClick={() => copyToClipboardd()}
                          disableBtn={
                            Number(editorRole.status) === 10 || Number(editorRole.status) === 1
                              ? false
                              : true
                          }
                        />
                        {editorRole.status === "10" ||
                        editorRole.status === 10 ? (
                          <>
                            {" "}
                            {!MaximizeHostVideoFlag && !NormalHostVideoFlag && (
                              <Button
                                disableBtn={
                                  enableDisableVideoState ||
                                  participantEnableVideoState ||
                                  isPresentationForThisMeeting ||
                                  (presenterViewFlag &&
                                    (presenterViewJoinFlag ||
                                      presenterViewHostFlag))
                                    ? true
                                    : false
                                }
                                text={t("Join-video-call")}
                                className='JoinMeetingButton'
                                onClick={joinMeetingCall}
                              />
                            )}
                            {/* Max Component */}
                            {MaximizeHostVideoFlag && (
                              <MaxHostVideoCallComponent />
                            )}
                            {NormalHostVideoFlag && (
                              <NormalHostVideoCallComponent />
                            )}
                            {normalParticipantVideoFlag && (
                              <NormalParticipantVideoComponent />
                            )}
                            {maxParticipantVideoDeniedFlag && (
                              <MaxParticipantVideoDeniedComponent />
                            )}
                            {maxParticipantVideoRemovedFlag && (
                              <MaxParticipantVideoRemovedComponent />
                            )}
                          </>
                        ) : (
                          <>
                            <Button
                              text={t("Join-video-call")}
                              className={`${
                                styles["JoinMeetingButton"]
                              } ${"grayScaled"} `}
                            />
                          </>
                        )}
                      </>
                    )}
                  </Col>
                </Row>
                <Row className='mt-2'>
                  <Col lg={12} md={12} sm={12}>
                    <span className={styles["NOtes_heading"]}>{t("RSVP")}</span>
                  </Col>
                </Row>
                <Row>
                  <Col lg={12} md={12} sm={12}>
                    <span className={styles["RspvClassDetails"]}>
                      {meetingDetails.AllowRSPV
                        ? t("RSVP-allowed-and-notify")
                        : t("RSVP-not-allowed")}
                    </span>
                  </Col>
                </Row>
                <Row className='mt-3'>
                  <Col lg={6} md={6} sm={6}>
                    <Row className='mt-2'>
                      <Col lg={12} md={12} sm={12}>
                        <span className={styles["NOtes_heading"]}>
                          {t("Reminder-frequency")}
                        </span>
                      </Col>
                    </Row>
                    <Row>
                      {meetingDetails.ReminderFrequency && (
                        <Col lg={12} md={12} sm={12}>
                          <span className={styles["RspvClassDetails"]}>
                            {meetingDetails.ReminderFrequency.label}
                          </span>
                        </Col>
                      )}

                      {meetingDetails.ReminderFrequencyTwo && (
                        <Col lg={12} md={12} sm={12}>
                          <span className={styles["RspvClassDetails"]}>
                            {meetingDetails.ReminderFrequencyTwo.label}
                          </span>
                        </Col>
                      )}
                      {meetingDetails.ReminderFrequencyThree && (
                        <Col lg={12} md={12} sm={12}>
                          <span className={styles["RspvClassDetails"]}>
                            {meetingDetails.ReminderFrequencyThree.label}
                          </span>
                        </Col>
                      )}
                    </Row>
                  </Col>
                  <Col lg={6} md={6} sm={6}>
                    <Row className='mt-2'>
                      <Col lg={12} md={12} sm={12}>
                        <span className={styles["NOtes_heading"]}>
                          {t("Recurring")}
                        </span>
                      </Col>
                    </Row>
                    <Row>
                      <Col lg={12} md={12} sm={12}>
                        <span className={styles["ParaGraph_SavedMeeting"]}>
                          {meetingDetails.RecurringOptions.label}
                        </span>
                      </Col>
                    </Row>
                  </Col>
                </Row>
              </Col>
            </Row>
          </Col>
          <Col className='d-flex justify-content-end'>
            {Number(editorRole.status) !== 10 && (
              <Button
                text={t("Close")}
                className={styles["CloseMeetingButton"]}
                onClick={handleCloseMeeting}
              />
            )}
          </Col>
        </Row>
        {endMeetingConfirmationModal && (
          <EndMeetingConfirmationModal
            handleClickContinue={handleClickEndMeeting}
            handleClickDiscard={() => setEndMeetingConfirmationModal(false)}
          />
        )}
        {cancelModalView && (
          <CancelButtonModal
            setCancelModalView={setCancelModalView}
            cancelModalView={cancelModalView}
            setViewAdvanceMeetingModal={setViewAdvanceMeetingModal}
            setMeetingDetails={setmeetingDetails}
            setAdvanceMeetingModalID={setAdvanceMeetingModalID}
          />
        )}
      </section>

      <Modal
        show={initiateVideoModalOto}
        onHide={() => {
          setInitiateVideoModalOto(false);
        }}
        setShow={setInitiateVideoModalOto}
        modalFooterClassName='d-none'
        centered
        size={"sm"}
        ModalBody={
          <>
            <Container>
              <Row>
                <Col lg={12} md={12} sm={12}>
                  <p> {t("Disconnect-current-call")} </p>
                </Col>
              </Row>
              <Row className='mt-3 mb-4'>
                <Col
                  lg={12}
                  sm={12}
                  md={12}
                  className='d-flex justify-content-center gap-2'>
                  <Button
                    text={
                      callerID === currentUserID || callerID === 0
                        ? t("End Host")
                        : callerID !== currentUserID
                          ? t("End Participant")
                          : null
                    }
                    className='leave-meeting-options__btn leave-meeting-red-button'
                    onClick={
                      callerID === currentUserID || callerID === 0
                        ? leaveCallHost
                        : callerID !== currentUserID
                          ? leaveCallParticipant
                          : null
                    }
                  />

                  <Button
                    text={t("Cancel")}
                    className='leave-meeting-options__btn leave-meeting-gray-button'
                    onClick={() => setInitiateVideoModalOto(false)}
                  />
                </Col>
              </Row>
            </Container>
          </>
        }
      />
      {nonMeetingVideo && <NonMeetingVideoModal />}
      {SnackBar}
    </>
  );
};

export default ViewMeetingDetails;
