import React, { useState, useEffect, useRef } from "react";
import { isVideoIconStateStuck } from "@/commen/functions/videoIconState";
import { savePreMediaState } from "@/commen/functions/presentationMediaState";
import store from "@/store/store";
import styles from "./Agenda.module.css";
import { useNavigate } from "react-router-dom";
import { Col, Row, Container } from "react-bootstrap";
import {
  Button,
  Notification,
  Modal,
} from "../../../../../components/elements";
import { useTranslation } from "react-i18next";
import CancelMeetingMaterial from "./CancelMeetingMaterial/CancelMeetingMaterial";
import { useDispatch, useSelector } from "react-redux";
import { Tooltip } from "antd";
import {
  FetchMeetingURLApi,
  LeaveCurrentMeeting,
  LeaveMeetingVideo,
} from "../../../../../store/actions/NewMeetingActions";
import {
  GetAdvanceMeetingAgendabyMeetingIDForView,
  clearAgendaReducerState,
  printAgenda,
  exportAgenda,
  clearResponseMessage,
} from "@/store/actions/MeetingAgenda_action";
import {
  callRequestReceivedMQTT,
  LeaveCall,
} from "@/store/actions/VideoMain_actions";
import PresenterView from "@/assets/images/Recent Activity Icons/Video/PresenterView.png";
import StopImage from "@/assets/images/Recent Activity Icons/Video/StopImage.png";

import {
  normalizeVideoPanelFlag,
  videoChatPanel,
  maximizeVideoPanelFlag,
  minimizeVideoPanelFlag,
  leaveCallModal,
  participantPopup,
  maxHostVideoCallPanel,
  maxParticipantVideoCallPanel,
  getParticipantMeetingJoinMainApi,
  leaveMeetingOnlogout,
  nonMeetingVideoGlobalModal,
  videoIconOrButtonState,
  participantVideoButtonState,
  clearMessegesVideoFeature,
  presenterViewGlobalState,
  openPresenterViewMainApi,
  stopPresenterViewMainApi,
  joinPresenterViewMainApi,
  leavePresenterViewMainApi,
  startPresenterViewMainApi,
  presenterFlagForAlreadyInParticipantMeetingVideo,
  closeWaitingParticipantVideoStream,
  participantWaitingListBox,
  toggleParticipantsVisibility,
  disableZoomBeforeJoinSession,
  videoChatMessagesFlag,
} from "@/store/actions/VideoFeature_actions";
import emptyContributorState from "@/assets/images/Empty_Agenda_Meeting_view.svg";
import { DragDropContext, Droppable } from "react-beautiful-dnd";
import ParentAgenda from "./ParentAgenda";
import AllFilesModal from "./AllFilesModal/AllFilesModal";
// import ExportAgendaModal from "./ExportAgendaModal/ExportAgendaModal";
import ParticipantInfoModal from "./ParticipantInfoModal/ParticipantInfoModal";
import PrintExportAgendaModal from "./PrintExportAgendaModal/PrintExportAgendaModal";
import SelectAgendaModal from "./SelectAgendaModal/SelectAgendaModal";
import ShareEmailModal from "./ShareEmailModal/ShareEmailModal";
import { onDragEnd } from "./drageFunction";
import ExpandAgendaIcon from "./AV-Images/Expand-Agenda-Icon.png";
import MenuIcon from "./AV-Images/Menu-Icon.png";
import ParticipantsInfo from "./AV-Images/Participants-Icon.png";
import ParticipantsInfoDisabled from "./AV-Images/Participants-Icon-disabled.png";
import PrintIcon from "./AV-Images/Print-Icon.png";
import ExportIcon from "./AV-Images/Export-Icon.png";
import VideocameraIcon from "./AV-Images/Videocamera-Icon.png";
import ShareIcon from "./AV-Images/Share-Icon.png";
import LeaveMeetingIcon from "./AV-Images/Leave-Meeting.svg";
import TalkInactiveIcon from "./AV-Images/Talk Inactive.svg";
import { getCurrentDateTimeUTC } from "@/commen/functions/date_formater";
import {
  GetAllUserChats,
  GetAllUsers,
  GetAllUsersGroupsRoomsList,
  GetGroupMessages,
  activeChat,
} from "@/store/actions/Talk_action";
import {
  activeChatBoxGS,
  addNewChatScreen,
  chatBoxActiveFlag,
  createGroupScreen,
  createShoutAllScreen,
  footerActionStatus,
  footerShowHideStatus,
  headerShowHideStatus,
  recentChatFlag,
} from "../../../../../store/actions/Talk_Feature_actions";
import useSnackbar from "../../../../../components/elements/snack_bar/useSnackbar";
import MaxHostVideoCallComponent from "../../../commonComponents/meetingVideoCall/maxHostVideoCallComponent/MaxHostVideoCallComponent";
import NormalHostVideoCallComponent from "../../../commonComponents/meetingVideoCall/normalHostVideoCallComponent/NormalHostVideoCallComponent";
import NormalParticipantVideoComponent from "../../../commonComponents/meetingVideoCall/normalParticipantVideoComponent/NormalParticipantVideoComponent";
import MaxParticipantVideoDeniedComponent from "../../../commonComponents/meetingVideoCall/maxParticipantVideoDeniedComponent/maxParticipantVideoDeniedComponent";
import MaxParticipantVideoRemovedComponent from "../../../commonComponents/meetingVideoCall/maxParticipantVideoRemovedComponent/maxParticipantVideoRemovedComponent";
import { useMeetingContext } from "../../../../../context/MeetingContext";
import NonMeetingVideoModal from "../nonMeetingVideoModal/NonMeetingVideoModal";
import {
  joinPresentationOrOpenWaitingRoom,
  raiseUnRaisedHandMainApi,
} from "@/store/actions/Guest_Video";

const AgendaViewer = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const AllUserChats = useSelector((state) => state.talkStateData.AllUserChats);

  const MeetingAgendaReducer = useSelector((state) => state.MeetingAgendaReducer);
  const talkStateData = useSelector((state) => state.talkStateData);
  const {
    editorRole,
    setEditorRole,
    setViewAdvanceMeetingModal,
    advanceMeetingModalID,
    setAdvanceMeetingModalID,
    setMeetingMaterial,
    setMinutes,
    videoTalk,
    setJoinMeetingVideoParticipant,
    joinMeetingVideoParticipant,
    setStartPresenterViewOrLeaveOneToOne,
    setPresenterForOneToOneOrGroup,
    setStartRecordingState,
    setPauseRecordingState,
    setResumeRecordingState,
    setStopRecordingState,
    startRecordingState,
    pauseRecordingState,
    resumeRecordingState,
    stopRecordingState,
    viewMeetingAgendaViewerRowData,
    setViewMeetingAgendaViewerRowData,
    handleCloseMeeting,
  } = useMeetingContext();

  const [talkGroupID, setTalkGroupID] = useState(0);

  let activeCall = JSON.parse(localStorage.getItem("activeCall"));

  let initiateRoomID = localStorage.getItem("initiateCallRoomID");

  let currentCallType = Number(localStorage.getItem("CallType"));

  let callTypeID = Number(localStorage.getItem("callTypeID"));

  let callerID = Number(localStorage.getItem("callerID"));
  let currentMeetingVideoURL = localStorage.getItem("videoCallURL");

  let currentUserID = Number(localStorage.getItem("userID"));
  let currentOrganization = Number(localStorage.getItem("organizationID"));
  let isMeeting = JSON.parse(localStorage.getItem("isMeeting"));
  let meetingTitle = localStorage.getItem("meetingTitle");
  let currentUserName = localStorage.getItem("name");

  const { meetingID, mapFolderId } = useSelector(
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

  const presenterStartedFlag = useSelector(
    (state) => state.videoFeatureReducer.presenterStartedFlag,
  );

  // Which meeting the currently-active presentation (if any) belongs to.
  // presenterViewFlag/HostFlag/JoinFlag are GLOBAL Redux state — they don't
  // know which meeting they're "for". Without comparing presenterMeetingId
  // to the meeting THIS AgendaViewer instance is showing, an active
  // presentation in one meeting incorrectly makes every OTHER meeting's
  // "Start Presentation" button/video icon think a presentation is active
  // there too.
  const presenterMeetingId = useSelector(
    (state) => state.videoFeatureReducer.presenterMeetingId,
  );

  // CR(0012249) — presenterViewFlag alone misses anyone who hasn't been
  // admitted into the presentation yet (still waiting, or was rejected):
  // for them it stays false even while a presentation is genuinely active,
  // which showed "Start Presentation" instead of "Join Presentation".
  // activePresentationMeetingID is set unconditionally for every
  // participant on MEETING_PRESENTATION_STARTED/STOPPED (see Dashboard.js),
  // independent of this user's own join status.
  const activePresentationMeetingID = useSelector(
    (state) => state.videoFeatureReducer.activePresentationMeetingID,
  );

  // The meeting THIS AgendaViewer instance is displaying — same resolution
  // logic already used to fetch this page's own agenda data (see the
  // GetAdvanceMeetingAgendabyMeetingIDForView effect below), since the bare
  // currentMeetingID localStorage value isn't reliably refreshed just by
  // navigating to a different meeting's page.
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

  console.log(presenterViewFlag, "presenterViewFlagpresenterViewFlag");

  let newRoomID = localStorage.getItem("newRoomId");
  let callAcceptedRoomID = localStorage.getItem("acceptedRoomID");
  let participantRoomId = localStorage.getItem("participantRoomId");

  //this is for video Host Check
  let isMeetingVideoHostCheck = JSON.parse(
    localStorage.getItem("isMeetingVideoHostCheck"),
  );

  let isZoomEnabled = JSON.parse(localStorage.getItem("isZoomEnabled"));

  let isMeetingVideo = JSON.parse(localStorage.getItem("isMeetingVideo"));
  let participantUID = localStorage.getItem("participantUID");
  let roomID = localStorage.getItem("acceptedRoomID");
  let isGuid = localStorage.getItem("isGuid");
  let RoomID = presenterViewFlag
    ? roomID
    : isMeetingVideoHostCheck
      ? newRoomID
      : participantRoomId;
  let UID = isMeetingVideoHostCheck ? isGuid : participantUID;

  const GetAdvanceMeetingAgendabyMeetingIDForViewData = useSelector(
    (state) =>
      state.MeetingAgendaReducer.GetAdvanceMeetingAgendabyMeetingIDForViewData,
  );

  const cancelMeetingMaterial = useSelector(
    (state) => state.NewMeetingreducer.cancelMeetingMaterial,
  );

  const agendaResponseMessage = useSelector(
    (state) => state.MeetingAgendaReducer.ResponseMessage,
  );

  const AgendaVideoResponseMessage = useSelector(
    (state) => state.videoFeatureReducer.ResponseMessage,
  );

  const MaximizeHostVideoFlag = useSelector(
    (state) => state.videoFeatureReducer.MaximizeHostVideoFlag,
  );

  const NormalHostVideoFlag = useSelector(
    (state) => state.videoFeatureReducer.NormalHostVideoFlag,
  );

  const maximizeParticipantVideoFlag = useSelector(
    (state) => state.videoFeatureReducer.maximizeParticipantVideoFlag,
  );

  const raisedUnRaisedParticipant = useSelector(
    (state) => state.videoFeatureReducer.raisedUnRaisedParticipant,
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

  //For Non Video MEeting Modal
  const nonMeetingVideo = useSelector(
    (state) => state.videoFeatureReducer.nonMeetingVideo,
  );

  const enableDisableVideoState = useSelector(
    (state) => state.videoFeatureReducer.enableDisableVideoState,
  );

  // FOr Participant Enable and Disable check Video Icon
  const participantEnableVideoState = useSelector(
    (state) => state.videoFeatureReducer.participantEnableVideoState,
  );

  const disableBeforeJoinZoom = useSelector(
    (state) => state.videoFeatureReducer.disableBeforeJoinZoom,
  );
  const UpgradeNowModalReducer = useSelector(
    (state) => state.UserManagementModals.UpgradeNowModal,
  );

  const [menuAgenda, setMenuAgenda] = useState(false);

  const closeMenuAgenda = useRef(null);

  const [agendaItemRemovedIndex, setAgendaItemRemovedIndex] = useState(0);
  const [mainAgendaRemovalIndex, setMainAgendaRemovalIndex] = useState(0);
  const [subajendaRemoval, setSubajendaRemoval] = useState(0);

  const [show, SnackBar] = useSnackbar();

  // For cancel with no modal Open
  let userID = localStorage.getItem("userID");
  const [emptyStateRows, setEmptyStateRows] = useState(false);
  const [fullScreenView, setFullScreenView] = useState(false);
  const [agendaSelectOptionView, setAgendaSelectOptionView] = useState(false);
  // const [exportAgendaView, setExportAgendaView] = useState(false);
  const [printAgendaView, setPrintAgendaView] = useState(false);
  const [shareEmailView, setShareEmailView] = useState(false);
  const [showMoreFilesView, setShowMoreFilesView] = useState(false);
  const [participantInfoView, setParticipantInfoView] = useState(false);

  const [fileDataAgenda, setFileDataAgenda] = useState([]);
  const [agendaName, setAgendaName] = useState("");
  const [agendaIndex, setAgendaIndex] = useState(-1);
  const [subAgendaIndex, setSubAgendaIndex] = useState(-1);

  useEffect(() => {
    if (JSON.parse(localStorage.getItem("AdvanceMeetingOperations")) === true) {
      let NotificationClickMeetingID = localStorage.getItem(
        "NotificationAdvanceMeetingID",
      );
      let Data = {
        MeetingID:
          advanceMeetingModalID === "0" ||
          advanceMeetingModalID === 0 ||
          advanceMeetingModalID === null ||
          advanceMeetingModalID === undefined
            ? Number(NotificationClickMeetingID)
            : Number(advanceMeetingModalID),
      };
      dispatch(GetAdvanceMeetingAgendabyMeetingIDForView(Data, navigate, t));
    } else {
      let Data = {
        MeetingID:
          advanceMeetingModalID === "0" ||
          advanceMeetingModalID === 0 ||
          advanceMeetingModalID === null ||
          advanceMeetingModalID === undefined
            ? Number(meetingID)
            : Number(advanceMeetingModalID),
      };
      dispatch(GetAdvanceMeetingAgendabyMeetingIDForView(Data, navigate, t));
    }

    return () => {
      dispatch(clearAgendaReducerState());
      setViewMeetingAgendaViewerRowData([]);
    };
  }, []);

  useEffect(() => {
    if (
      GetAdvanceMeetingAgendabyMeetingIDForViewData !== null &&
      GetAdvanceMeetingAgendabyMeetingIDForViewData !== undefined &&
      GetAdvanceMeetingAgendabyMeetingIDForViewData.length !== 0
    ) {
      setViewMeetingAgendaViewerRowData((prevState) => {
        const freshList =
          GetAdvanceMeetingAgendabyMeetingIDForViewData.agendaList;

        // A vote can never be "un-cast", so once the local state has
        // hasAlreadyVoted:true for an item (set optimistically by
        // CasteVoteForAgenda on success), a fresh fetch here must never
        // regress it back to false. Without this, an agenda-updated MQTT
        // refetch landing before the backend's own vote write has fully
        // committed/replicated would silently flip "Voted" back to
        // "Cast Your Vote" even though the vote succeeded.
        const votedIds = new Set(
          (prevState || [])
            .filter((item) => item.hasAlreadyVoted)
            .map((item) => String(item.id)),
        );
        const votedSubIds = new Set(
          (prevState || [])
            .flatMap((item) => item.subAgenda || [])
            .filter((sub) => sub.hasAlreadyVoted)
            .map((sub) => String(sub.subAgendaID)),
        );

        return freshList.map((item) => ({
          ...item,
          hasAlreadyVoted:
            item.hasAlreadyVoted || votedIds.has(String(item.id)),
          subAgenda: item.subAgenda
            ? item.subAgenda.map((sub) => ({
                ...sub,
                hasAlreadyVoted:
                  sub.hasAlreadyVoted ||
                  votedSubIds.has(String(sub.subAgendaID)),
              }))
            : item.subAgenda,
        }));
      });
    }
  }, [GetAdvanceMeetingAgendabyMeetingIDForViewData]);

  useEffect(() => {
    if (viewMeetingAgendaViewerRowData.length !== 0) {
      // Check if any of the canView values is true
      const anyCanViewTrue = viewMeetingAgendaViewerRowData.some(
        (row) => row.canView,
      );

      // Update the emptyStateRows state based on the condition
      setEmptyStateRows(!anyCanViewTrue);
    } else {
      setEmptyStateRows(false);
    }
  }, [viewMeetingAgendaViewerRowData]);

  const menuPopupAgenda = () => {
    setMenuAgenda(!menuAgenda);
  };

  const handleOutsideClick = (event) => {
    if (
      closeMenuAgenda.current &&
      !closeMenuAgenda.current.contains(event.target) &&
      menuAgenda
    ) {
      setMenuAgenda(false);
    }
  };

  useEffect(() => {
    document.addEventListener("click", handleOutsideClick);
    return () => {
      document.removeEventListener("click", handleOutsideClick);
    };
  }, [menuAgenda]);

  const fullScreenModal = () => {
    setFullScreenView(!fullScreenView);
  };

  const participantModal = () => {
    setParticipantInfoView(!participantInfoView);
  };

  const printModal = () => {
    dispatch(printAgenda(true));
    setAgendaSelectOptionView(!agendaSelectOptionView);
  };

  const exportModal = () => {
    dispatch(exportAgenda(true));
    setAgendaSelectOptionView(!agendaSelectOptionView);
  };

  const shareEmailModal = () => {
    setShareEmailView(!shareEmailView);
  };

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
        1,
        meetingTitle,
        advanceMeetingModalID,
      ),
    );
    localStorage.setItem("meetingTitle", meetingTitle);
    const emptyArray = [];
    localStorage.setItem("callerStatusObject", JSON.stringify(emptyArray));
    dispatch(normalizeVideoPanelFlag(true));
    dispatch(maximizeVideoPanelFlag(false));
    dispatch(minimizeVideoPanelFlag(false));
    dispatch(leaveCallModal(false));
    dispatch(participantPopup(false));
    localStorage.setItem("activeCall", true);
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
        1,
        meetingTitle,
        advanceMeetingModalID,
      ),
    );
    localStorage.setItem("meetingTitle", meetingTitle);
    const emptyArray = [];
    localStorage.setItem("callerStatusObject", JSON.stringify(emptyArray));
    dispatch(normalizeVideoPanelFlag(true));
    dispatch(maximizeVideoPanelFlag(false));
    dispatch(minimizeVideoPanelFlag(false));
    dispatch(leaveCallModal(false));
    dispatch(participantPopup(false));
    localStorage.setItem("CallType", 0);
    localStorage.setItem("activeCall", true);
    dispatch(callRequestReceivedMQTT({}, ""));
    dispatch(videoChatPanel(false));
    localStorage.setItem("isMeetingVideo", true);
  };

  const groupChatInitiation = async (talkChatID) => {
    if (talkChatID !== 0) {
      await dispatch(createShoutAllScreen(false));
      await dispatch(addNewChatScreen(false));
      await dispatch(footerActionStatus(false));
      await dispatch(createGroupScreen(false));
      await dispatch(recentChatFlag(true));
      await dispatch(activeChatBoxGS(true));
      await dispatch(headerShowHideStatus(true));
      await dispatch(footerShowHideStatus(true));
      setTalkGroupID(talkChatID);
      let currentUserId = localStorage.getItem("userID");
      let currentOrganizationId = localStorage.getItem("organizationID");
      let chatGroupData = {
        UserID: parseInt(currentUserId),
        ChannelID: currentOrganizationId,
        GroupID: talkChatID,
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

  useEffect(() => {
    if (agendaResponseMessage === t("Success")) {
      show(t("Email-sent"), "Success");
      dispatch(clearResponseMessage(""));
    }
    if (agendaResponseMessage === t("Invalid-data")) {
      show(t("Invalid-data"), "error");
      dispatch(clearResponseMessage(""));
    }
  }, [agendaResponseMessage]);

  useEffect(() => {
    if (AgendaVideoResponseMessage === t("Could-not-join-call")) {
      show(t("Could-not-join-call"), "Success");
      dispatch(clearMessegesVideoFeature(""));
    }
  }, [AgendaVideoResponseMessage]);

  useEffect(() => {
    if (
      MeetingAgendaReducer.MeetingAgendaStartedData !== undefined &&
      MeetingAgendaReducer.MeetingAgendaStartedData !== null
    ) {
      setViewMeetingAgendaViewerRowData((prevState) => {
        const updatedState = prevState.map((item) => {
          if (
            item.id === MeetingAgendaReducer.MeetingAgendaStartedData.agendaID
          ) {
            return {
              ...item,
              voteOwner: {
                ...item.voteOwner,
                currentVotingClosed: true,
              },
            };
          } else if (
            item.subAgenda.some(
              (subItem) =>
                subItem.subAgendaID ===
                MeetingAgendaReducer.MeetingAgendaStartedData.agendaID,
            )
          ) {
            return {
              ...item,
              subAgenda: item.subAgenda.map((subItem) => {
                if (
                  subItem.subAgendaID ===
                  MeetingAgendaReducer.MeetingAgendaStartedData.agendaID
                ) {
                  return {
                    ...subItem,
                    voteOwner: {
                      ...subItem.voteOwner,
                      currentVotingClosed: true,
                    },
                  };
                }
                return subItem;
              }),
            };
          }
          return item;
        });

        return updatedState;
      });
    }
  }, [MeetingAgendaReducer.MeetingAgendaStartedData]);

  useEffect(() => {
    if (
      MeetingAgendaReducer.MeetingAgendaEndedData !== undefined &&
      MeetingAgendaReducer.MeetingAgendaEndedData !== null
    ) {
      setViewMeetingAgendaViewerRowData((prevState) => {
        const updatedState = prevState.map((item) => {
          if (
            item.id === MeetingAgendaReducer.MeetingAgendaEndedData.agendaID
          ) {
            return {
              ...item,
              voteOwner: {
                ...item.voteOwner,
                currentVotingClosed: false,
              },
            };
          } else if (
            item.subAgenda.some(
              (subItem) =>
                subItem.subAgendaID ===
                MeetingAgendaReducer.MeetingAgendaEndedData.agendaID,
            )
          ) {
            return {
              ...item,
              subAgenda: item.subAgenda.map((subItem) => {
                if (
                  subItem.subAgendaID ===
                  MeetingAgendaReducer.MeetingAgendaEndedData.agendaID
                ) {
                  return {
                    ...subItem,
                    voteOwner: {
                      ...subItem.voteOwner,
                      currentVotingClosed: false,
                    },
                  };
                }
                return subItem;
              }),
            };
          }
          return item;
        });

        return updatedState;
      });
    }
  }, [MeetingAgendaReducer.MeetingAgendaEndedData]);

  useEffect(() => {
    if (
      MeetingAgendaReducer.MeetingAgendaUpdatedMqtt !== undefined &&
      MeetingAgendaReducer.MeetingAgendaUpdatedMqtt !== null
    ) {
      if (
        Number(advanceMeetingModalID) ===
        MeetingAgendaReducer.MeetingAgendaUpdatedMqtt.meetingID
      ) {
        let Data = {
          MeetingID:
            advanceMeetingModalID === "0" || advanceMeetingModalID === 0
              ? 0
              : Number(advanceMeetingModalID),
        };
        dispatch(GetAdvanceMeetingAgendabyMeetingIDForView(Data, navigate, t));
      }
    }
  }, [MeetingAgendaReducer.MeetingAgendaUpdatedMqtt]);

  useEffect(() => {
    if (joinMeetingVideoParticipant) {
      dispatch(participantVideoButtonState(true));
      // Jab ParticipantEnableVideoState False hoga tab maxParticipantVideoPanel open hoga
      if (
        !participantEnableVideoState ||
        isVideoIconStateStuck(participantEnableVideoState)
      ) {
        // if(isMeetingVideoHostCheck){

        // }else{
        //   dispatch(maxParticipantVideoCallPanel(true));

        // }
        onClickVideoIconOpenVideo();
        setJoinMeetingVideoParticipant(false);
      }
    }
  }, [joinMeetingVideoParticipant]);

  // const onClickVideoIconOpenVideo = () => {
  //   setStartRecordingState(true);
  //   setPauseRecordingState(false);
  //   setResumeRecordingState(false);
  //   setStopRecordingState(false);
  //   dispatch(disableZoomBeforeJoinSession(true));

  //   let isMeetingVideoHostCheck = JSON.parse(
  //     localStorage.getItem("isMeetingVideoHostCheck"),
  //   );
  //   let nonMeetingCheck = JSON.parse(
  //     sessionStorage.getItem("NonMeetingVideoCall"),
  //   );

  //   if (nonMeetingCheck) {
  //     dispatch(nonMeetingVideoGlobalModal(true));
  //   } else {
  //     if (!isMeetingVideoHostCheck) {
  //       dispatch(participantVideoButtonState(true));
  //       // Jab ParticipantEnableVideoState False hoga tab maxParticipantVideoPanel open hoga
  //       if (!participantEnableVideoState) {
  //         dispatch(maxParticipantVideoCallPanel(true));
  //       }
  //     } else {
  //       localStorage.setItem("isMeetingVideoHostCheck", true);
  //       dispatch(videoIconOrButtonState(true));
  //       if (!enableDisableVideoState) {
  //         let data = {
  //           MeetingId: Number(advanceMeetingModalID),
  //           VideoCallURL: String(currentMeetingVideoURL),
  //           IsMuted: false,
  //           HideVideo: false,
  //           isHost: isMeetingVideoHostCheck ? true : false,
  //         };
  //         dispatch(getParticipantMeetingJoinMainApi(navigate, t, data));
  //       } else {
  //       }
  //     }
  //   }
  // };

  // const onClickStartPresenter = async () => {
  //   let isMeetingVideo = JSON.parse(localStorage.getItem("isMeetingVideo"));
  //   let isWaiting = JSON.parse(sessionStorage.getItem("isWaiting"));
  //   let activeCallState = JSON.parse(localStorage.getItem("activeCall"));
  //   let currentCallType = JSON.parse(localStorage.getItem("CallType"));
  //   dispatch(participantWaitingListBox(false));
  //   dispatch(toggleParticipantsVisibility(false));
  //   if (activeCallState && !isMeetingVideo) {
  //     setStartPresenterViewOrLeaveOneToOne(true);
  //     await dispatch(nonMeetingVideoGlobalModal(true));
  //   } else if (isMeetingVideo) {
  //     if (raisedUnRaisedParticipant) {
  //       if (!isZoomEnabled || !disableBeforeJoinZoom) {
  //         let data = {
  //           RoomID: String(RoomID),
  //           UID: String(UID),
  //           IsHandRaised: false,
  //         };
  //         await dispatch(raiseUnRaisedHandMainApi(navigate, t, data));
  //       }
  //     }

  //     if (isWaiting) {
  //       dispatch(closeWaitingParticipantVideoStream(true));
  //     } else {
  //       localStorage.setItem("acceptedRoomID", RoomID);
  //       await sessionStorage.setItem("alreadyInMeetingVideo", true);
  //       await sessionStorage.setItem(
  //         "alreadyInMeetingVideoStartPresenterCheck",
  //         true,
  //       );
  //       dispatch(presenterFlagForAlreadyInParticipantMeetingVideo(true));
  //     }
  //   } else {
  //     if (isWaiting) {
  //       dispatch(closeWaitingParticipantVideoStream(true));
  //     } else if (maximizeParticipantVideoFlag) {
  //       dispatch(videoIconOrButtonState(false));
  //       dispatch(participantVideoButtonState(false));
  //       dispatch(maxParticipantVideoCallPanel(false));
  //       let data = {
  //         VideoCallURL: String(currentMeetingVideoURL || ""),
  //         Guid: "",
  //         WasInVideo: Boolean(isMeetingVideo),
  //       };

  //       dispatch(
  //         openPresenterViewMainApi(t, navigate, data, advanceMeetingModalID, 4),
  //       );
  //     } else {
  //       dispatch(maxParticipantVideoCallPanel(false));
  //       let data = {
  //         VideoCallURL: String(currentMeetingVideoURL || ""),
  //         Guid: "",
  //         WasInVideo: Boolean(isMeetingVideo),
  //       };

  //       dispatch(
  //         openPresenterViewMainApi(t, navigate, data, advanceMeetingModalID, 4),
  //       );
  //     }
  //   }
  // };

  // const onClickStopPresenter = async (value) => {
  //   try {
  //     setStartRecordingState(false);
  //     setPauseRecordingState(false);
  //     setResumeRecordingState(false);
  //     dispatch(participantWaitingListBox(false));
  //     dispatch(toggleParticipantsVisibility(false));

  //     if (value === 1) {
  //       if (presenterStartedFlag) {
  //         let data = {
  //           MeetingID: advanceMeetingModalID,
  //           RoomID: String(RoomID),
  //           VideoCallUrl: currentMeetingVideoURL,
  //         };
  //         // sessionStorage.setItem("StopPresenterViewAwait", true);
  //         console.log(data, "presenterViewJoinFlag");
  //         dispatch(stopPresenterViewMainApi(navigate, t, data, 0));
  //       } else {
  //         let data = {
  //           RoomID: String(RoomID),
  //           UserGUID: String(UID),
  //           Name: String(currentUserName),
  //         };
  //         console.log("leavePresenterViewMainApi");
  //         dispatch(leavePresenterViewMainApi(navigate, t, data, 2));
  //       }
  //     } else if (value === 2) {
  //       let activeCallState = JSON.parse(localStorage.getItem("activeCall"));
  //       let currentCallType = JSON.parse(localStorage.getItem("CallType"));
  //       if (
  //         activeCallState &&
  //         (currentCallType === 1 || currentCallType === 2)
  //       ) {
  //         setPresenterForOneToOneOrGroup(true);
  //         dispatch(nonMeetingVideoGlobalModal(true));
  //       } else {
  //         let currentMeetingVideoURL = localStorage.getItem("videoCallURL");
  //         let data = {
  //           VideoCallURL: String(currentMeetingVideoURL),
  //           WasInVideo: isMeetingVideo ? true : false,
  //         };

  //         dispatch(joinPresenterViewMainApi(navigate, t, data));
  //       }
  //     } else if (value === 3) {
  //       // if (alreadyInMeetingVideo) {
  //       sessionStorage.removeItem("alreadyInMeetingVideo");
  //       //   await dispatch(presenterViewGlobalState(0, false, false, false));
  //       //   dispatch(maximizeVideoPanelFlag(false));
  //       //   dispatch(normalizeVideoPanelFlag(true));
  //       //   dispatch(minimizeVideoPanelFlag(false));
  //       // } else {
  //       let data = {
  //         RoomID: String(callAcceptedRoomID),
  //         UserGUID: String(isMeetingVideoHostCheck ? isGuid : participantUID),
  //         Name: String(currentUserName),
  //       };
  //       console.log("leavePresenterViewMainApi");
  //       dispatch(leavePresenterViewMainApi(navigate, t, data, 1));
  //       // }
  //     }
  //     // }
  //   } catch (error) {}
  // };
const onClickVideoIconOpenVideo = () => {
    setStartRecordingState(true);
    setPauseRecordingState(false);
    setResumeRecordingState(false);
    setStopRecordingState(false);
    dispatch(disableZoomBeforeJoinSession(true));

    console.log("onClickVideoIconOpenVideo");
    let isMeetingVideoHostCheck = JSON.parse(
      localStorage.getItem("isMeetingVideoHostCheck"),
    );
    let nonMeetingCheck = JSON.parse(
      sessionStorage.getItem("NonMeetingVideoCall"),
    );

    if (nonMeetingCheck) {
      console.log("onClickVideoIconOpenVideo");
      dispatch(nonMeetingVideoGlobalModal(true));
    } else {
      if (!isMeetingVideoHostCheck) {
        console.log("onClickVideoIconOpenVideo");
        dispatch(participantVideoButtonState(true));
        // Jab ParticipantEnableVideoState False hoga tab maxParticipantVideoPanel open hoga
        if (
          !participantEnableVideoState ||
          isVideoIconStateStuck(participantEnableVideoState)
        ) {
          console.log("onClickVideoIconOpenVideo");
          dispatch(maxParticipantVideoCallPanel(true));
        }
      } else {
        console.log("onClickVideoIconOpenVideo");
        localStorage.setItem("isMeetingVideoHostCheck", true);
        dispatch(videoIconOrButtonState(true));
        if (
          !enableDisableVideoState ||
          isVideoIconStateStuck(enableDisableVideoState)
        ) {
          console.log("onClickVideoIconOpenVideo");
          let data = {
            MeetingId: Number(advanceMeetingModalID),
            VideoCallURL: String(currentMeetingVideoURL),
            IsMuted: false,
            HideVideo: false,
            isHost: isMeetingVideoHostCheck ? true : false,
          };
          dispatch(getParticipantMeetingJoinMainApi(navigate, t, data));
        } else {
          console.log("onClickVideoIconOpenVideo");
          console.log("No Need To Hit");
        }
      }
    }
  };

  const onClickStartPresenter = async () => {
    let isMeetingVideo = JSON.parse(localStorage.getItem("isMeetingVideo"));
    let isWaiting = JSON.parse(sessionStorage.getItem("isWaiting"));
    let activeCallState = JSON.parse(localStorage.getItem("activeCall"));
    let currentCallType = JSON.parse(localStorage.getItem("CallType"));
    dispatch(participantWaitingListBox(false));
    dispatch(toggleParticipantsVisibility(false));
    if (activeCallState && !isMeetingVideo) {
      console.log("maximizeParticipantVideoFlag");
      setStartPresenterViewOrLeaveOneToOne(true);
      await dispatch(nonMeetingVideoGlobalModal(true));
    } else if (isMeetingVideo) {
      console.log("maximizeParticipantVideoFlag");
      if (raisedUnRaisedParticipant) {
        console.log("maximizeParticipantVideoFlag");
        if (!isZoomEnabled || !disableBeforeJoinZoom) {
          console.log("maximizeParticipantVideoFlag");
          let data = {
            RoomID: String(RoomID),
            UID: String(UID),
            IsHandRaised: false,
          };
          await dispatch(raiseUnRaisedHandMainApi(navigate, t, data));
        }
      }

      if (isWaiting) {
        console.log("maximizeParticipantVideoFlag");
        dispatch(closeWaitingParticipantVideoStream(true));
      } else {
        console.log("maximizeParticipantVideoFlag");
        // Remember this presenter's mic/camera before presenting forces mic on / camera off; restored when the presentation stops
        const preMediaLive = store.getState().videoFeatureReducer;
        savePreMediaState(
          preMediaLive?.audioControlHost,
          preMediaLive?.videoControlHost,
        );
        localStorage.setItem("acceptedRoomID", RoomID);
        await sessionStorage.setItem("alreadyInMeetingVideo", true);
        await sessionStorage.setItem(
          "alreadyInMeetingVideoStartPresenterCheck",
          true,
        );
        dispatch(presenterFlagForAlreadyInParticipantMeetingVideo(true));
      }
    } else {
      console.log("maximizeParticipantVideoFlag", isWaiting);
      console.log("maximizeParticipantVideoFlag", maximizeParticipantVideoFlag);
      if (isWaiting) {
        console.log("maximizeParticipantVideoFlag");
        dispatch(closeWaitingParticipantVideoStream(true));
      } else if (maximizeParticipantVideoFlag) {
        console.log("maximizeParticipantVideoFlag");
        dispatch(videoIconOrButtonState(false));
        dispatch(participantVideoButtonState(false));
        dispatch(maxParticipantVideoCallPanel(false));
        let data = {
          VideoCallURL: String(currentMeetingVideoURL || ""),
          Guid: "",
          WasInVideo: Boolean(isMeetingVideo),
        };

        dispatch(
          openPresenterViewMainApi(t, navigate, data, advanceMeetingModalID, 4),
        );
      } else {
        console.log("maximizeParticipantVideoFlag");
        dispatch(maxParticipantVideoCallPanel(false));
        let data = {
          VideoCallURL: String(currentMeetingVideoURL || ""),
          Guid: "",
          WasInVideo: Boolean(isMeetingVideo),
        };

        dispatch(
          openPresenterViewMainApi(t, navigate, data, advanceMeetingModalID, 4),
        );
      }
    }
  };

  const onClickStopPresenter = async (value) => {
    console.log("onClickStopPresenter", value);
    try {
      // Back in meeting video the recording state is still valid (same session), so only a presenter outside it resets
      if (!JSON.parse(localStorage.getItem("isMeetingVideo"))) {
        setStartRecordingState(false);
        setPauseRecordingState(false);
        setResumeRecordingState(false);
      }
      dispatch(participantWaitingListBox(false));
      dispatch(toggleParticipantsVisibility(false));
      // Close any chat panel left open from the presentation. This is the
      // PRESENTER's own local "stop presenting" action — separate from
      // Dashboard.js's stopPresenterView, which only runs for the MQTT
      // broadcast that OTHER viewers receive. Without this, the presenter's
      // own chat panel (opened via the video-chat toggle or
      // openMeetingGroupChat's ChatBoxActiveFlag/ActiveChatBoxGS) never got
      // reset when they stopped presenting and/or left the meeting video.
      dispatch(videoChatMessagesFlag(false));
      dispatch(chatBoxActiveFlag(false));
      dispatch(activeChatBoxGS(false));
      // if (presenterMeetingId === currentMeeting) {
      console.log("Check Stop");
      if (value === 1) {
        if (presenterStartedFlag) {
          let data = {
            MeetingID: advanceMeetingModalID,
            RoomID: String(RoomID),
            VideoCallUrl: currentMeetingVideoURL,
          };
          // sessionStorage.setItem("StopPresenterViewAwait", true);
          console.log(data, "presenterViewJoinFlag");
          dispatch(stopPresenterViewMainApi(navigate, t, data, 0));
        } else {
          let data = {
            RoomID: String(RoomID),
            UserGUID: String(UID),
            Name: String(currentUserName),
          };
          console.log("leavePresenterViewMainApi");
          dispatch(leavePresenterViewMainApi(navigate, t, data, 2));
        }
      } else if (value === 2) {
        let activeCallState = JSON.parse(localStorage.getItem("activeCall"));
        let currentCallType = JSON.parse(localStorage.getItem("CallType"));
        if (
          activeCallState &&
          (currentCallType === 1 || currentCallType === 2)
        ) {
          console.log("Check Stop");
          setPresenterForOneToOneOrGroup(true);
          dispatch(nonMeetingVideoGlobalModal(true));
        } else {
          // CR(0012249): in meeting video (WasInVideo true) -> request is sent
          // directly, no modal; otherwise the waiting room
          // (maxParticipantVideoCallComponent) opens. joinPresenterViewMainApi
          // fires only after PRESENTATION_JOIN_REQUEST_APPROVED.
          dispatch(joinPresentationOrOpenWaitingRoom(navigate, t, RoomID));
        }
      } else if (value === 3) {
        // Read before it is removed: a viewer who joined the presentation
        // from meeting video also leaves the meeting video.
        const wasInMeetingVideo = Boolean(
          JSON.parse(sessionStorage.getItem("alreadyInMeetingVideo")),
        );
        sessionStorage.removeItem("alreadyInMeetingVideo");
        // In meeting video participantUID is not stored for a host (and isGuid
        // can be missing), so take the first usable guid.
        const isUsable = (v) =>
          Boolean(v) && !["null", "undefined", "0"].includes(String(v));
        const meetingGuid = String(
          [isMeetingVideoHostCheck ? isGuid : participantUID, participantUID, isGuid].find(
            isUsable,
          ) ?? participantUID,
        );
        let data = {
          RoomID: String(callAcceptedRoomID),
          UserGUID: wasInMeetingVideo
            ? meetingGuid
            : String(isMeetingVideoHostCheck ? isGuid : participantUID),
          Name: String(currentUserName),
        };
        // Built before LeavePresenterView, whose response clears these keys.
        const leaveMeetingVideoData = {
          RoomID: String(
            isMeetingVideoHostCheck ? newRoomID : participantRoomId,
          ),
          UserGUID: meetingGuid,
          Name: String(currentUserName),
          IsHost: isMeetingVideoHostCheck ? true : false,
          MeetingID: Number(thisPageMeetingID),
        };
        console.log("leavePresenterViewMainApi");
        dispatch(leavePresenterViewMainApi(navigate, t, data, 1));
        if (wasInMeetingVideo) {
          dispatch(LeaveMeetingVideo(leaveMeetingVideoData, navigate, t));
        }
      }
      // }
    } catch (error) {
      console.error("src/container/meeting/advanceMeeting/viewAdvanceMeeting/AgendaViewer/AgendaViewer.js:", error);
    }
  };
  return (
    <>
      {emptyStateRows === true &&
      (editorRole.role === "Agenda Contributor" ||
        editorRole.role === "Participant") ? (
        <>
          <Row>
            <Col
              lg={12}
              md={12}
              sm={12}
              className='d-flex justify-content-center mt-3'>
              <img
                draggable={false}
                src={emptyContributorState}
                width='274.05px'
                alt=''
                height='230.96px'
                className={styles["Image-Add-Agenda"]}
              />
            </Col>
          </Row>
          <Row>
            <Col
              lg={12}
              md={12}
              sm={12}
              className='d-flex justify-content-center mt-3'>
              <span className={styles["Empty_state_heading"]}>
                {t("No-agenda-availabe-to-discuss").toUpperCase()}
              </span>
            </Col>
          </Row>
        </>
      ) : null}
      <>
        <section >
          {emptyStateRows === true &&
          (editorRole.role === "Agenda Contributor" ||
            editorRole.role === "Participant") ? null : (
            <>
              {viewMeetingAgendaViewerRowData.length > 0 ? (
                <Row>
                  <Col
                    lg={12}
                    md={12}
                    sm={12}
                    className='d-flex justify-content-end align-items-center text-end gap-2 mt-3'>
                    <div className={styles["icons-block"]}>
                      {videoTalk?.isChat ? (
                        <Tooltip placement='topRight' title={t("Start-chat")}>
                          <div
                            className={styles["box-agendas-leave"]}
                            onClick={() =>
                              groupChatInitiation(videoTalk?.talkGroupID)
                            }>
                            <img src={TalkInactiveIcon} alt='' />
                          </div>
                        </Tooltip>
                      ) : null}

                      {(editorRole.status === "10" ||
                        editorRole.status === 10) &&
                        videoTalk?.isVideoCall && (
                          <>
                            {isPresentationForThisMeeting ? (
                              <Tooltip>
                                <div
                                  className={
                                    styles["Stop-presenter-view-class"]
                                  }
                                  onClick={() =>
                                    onClickStopPresenter(
                                      presenterViewHostFlag
                                        ? 1
                                        : presenterViewJoinFlag
                                          ? 3
                                          : 2,
                                    )
                                  }>
                                  <img src={StopImage} />
                                  <p>
                                    {presenterViewHostFlag
                                      ? t("Stop-presentation")
                                      : presenterViewJoinFlag
                                        ? t("Leave-presentation")
                                        : t("Join-presentation")}
                                  </p>
                                </div>
                              </Tooltip>
                            ) : (
                              <Tooltip>
                                <div
                                  className={
                                    styles["Start-presenter-view-class"]
                                  }
                                  onClick={onClickStartPresenter}>
                                  <img src={PresenterView} />
                                  <p>{t("Start-presentation")}</p>
                                </div>
                              </Tooltip>
                            )}
                          </>
                        )}

                      {(editorRole.status === "10" ||
                        editorRole.status === 10) &&
                        videoTalk?.isVideoCall && (
                          <Tooltip
                            placement='topRight'
                            title={t("Join-meeting-video")}>
                            <div
                              className={
                                enableDisableVideoState ||
                                participantEnableVideoState ||
                                isPresentationForThisMeeting
                                  ? styles["disabled-box-agenda-camera"]
                                  : styles["box-agendas-camera"]
                              }
                              onClick={
                                isPresentationForThisMeeting === false
                                  ? onClickVideoIconOpenVideo
                                  : undefined
                              }>
                              <img
                                src={VideocameraIcon}
                                alt=''
                                // onClick={
                                //   presenterViewFlag === false
                                //     ? onClickVideoIconOpenVideo
                                //     : undefined
                                // }
                              />
                            </div>
                          </Tooltip>
                        )}
                      <div
                        onClick={menuPopupAgenda}
                        className={styles["box-agendas"]}
                        ref={closeMenuAgenda}>
                        <Tooltip placement='topRight' title={t("More")}>
                          <img src={MenuIcon} alt='' />
                        </Tooltip>
                        <div
                          className={
                            menuAgenda
                              ? `${
                                  styles["popup-agenda-menu"]
                                } ${"opacity-1 pe-auto"}`
                              : `${
                                  styles["popup-agenda-menu"]
                                } ${"opacity-0 pe-none"}`
                          }>
                          <span
                            className={
                              editorRole.status === 9 ||
                              editorRole.status === "9"
                                ? null
                                : styles["disabledEntity"]
                            }
                            onClick={
                              editorRole.status === 9 ||
                              editorRole.status === "9"
                                ? participantModal
                                : null
                            }>
                            <img
                              width={20}
                              src={
                                editorRole.status === 9 ||
                                editorRole.status === "9"
                                  ? ParticipantsInfo
                                  : ParticipantsInfoDisabled
                              }
                              alt=''
                            />
                            {t("Participants-info")}
                          </span>
                          <span onClick={printModal}>
                            <img width={20} src={PrintIcon} alt='' />
                            {t("Print")}
                          </span>
                          <span onClick={exportModal}>
                            <img width={20} src={ExportIcon} alt='' />

                            {t("Export-pdf")}
                          </span>
                          <span onClick={shareEmailModal} className='border-0'>
                            <img width={20} src={ShareIcon} alt='' />
                            {t("Share-email")}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Col>
                </Row>
              ) : null}
              <DragDropContext
                onDragEnd={(result) =>
                  onDragEnd(
                    result,
                    viewMeetingAgendaViewerRowData,
                    setViewMeetingAgendaViewerRowData,
                  )
                }>
                <Row>
                  <Col
                    lg={12}
                    md={12}
                    sm={12}
                    className={styles["Scroller_Agenda"]}>
                    <Droppable droppableId='board' type='PARENT'>
                      {(provided) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.droppableProps}>
                          {viewMeetingAgendaViewerRowData.length > 0 ? (
                            viewMeetingAgendaViewerRowData.map(
                              (data, index) => {
                                return (
                                  <>
                                    <ParentAgenda
                                      data={data}
                                      index={index}
                                      setFileDataAgenda={setFileDataAgenda}
                                      fileDataAgenda={fileDataAgenda}
                                      setAgendaName={setAgendaName}
                                      agendaName={agendaName}
                                      setAgendaIndex={setAgendaIndex}
                                      agendaIndex={agendaIndex}
                                      setSubAgendaIndex={setSubAgendaIndex}
                                      subAgendaIndex={subAgendaIndex}
                                      setMainAgendaRemovalIndex={
                                        setMainAgendaRemovalIndex
                                      }
                                      agendaItemRemovedIndex={
                                        agendaItemRemovedIndex
                                      }
                                      setAgendaItemRemovedIndex={
                                        setAgendaItemRemovedIndex
                                      }
                                      setSubajendaRemoval={setSubajendaRemoval}
                                      editorRole={editorRole}
                                      advanceMeetingModalID={
                                        advanceMeetingModalID
                                      }
                                      setShowMoreFilesView={
                                        setShowMoreFilesView
                                      }
                                    />
                                  </>
                                );
                              },
                            )
                          ) : (
                            <>
                              <Row>
                                <Col
                                  lg={12}
                                  md={12}
                                  sm={12}
                                  className='d-flex justify-content-center mt-3'>
                                  <img
                                    draggable={false}
                                    src={emptyContributorState}
                                    width='274.05px'
                                    alt=''
                                    height='230.96px'
                                  />
                                </Col>
                              </Row>
                              <Row>
                                <Col
                                  lg={12}
                                  md={12}
                                  sm={12}
                                  className='d-flex justify-content-center mt-3'>
                                  <span
                                    className={styles["Empty_state_heading"]}>
                                    {t("Add-agenda").toUpperCase()}
                                  </span>
                                </Col>
                              </Row>
                              <Row>
                                <Col
                                  lg={12}
                                  md={12}
                                  sm={12}
                                  className='d-flex justify-content-center'>
                                  <span
                                    className={
                                      styles["Empty_state_Subheading"]
                                    }>
                                    {t(
                                      "Add-some-purpose-start-by-creating-your-agenda",
                                    )}
                                  </span>
                                </Col>
                              </Row>
                            </>
                          )}

                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  </Col>
                </Row>
              </DragDropContext>
            </>
          )}

          {Number(editorRole.status) !== 10 && (
            <Row className='mt-3'>
              <Col lg={12} md={12} sm={12} className='d-flex justify-content-end'>
                <Button
                  text={t("Close")}
                  className={styles["CloseMeetingButton"]}
                  onClick={handleCloseMeeting}
                />
              </Col>
            </Row>
          )}
        </section>
      </>
      {cancelMeetingMaterial && (
        <CancelMeetingMaterial
          setViewAdvanceMeetingModal={setViewAdvanceMeetingModal}
          setAdvanceMeetingModalID={setAdvanceMeetingModalID}
        />
      )}

      {/* {fullScreenView ? (
        <FullScreenAgendaModal
          setFullScreenView={setFullScreenView}
          setViewAdvanceMeetingModal={setViewAdvanceMeetingModal}
          advanceMeetingModalID={advanceMeetingModalID}
          setAdvanceMeetingModalID={setAdvanceMeetingModalID}
          setMeetingMaterial={setMeetingMaterial}
          setMinutes={setMinutes}
          rows={rows}
          setMenuAgenda={setMenuAgenda}
          menuAgenda={menuAgenda}
          setParticipantInfoView={setParticipantInfoView}
          participantInfoView={participantInfoView}
          setAgendaSelectOptionView={setAgendaSelectOptionView}
          agendaSelectOptionView={agendaSelectOptionView}
          setShareEmailView={setShareEmailView}
          shareEmailView={shareEmailView}
          videoTalk={videoTalk}
        />
      ) : null} */}
      {agendaSelectOptionView ? (
        <SelectAgendaModal
          setAgendaSelectOptionView={setAgendaSelectOptionView}
          setPrintAgendaView={setPrintAgendaView}
        />
      ) : null}
      {/* {exportAgendaView ? (
        <ExportAgendaModal setExportAgendaView={setExportAgendaView} />
      ) : null} */}
      {printAgendaView ? (
        <PrintExportAgendaModal
          setPrintAgendaView={setPrintAgendaView}
          setViewAdvanceMeetingModal={setViewAdvanceMeetingModal}
          advanceMeetingModalID={advanceMeetingModalID}
          setAdvanceMeetingModalID={setAdvanceMeetingModalID}
          setMeetingMaterial={setMeetingMaterial}
          setMinutes={setMinutes}
          // rows={rows}
          // setRows={setRows}
        />
      ) : null}
      {shareEmailView ? (
        <ShareEmailModal setShareEmailView={setShareEmailView} />
      ) : null}
      {showMoreFilesView ? (
        <AllFilesModal
          agendaName={agendaName}
          fileDataAgenda={fileDataAgenda}
          setShowMoreFilesView={setShowMoreFilesView}
          agendaIndex={agendaIndex}
          subAgendaIndex={subAgendaIndex}
          setFileDataAgenda={setFileDataAgenda}
          setAgendaName={setAgendaName}
          setAgendaIndex={setAgendaIndex}
          setSubAgendaIndex={setSubAgendaIndex}
        />
      ) : null}
      {participantInfoView ? (
        <ParticipantInfoModal
          advanceMeetingModalID={advanceMeetingModalID}
          setParticipantInfoView={setParticipantInfoView}
        />
      ) : null}

      {MaximizeHostVideoFlag && <MaxHostVideoCallComponent />}
      {NormalHostVideoFlag && <NormalHostVideoCallComponent />}
      {normalParticipantVideoFlag && <NormalParticipantVideoComponent />}
      {maxParticipantVideoDeniedFlag && <MaxParticipantVideoDeniedComponent />}
      {maxParticipantVideoRemovedFlag && (
        <MaxParticipantVideoRemovedComponent />
      )}
      {nonMeetingVideo && <NonMeetingVideoModal />}
      {SnackBar}
    </>
  );
};

export default AgendaViewer;
