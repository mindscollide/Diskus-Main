import React, { useState, useEffect, useRef, useContext } from "react";
import { Row, Col } from "react-bootstrap";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import "./videoCallHeader.css";
import { Button, Notification } from "./../../../../elements";
import { checkFeatureIDAvailability } from "../../../../../commen/functions/utils";
import { meetingApi } from "../../../../../commen/apis/Api_ends_points";
import {
  isSharedScreenCall,
  stopPresenterView,
} from "../../../../../commen/apis/Api_config";
import { Tooltip } from "antd";
import ExpandIcon from "./../../talk-Video/video-images/Expand.svg";
import MinimizeIcon from "./../../talk-Video/video-images/Minimize Purple.svg";
import NonActiveScreenShare from "./../../talk-Video/video-images/Screen Share Purple.svg";
import videoEndIcon from "./../../talk-Video/video-images/Call End White.svg";
import TileView from "./../../talk-Video/video-images/Tile View 1 Purple.svg";
import SidebarView from "./../../talk-Video/video-images/Tile View 3 Purple.svg";
import MicOn from "./../../talk-Video/video-images/Mic Enabled Purple.svg";
import VideoOn from "../../../../../assets/images/Recent Activity Icons/Video/VideoOn2.png";
import MicOff from "../../../../../assets/images/Recent Activity Icons/Video/MicOff.png";
import VideoOff from "../../../../../assets/images/Recent Activity Icons/Video/VideoOff.png";
import ChatIcon from "./../../talk-Video/video-images/Chat Purple.svg";
import CallEndRedIcon from "./../../talk-Video/video-images/Call End Red.svg";
import NormalizeIcon from "./../../talk-Video/video-images/Collapse.svg";
import RaiseHand from "./../../talk-Video/video-images/Raise Hand Purple.svg";
import LowerHand from "./../../talk-Video/video-images/Raise Hand White.svg";
import CopyLink from "./../../talk-Video/video-images/Copy Link Purple.svg";
import CloseNotification from "../../../../../assets/images/Close-Notification.png";
import ActiveParticipantIcon from "./../../talk-Video/video-images/Users White.svg";
import ParticipantsIcon from "./../../talk-Video/video-images/Users Purple.svg";
import StartRecordLarge from "../../../../../assets/images/Recent Activity Icons/Video/StartRecordLarge.png";
import StartRecordSmall from "../../../../../assets/images/Recent Activity Icons/Video/StartRecordSmall.png";
import RecordStart from "../../../../../assets/images/Recent Activity Icons/Video/RecordStart.png";
import RecordPlay from "../../../../../assets/images/Recent Activity Icons/Video/RecordPlay.png";

import {
  activeChat,
  GetAllUserChats,
  GetAllUsers,
  GetGroupMessages,
  GetAllUsersGroupsRoomsList,
} from "../../../../../store/actions/Talk_action";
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
import {
  maximizeVideoPanelFlag,
  minimizeVideoPanelFlag,
  normalizeVideoPanelFlag,
  chatEnableNormalFlag,
  leaveCallModal,
  participantPopup,
  videoChatMessagesFlag,
  setRaisedUnRaisedParticiant,
  toggleParticipantsVisibility,
  leaveMeetingVideoOnlogout,
  leaveMeetingOnlogout,
  makeParticipantHost,
  endMeetingStatusForQuickMeetingVideo,
  endMeetingStatusForQuickMeetingModal,
  leaveMeetingVideoOnEndStatusMqtt,
  leaveMeetingOnEndStatusMqtt,
  leavePresenterViewMainApi,
  stopPresenterViewMainApi,
  videoIconOrButtonState,
  participantVideoButtonState,
  setVideoControlHost,
  setAudioControlHost,
  joinPresenterViewMainApi,
  maxParticipantVideoCallPanel,
  presentationJoinFlowFlag,
  openPresenterViewMainApi,
  unansweredOneToOneCall,
  getGroupCallParticipantsMainApi,
  updatedParticipantListForPresenter,
  presenterNewParticipantJoin,
  screenShareTriggeredGlobally,
  isSharedScreenTriggeredApi,
  resetRaisedHandGuids,
} from "../../../../../store/actions/VideoFeature_actions";
import { GetOTOUserMessages } from "../../../../../store/actions/Talk_action";
import { LeaveCall } from "../../../../../store/actions/VideoMain_actions";
import { useTranslation } from "react-i18next";
import { LeaveMeetingVideo } from "../../../../../store/actions/NewMeetingActions";
import { participantWaitingListBox } from "../../../../../store/actions/VideoFeature_actions";
import { isValidRoomID } from "../../../../../commen/functions/presentationRoom";
import {
  getMeetingGuestVideoMainApi,
  hideUnhideSelfMainApi,
  muteUnMuteSelfMainApi,
  raiseUnRaisedHandMainApi,
} from "../../../../../store/actions/Guest_Video";
import {
  MeetingContext,
  useMeetingContext,
} from "../../../../../context/MeetingContext";
import { convertNumbersInString } from "../../../../../commen/functions/regex";
import useSnackbar from "../../../../elements/snack_bar/useSnackbar";

const VideoCallNormalHeader = ({
  isScreenActive,
  screenShareButton,
  layoutCurrentChange,
  disableMic,
  disableVideo,
  isMicActive,
  setIsMicActive,
  isVideoActive,
  showTile,
  iframeCurrent,
  onStartRecording,
  onPauseRecording,
  onStopRecording,
  onResumeRecording,
}) => {
  const dispatch = useDispatch();

  const navigate = useNavigate();

  const { t } = useTranslation();
  const [show, SnackBar] = useSnackbar();

  const {
    editorRole,
    groupVideoCallAccepted,
    setGroupVideoCallAccepted,
    groupCallParticipantList,
    setGroupCallParticipantList,
    recentlyLeftGroupCallUserIDs,
    unansweredCallParticipant,
    advanceMeetingModalID,
    setUnansweredCallParticipant,
    handRaiseCounter,
    setHandRaiseCounter,
    startRecordingState,
    setStartRecordingState,
    pauseRecordingState,
    setPauseRecordingState,
    resumeRecordingState,
    setResumeRecordingState,
    stopRecordingState,
    setStopRecordingState,
    inCallParticipantsList,
    setInCallParticipantsList,
    stopApiCalledRef,
    videoTalk,
    videoChatUnreadCount,
    setVideoChatUnreadCount,
  } = useContext(MeetingContext);

  console.log(
    groupCallParticipantList,
    "groupCallParticipantListgroupCallParticipantList",
  );

  // Meeting group chat (presenter / meeting-video) — mirrors AgendaViewer group chat
  const AllUserChats = useSelector((state) => state.talkStateData.AllUserChats);
  const [meetingChatGroupID, setMeetingChatGroupID] = useState(0);

  const leaveModalPopupRef = useRef(null);

  const screenVideoRef = useRef(null);

  const MaximizeVideoFlag = useSelector(
    (state) => state.videoFeatureReducer.MaximizeVideoFlag,
  );

  const MinimizeVideoFlag = useSelector(
    (state) => state.videoFeatureReducer.MinimizeVideoFlag,
  );

  const NormalizeVideoFlag = useSelector(
    (state) => state.videoFeatureReducer.NormalizeVideoFlag,
  );

  const LeaveCallModalFlag = useSelector(
    (state) => state.videoFeatureReducer.LeaveCallModalFlag,
  );

  const waitingParticipantsList = useSelector(
    (state) => state.videoFeatureReducer.waitingParticipantsList,
  );

  console.log(waitingParticipantsList, "waitingParticipantsList");

  console.log(inCallParticipantsList, "inCallParticipantsList");

  const getAllParticipantMain = useSelector(
    (state) => state.videoFeatureReducer.getAllParticipantMain,
  );

  //Audio Control For host
  const audioControl = useSelector(
    (state) => state.videoFeatureReducer.audioControlHost,
  );
  console.log(audioControl, "audioControlaudioControl");
  //Video Control For host
  const videoControl = useSelector(
    (state) => state.videoFeatureReducer.videoControlHost,
  );

  // For Participant Raise Un Raised Hand
  const raisedUnRaisedParticipant = useSelector(
    (state) => state.videoFeatureReducer.raisedUnRaisedParticipant,
  );

  const leaveMeetingVideoOnLogoutResponse = useSelector(
    (state) => state.videoFeatureReducer.leaveMeetingVideoOnLogoutResponse,
  );

  const VideoChatMessagesFlag = useSelector(
    (state) => state.videoFeatureReducer.VideoChatMessagesFlag,
  );

  const ParticipantPopupFlag = useSelector(
    (state) => state.videoFeatureReducer.ParticipantPopupFlag,
  );

  const VideoRecipentData = useSelector(
    (state) => state.VideoMainReducer.VideoRecipentData,
  );

  const GroupCallRecipientsData = useSelector(
    (state) => state.VideoMainReducer.GroupCallRecipientsData,
  );

  const priticipantListModalFlagForHost = useSelector(
    (state) => state.videoFeatureReducer.participantWaitinglistBox,
  );

  const priticipantListModalFlagForNonHost = useSelector(
    (state) => state.videoFeatureReducer.participantsVisible,
  );

  const makeParticipantAsHost = useSelector(
    (state) => state.videoFeatureReducer.makeParticipantAsHost,
  );

  const closeQuickMeetingVideoReducer = useSelector(
    (state) =>
      state.videoFeatureReducer.endMeetingStatusForQuickMeetingVideoFlag,
  );

  const disableBeforeJoinZoom = useSelector(
    (state) => state.videoFeatureReducer.disableBeforeJoinZoom,
  );
  console.log(disableBeforeJoinZoom, "disableBeforeJoinZoom");
  console.log(LeaveCallModalFlag, "LeaveCallModalFlag");

  console.log(
    {
      groupVideoCallAccepted,
      unansweredCallParticipant,
      ParticipantPopupFlag,
    },
    "CheckParticipantsJoinIcon",
  );

  const leaveMeetingVideoOnEndStatusMqttFlag = useSelector(
    (state) => state.videoFeatureReducer.leaveMeetingVideoOnEndStatusMqttFlag,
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

  const newJoinPresenterParticipant = useSelector(
    (state) => state.videoFeatureReducer.newJoinPresenterParticipant,
  );

  const unansweredFlagForOneToOneCall = useSelector(
    (state) => state.videoFeatureReducer.unansweredFlagForOneToOneCall,
  );

  const pendingCallParticipantList = useSelector(
    (state) => state.videoFeatureReducer.pendingCallParticipantList,
  );

  const inCallParticipantList = useSelector(
    (state) => state.videoFeatureReducer.inCallParticipantList,
  );

  const leavePresenterParticipant = useSelector(
    (state) => state.videoFeatureReducer.leavePresenterParticipant,
  );

  const globallyScreenShare = useSelector(
    (state) => state.videoFeatureReducer.globallyScreenShare,
  );
  // screenShareTriggeredGlobally
  const nonMeetingVideoCheckModal = useSelector(
    (state) => state.videoFeatureReducer.nonMeetingVideo,
  );

  console.log(globallyScreenShare, "globallyScreenShare");

  console.log(groupCallParticipantList, "groupCallParticipantList");

  console.log(nonMeetingVideoCheckModal, "nonMeetingVideoCheckModal");

  console.log(raisedUnRaisedParticipant, "raisedUnRaisedParticipant");
  const raisedHandGuids = useSelector(
    (state) => state.videoFeatureReducer.raisedHandGuids,
  );
  console.log(
    { presenterViewJoinFlag, presenterViewHostFlag, presenterViewFlag },
    "presenterViewJoinFlagpresenterViewHostFlag",
  );

  let callerNameInitiate = localStorage.getItem("callerNameInitiate");
  let isZoomEnabled = JSON.parse(localStorage.getItem("isZoomEnabled"));
  let organizationName = localStorage.getItem("organizatioName");
  let currentUserName = localStorage.getItem("name");
  let callerName = localStorage.getItem("callerName");
  let lan = localStorage.getItem("i18nextLng");
  let recipentCalledID = Number(localStorage.getItem("recipentCalledID"));
  let isMeeting = JSON.parse(localStorage.getItem("isMeeting"));
  let callerID = Number(localStorage.getItem("callerID"));
  let currentUserID = Number(localStorage.getItem("userID"));
  let currentOrganization = Number(localStorage.getItem("organizationID"));
  let roomID = localStorage.getItem("acceptedRoomID");
  let newRoomID = localStorage.getItem("newRoomId");
  let isGuid = localStorage.getItem("isGuid");
  let newName = localStorage.getItem("name");
  let participantRoomId = localStorage.getItem("participantRoomId");
  let participantUID = localStorage.getItem("participantUID");
  let callTypeID = Number(localStorage.getItem("callTypeID"));
  let initiateRoomID = localStorage.getItem("initiateCallRoomID");
  let currentCallType = Number(localStorage.getItem("CallType"));
  let videoCallURL = Number(localStorage.getItem("videoCallURL"));
  let meetingTitle = localStorage.getItem("meetingTitle");
  let currentMeetingID = Number(localStorage.getItem("currentMeetingID"));
  let getMeetingHostInfo = JSON.parse(localStorage.getItem("meetinHostInfo"));
  let isMeetingVideo = JSON.parse(localStorage.getItem("isMeetingVideo"));
  let isMeetingVideoHostCheck = JSON.parse(
    localStorage.getItem("isMeetingVideoHostCheck"),
  );
  let callerGuid = localStorage.getItem("callerGuid");
  let isCaller = JSON.parse(localStorage.getItem("isCaller"));
  let recepientGuid = localStorage.getItem("receipentGuid");

  // callTypeID / callerID / acceptedRoomID outlive a group call ("0" / null /
  // 0 once it ends). The group-call values are used only when they are real;
  // otherwise (e.g. an advance / quick meeting video after an earlier group
  // call) fall through to the meeting-video room and guid.
  const isUsableId = (v) =>
    Boolean(v) && !["null", "undefined", "0"].includes(String(v));
  let RoomID =
    callTypeID === 2 && isUsableId(roomID)
      ? roomID
      : presenterViewFlag && (presenterViewHostFlag || presenterViewJoinFlag)
        ? roomID
        : isMeetingVideoHostCheck
          ? newRoomID
          : participantRoomId;
  const computedUID =
    callTypeID === 2 && callerID !== 0 && isUsableId(callerGuid)
      ? callerGuid
      : callTypeID === 2 && recipentCalledID !== 0 && isUsableId(recepientGuid)
        ? recepientGuid
        : presenterViewFlag && presenterViewJoinFlag && !presenterViewHostFlag
          ? participantUID
          : isMeetingVideoHostCheck
            ? isGuid
            : participantUID;
  // The stored guid can be missing: a participant who is first into the video
  // becomes its host (JoinMeetingVideoRequest_02 stores isGuid but leaves
  // isMeetingVideoHostCheck false and sets no participantUID), and another tab
  // can clear the keys. Only then, take this user's own guid from the live
  // roster (then any stored guid). When computedUID is usable nothing changes.
  const selfRosterGuid = Array.isArray(getAllParticipantMain)
    ? getAllParticipantMain.find(
        (p) => Number(p.userID) === Number(currentUserID),
      )?.guid
    : undefined;
  let UID = isUsableId(computedUID)
    ? computedUID
    : isUsableId(selfRosterGuid)
      ? selfRosterGuid
      : isUsableId(isGuid)
        ? isGuid
        : isUsableId(participantUID)
          ? participantUID
          : computedUID;

  const {
    leaveOneToOne,
    setJoinMeetingVideoParticipant,
    setLeaveOneToOne,
    joinPresenterForOneToOneOrGroup,
    setPresenterForOneToOneOrGroup,
    startPresenterViewOrLeaveOneToOne,
    setStartPresenterViewOrLeaveOneToOne,
    leavePresenterViewToJoinOneToOne,
    setJoiningOneToOneAfterLeavingPresenterView,
    setLeavePresenterViewToJoinOneToOne,
    setLeaveMeetingVideoForOneToOneOrGroup,
    leaveMeetingVideoForOneToOneOrGroup,
  } = useMeetingContext();

  const getDashboardVideo = getMeetingHostInfo;

  const [showNotification, setShowNotification] = useState(true);

  console.log(startRecordingState, "startRecordingState");

  console.log({ isMicActive, audioControl }, "isMicActive,audioControl");

  const [participantCounterList, setParticipantCounterList] = useState([]);

  const [participantWaitingCounterList, setParticipantWaitingCounterList] =
    useState([]);

  const [handStatus, setHandStatus] = useState(raisedUnRaisedParticipant);

  const [screenStream, setScreenStream] = useState(null);

  const isParticipantHandRaised = (participant) => {
    if (!participant?.guid) return false;
    const result = raisedHandGuids?.[participant.guid] === true;
    // TEMP DEBUG — remove once raise-hand is confirmed working live.
    console.log(
      "[RaiseHandDebug] isParticipantHandRaised for",
      participant?.name,
      "guid:",
      participant?.guid,
      "-> result:",
      result,
      "| raisedHandGuids:",
      raisedHandGuids,
    );
    return result;
  };
  //when Duplicate data come in the waiting participantListCOunter
  // when duplicate data comes in waitingParticipantsListCounter
  useEffect(() => {
    if (waitingParticipantsList?.length) {
      const uniqueParticipants = Object.values(
        waitingParticipantsList.reduce((acc, item) => {
          // Guests all have userID 0, so key them by guid
          const key = item.userID
            ? `${item.meetingID}_${item.userID}`
            : `${item.meetingID}_${item.guid}`;

          if (!acc[key]) {
            acc[key] = item; // keep first occurrence
          }

          return acc;
        }, {}),
      );

      setParticipantWaitingCounterList(uniqueParticipants);
    } else {
      setParticipantWaitingCounterList([]);
    }
  }, [waitingParticipantsList]);

  // to show a host participants waiting List Counter
  let participantWaitingListCounter = participantWaitingCounterList?.length;

  // API for check getGroupVideoCall Participants Data
  useEffect(() => {
    // A presentation viewer is not in a group call (a stale CallType === 2
    // from an earlier meeting video must not trigger the group roster).
    const isPresentationViewer =
      presenterViewFlag && presenterViewJoinFlag && !presenterViewHostFlag;
    if (currentCallType === 2 && !isMeetingVideo && !isPresentationViewer) {
      console.log("Check is currentCallType coming");
      let data = {
        RoomID: isCaller ? String(initiateRoomID) : String(roomID),
      };
      dispatch(getGroupCallParticipantsMainApi(navigate, t, data));
    }

    const handleBeforeUnload = async (event) => {
      setHandRaiseCounter(0);
      setParticipantCounterList(0);
      participantWaitingListCounter = 0;
      setGroupVideoCallAccepted([]); // Clear list when component unmounts
      setGroupCallParticipantList([]);
      setUnansweredCallParticipant([]);

      // If THIS user is the active screen sharer and closes the tab, stop the
      // screen share on the backend and re-enable the share icon for everyone.
      const isScreenShareEnabled = JSON.parse(
        localStorage.getItem("isScreenShareEnabled"),
      );
      console.log("stopShareOnTabClose check", isScreenShareEnabled);
      if (isScreenShareEnabled) {
        let participantRoomId = String(
          localStorage.getItem("participantRoomId"),
        );
        let roomID = String(localStorage.getItem("acceptedRoomID"));
        let newRoomID = String(localStorage.getItem("newRoomId"));

        let isMeetingVideoHostCheck = JSON.parse(
          localStorage.getItem("isMeetingVideoHostCheck"),
        );
        let isMeetingVideo = JSON.parse(localStorage.getItem("isMeetingVideo"));
        let userID = localStorage.getItem("userID");
        let isGuid = localStorage.getItem("isGuid");
        let participantUID = localStorage.getItem("participantUID");
        let RoomID = !isMeetingVideo
          ? roomID
          : isMeetingVideoHostCheck
            ? newRoomID
            : participantRoomId;
        let UID = !isMeetingVideo
          ? currentCallType === 2
            ? isCaller
              ? localStorage.getItem("callerGuid")
              : localStorage.getItem("receipentGuid")
            : userID
          : isMeetingVideoHostCheck
            ? isGuid
            : participantUID;
        let data = {
          RoomID: RoomID,
          ShareScreen: false,
          UID: UID,
        };
        dispatch(screenShareTriggeredGlobally(false));

        // The page is unloading, so a normal axios call would be cancelled by
        // the browser. Use fetch with `keepalive: true` so the request is
        // guaranteed to be sent even as the tab closes. (sendBeacon can't set
        // the required `_token` header, so we use keepalive fetch instead.)
        try {
          const token = JSON.parse(localStorage.getItem("token"));
          const form = new FormData();
          form.append("RequestMethod", isSharedScreenCall.RequestMethod);
          form.append("RequestData", JSON.stringify(data));
          fetch(meetingApi, {
            method: "POST",
            headers: { _token: token },
            body: form,
            keepalive: true,
          });
        } catch (error) {
          console.log("stopShareOnTabClose error", error);
        }
        localStorage.removeItem("isScreenShareEnabled");
      }

      // If THIS user is the PRESENTER who started the presentation and
      // closes the tab/browser, stop the presentation entirely for everyone
      // (StopPresenterView) rather than leaving it dangling active with no
      // one to manage it. Same reliability reasoning as above: a normal
      // axios/Redux-thunk call would be cancelled by the browser before it
      // completes, so use fetch with `keepalive: true` to guarantee delivery
      // during unload.
      if (presenterViewFlag && presenterViewHostFlag) {
        try {
          const token = JSON.parse(localStorage.getItem("token"));
          const currentMeetingIDOnClose = Number(
            localStorage.getItem("currentMeetingID"),
          );
          const roomIDOnClose = localStorage.getItem("acceptedRoomID");
          const videoCallUrlOnClose = Number(
            localStorage.getItem("videoCallURL"),
          );
          const stopPresenterData = {
            MeetingID: currentMeetingIDOnClose,
            RoomID: String(roomIDOnClose),
            VideoCallUrl: videoCallUrlOnClose,
          };
          const stopForm = new FormData();
          stopForm.append("RequestMethod", stopPresenterView.RequestMethod);
          stopForm.append("RequestData", JSON.stringify(stopPresenterData));
          fetch(meetingApi, {
            method: "POST",
            headers: { _token: token },
            body: stopForm,
            keepalive: true,
          });
        } catch (error) {
          console.log("stopPresenterViewOnTabClose error", error);
        }
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("pagehide", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("pagehide", handleBeforeUnload);
    };
  }, []);

  console.log(pendingCallParticipantList, "pendingCallParticipantList");

  // A pending invitee is only kept in the roster while still being called. The
  // backend retains rejected / unanswered / declined invitees in the pending
  // list (with a status), but they must be REMOVED from the participant list on
  // every client (caller and participants), not shown with a "Reject" status.
  const isActiveInvitee = (p) => {
    const status = String(p?.callStatus || "").toLowerCase();
    return (
      !status.includes("reject") &&
      !status.includes("unanswer") &&
      !status.includes("declin") &&
      !status.includes("left")
    );
  };

  useEffect(() => {
    // Caller roster = in-call (accepted) + pending (still ringing), deduped by
    // userID. Previously this was sourced from the pending/ringing list ONLY, so
    // once every invitee accepted/rejected/unanswered, the ringing list emptied
    // and the caller's participant list + counter went blank / 0. Merging the
    // in-call list (the same source participants already use) keeps accepted
    // users visible to the caller for the whole call.
    // Excludes anyone Dashboard.js just marked as left, in case the API response is stale.
    const recentlyLeft = Array.isArray(recentlyLeftGroupCallUserIDs)
      ? recentlyLeftGroupCallUserIDs
      : [];
    const pending = (
      Array.isArray(pendingCallParticipantList)
        ? pendingCallParticipantList
        : []
    )
      .filter(isActiveInvitee)
      .filter((p) => !recentlyLeft.includes(p.userID));
    const inCall = (
      Array.isArray(inCallParticipantList) ? inCallParticipantList : []
    ).filter((p) => !recentlyLeft.includes(p.userID));

    const mergedMap = new Map();

    // The caller never appears in the in-call/pending lists (they didn't
    // "accept" and aren't "ringing"), so seed the caller's own entry first so
    // they always see themselves in their roster.
    if (isCaller) {
      mergedMap.set(currentUserID, {
        userID: currentUserID,
        name: localStorage.getItem("name"),
        callStatus: "In Call",
        isHost: true,
      });
    }

    inCall.forEach((p) => {
      if (!mergedMap.has(p.userID)) mergedMap.set(p.userID, p);
    });
    pending.forEach((p) => {
      if (!mergedMap.has(p.userID)) mergedMap.set(p.userID, p);
    });

    // GC-DEBUG: temporary
    console.log("GC-DEBUG caller roster built", {
      isCaller,
      recentlyLeft,
      result: Array.from(mergedMap.values()).map(
        (p) => `${p.userID}:${p.name}`,
      ),
    });
    setGroupCallParticipantList(Array.from(mergedMap.values()));
  }, [
    pendingCallParticipantList,
    inCallParticipantList,
    recentlyLeftGroupCallUserIDs,
    isCaller,
    currentUserID,
  ]);

  // For InCall Participant List
  useEffect(() => {
    if (
      Array.isArray(inCallParticipantList) &&
      inCallParticipantList.length > 0
    ) {
      // Use the backend in-call list as-is. It already contains every user who
      // accepted (INCLUDING the current user), so the previous "filter out the
      // current user" step is what hid each user's own name from their list.
      //
      // Same "exclude recently left" fix as the merge effect above.
      const recentlyLeft = Array.isArray(recentlyLeftGroupCallUserIDs)
        ? recentlyLeftGroupCallUserIDs
        : [];
      setInCallParticipantsList(
        inCallParticipantList.filter(
          (p) => !recentlyLeft.includes(p.userID),
        ),
      );
    } else {
      setInCallParticipantsList([]); // no participants
    }
  }, [inCallParticipantList, recentlyLeftGroupCallUserIDs]);

  useEffect(() => {
    if (Object.keys(getAllParticipantMain)?.length > 0) {
      setParticipantCounterList(getAllParticipantMain?.length);
    }
  }, [getAllParticipantMain]);

  useEffect(() => {
    const leftUID = leavePresenterParticipant?.uid;

    // Only proceed if all flags are valid and leftUID is defined
    if (leftUID && presenterViewFlag && presenterViewHostFlag) {
      const updatedList = getAllParticipantMain.filter(
        (participant) => participant.guid !== leftUID,
      );
      const updatedRaisedHands = updatedList.filter(
        (participant) => participant.raiseHand === true,
      );
      setHandRaiseCounter(updatedRaisedHands.length);

      // if (!isMeetingVideo) {
      dispatch(updatedParticipantListForPresenter(updatedList));
      // }
    }
  }, [leavePresenterParticipant]); // 👈 optional: or just [leavePresenterParticipant]

  //Hand Raise Counter To show on Participant Counter in presenter View
  useEffect(() => {
    let dublicateData = [...getAllParticipantMain];
    const raisedHandCounter = dublicateData.filter(
      (participant) => participant.raiseHand === true,
    );
    setHandRaiseCounter(raisedHandCounter.length);
  }, [getAllParticipantMain]);

  useEffect(() => {
    if (
      Object.keys(newJoinPresenterParticipant).length > 0 &&
      presenterViewFlag &&
      presenterViewHostFlag
    ) {
      // Step 1: Remove any existing participant with the same userID or guid
      let dublicateData = [...getAllParticipantMain];
      const updatedParticipants = dublicateData.filter(
        (participant) =>
          participant.userID !== newJoinPresenterParticipant.userID &&
          participant.guid !== newJoinPresenterParticipant.guid,
      );

      // Add flag to distinguish presentation-only participant
      const participantWithFlag = {
        ...newJoinPresenterParticipant,
        joinedForPresentation: true,
      };

      updatedParticipants.push(participantWithFlag);

      dispatch(updatedParticipantListForPresenter(updatedParticipants));

      dispatch(presenterNewParticipantJoin([]));
    }
  }, [newJoinPresenterParticipant]);

  // 3️⃣ Cleanup presentation-only participants after presentation ends
  useEffect(() => {
    if (!presenterViewFlag || !presenterViewHostFlag) {
      const filteredParticipants = getAllParticipantMain.filter(
        (participant) => !participant.joinedForPresentation,
      );

      dispatch(updatedParticipantListForPresenter(filteredParticipants));
    }
  }, [presenterViewFlag, presenterViewHostFlag]);

  const otoMaximizeVideoPanel = () => {
    if (LeaveCallModalFlag === false) {
      dispatch(maximizeVideoPanelFlag(true));
      dispatch(minimizeVideoPanelFlag(false));
      dispatch(normalizeVideoPanelFlag(false));
    }
    setShowNotification(true);
  };

  const minimizeVideoPanel = () => {
    if (LeaveCallModalFlag === false) {
      dispatch(maximizeVideoPanelFlag(false));
      dispatch(minimizeVideoPanelFlag(true));
      dispatch(normalizeVideoPanelFlag(false));
    }
  };

  const closeVideoPanel = () => {
    dispatch(leaveCallModal(false));
  };

  const openVideoPanel = () => {
    dispatch(leaveCallModal(true));
    dispatch(toggleParticipantsVisibility(false));
  };

  // Leave/Cancel popup: close on any click outside it. The red end-call icon
  // is skipped (its own click already opens/closes the popup); a click inside
  // the call iframe doesn't bubble here, so it's caught via the window blur.
  useEffect(() => {
    if (LeaveCallModalFlag !== true || MinimizeVideoFlag) return undefined;
    const onOutsideClick = (e) => {
      if (leaveModalPopupRef.current?.contains(e.target)) return;
      if (e.target?.closest?.('img[alt="End Call"]')) return;
      dispatch(leaveCallModal(false));
    };
    const onWindowBlur = () => {
      if (document.activeElement?.tagName === "IFRAME")
        dispatch(leaveCallModal(false));
    };
    document.addEventListener("mousedown", onOutsideClick);
    window.addEventListener("blur", onWindowBlur);
    return () => {
      document.removeEventListener("mousedown", onOutsideClick);
      window.removeEventListener("blur", onWindowBlur);
    };
  }, [LeaveCallModalFlag, MinimizeVideoFlag, dispatch]);

  function leaveSuccess() {
    console.log("busyCall");
    localStorage.setItem("isCaller", false);
    localStorage.setItem("isMeetingVideo", false);
    const emptyArray = [];
    localStorage.setItem("callerStatusObject", JSON.stringify(emptyArray));
    localStorage.setItem("activeCall", false);
    sessionStorage.setItem("activeCallSessionforOtoandGroup", false);

    localStorage.setItem("isCaller", false);
    localStorage.setItem("acceptedRoomID", 0);
    localStorage.setItem("activeRoomID", 0);
    dispatch(normalizeVideoPanelFlag(false));
    dispatch(maximizeVideoPanelFlag(false));
    dispatch(minimizeVideoPanelFlag(false));
    dispatch(leaveCallModal(false));
    dispatch(participantPopup(false));
    // Close any chat panel this user had open — leaveSuccess() is the shared
    // cleanup called whenever THIS client leaves (meeting video as host or
    // participant, presenter, or a 1-to-1/group call), so without this the
    // chat panel (VideoChatMessagesFlag, or the meeting-group chat opened
    // via ChatBoxActiveFlag/ActiveChatBoxGS) stayed open after leaving.
    dispatch(videoChatMessagesFlag(false));
    dispatch(chatBoxActiveFlag(false));
    dispatch(activeChatBoxGS(false));
    setIsMicActive(true);
    dispatch(setRaisedUnRaisedParticiant(false));
    localStorage.setItem("MicOff", true);
    localStorage.setItem("VidOff", true);
    localStorage.setItem("handStatus", false);
    setGroupVideoCallAccepted([]); // Clear list when component unmounts
    setGroupCallParticipantList([]);
    setUnansweredCallParticipant([]);
  }

  // after presenter view is true then this funct call
  async function handlePresenterViewFunc() {
    // 🔒 LOCK
    let alreadyInMeetingVideo = JSON.parse(
      sessionStorage.getItem("alreadyInMeetingVideo"),
    );
    let isMeetingVideoHostCheck = JSON.parse(
      localStorage.getItem("isMeetingVideoHostCheck"),
    );
    if (presenterViewHostFlag) {
      if (!alreadyInMeetingVideo || leavePresenterViewToJoinOneToOne) {
        await leaveSuccess();
      }
      // Stop presenter view
      if (presenterStartedFlag) {
        console.log("busyCall");
        console.log("Check isShare Issue");
        console.log(RoomID, "Check isShare Issue");
        if (iframeCurrent && iframeCurrent.contentWindow) {
          iframeCurrent.contentWindow.postMessage("ScreenShare", "*");
        }
        let data = {
          MeetingID: currentMeetingID,
          RoomID: String(RoomID),
          VideoCallUrl: videoCallURL,
        };
        sessionStorage.setItem("StopPresenterViewAwait", true);
        setLeavePresenterViewToJoinOneToOne(false);
        console.log("stopPresenterViewMainApi");

        // Stop a running presentation recording first; a presenter who came from meeting video shares that session, so its recording must keep running
        if (
          isZoomEnabled &&
          !alreadyInMeetingVideo &&
          (pauseRecordingState || resumeRecordingState)
        ) {
          await onStopRecording();
        }

        if (stopApiCalledRef.current) return;

        stopApiCalledRef.current = true; // 🔒 LOCK
        await dispatch(
          stopPresenterViewMainApi(
            navigate,
            t,
            data,
            leavePresenterViewToJoinOneToOne ? 3 : 0,
            setLeaveMeetingVideoForOneToOneOrGroup,
            setJoiningOneToOneAfterLeavingPresenterView,
            setLeavePresenterViewToJoinOneToOne,
            stopApiCalledRef,
          ),
        );
      } else {
        console.log("busyCall");
        let data = {
          RoomID: String(RoomID),
          UserGUID: String(UID),
          Name: String(newName),
        };
        console.log("leavePresenterViewMainApi");
        await dispatch(
          leavePresenterViewMainApi(
            navigate,
            t,
            data,
            leavePresenterViewToJoinOneToOne ? 3 : 2,
            setLeaveMeetingVideoForOneToOneOrGroup,
            setJoiningOneToOneAfterLeavingPresenterView,
            setLeavePresenterViewToJoinOneToOne,
          ),
        );
      }
    } else {
      if (presenterViewJoinFlag) {
        console.log("participantUIDparticipantUID", typeof participantUID);
        // A viewer who joined the presentation from meeting video also
        // leaves the meeting video. Built before LeavePresenterView because
        // its response clears the room/guid keys.
        const leaveMeetingVideoData = {
          RoomID: String(
            isMeetingVideoHostCheck ? newRoomID : participantRoomId,
          ),
          UserGUID: String(UID),
          Name: String(newName),
          IsHost: isMeetingVideoHostCheck ? true : false,
          MeetingID: Number(currentMeetingID),
        };
        // Leave presenter view
        if (isMeetingVideoHostCheck) {
          dispatch(videoIconOrButtonState(false));
        } else {
          dispatch(participantVideoButtonState(false));
        }
        // presenterViewJoinFlag is true here, which guarantees this user is
        // a PRESENTATION VIEWER (not its host) — even when they're also the
        // overall meeting organizer (isMeetingVideoHostCheck === true). The
        // outer `UID` (line ~357) is `isMeetingVideoHostCheck ? isGuid :
        // participantUID`, so for an organizer it always resolves to
        // isGuid — which JoinPresenterView's success handler never sets for
        // a non-rejoining join (it only writes participantUID in that case,
        // see joinPresenterViewMainApi). That sent a null/stale GUID to
        // LeavePresenterView. Use participantUID directly — it's always the
        // correct identifier for a presentation viewer, regardless of
        // overall meeting-host status.
        let data = {
          RoomID: String(RoomID),
          UserGUID: String(
            // In meeting video the presentation was joined with the meeting
            // guid and participantUID is not stored, so it can be null here.
            [
              alreadyInMeetingVideo ? UID : participantUID,
              participantUID,
              UID,
              isGuid,
            ].find(isUsableId) ?? participantUID,
          ),
          Name: String(newName),
        };
        console.log("leavePresenterViewMainApi");
        await dispatch(
          leavePresenterViewMainApi(
            navigate,
            t,
            data,
            leavePresenterViewToJoinOneToOne ? 3 : 2,
            setLeaveMeetingVideoForOneToOneOrGroup,
            setJoiningOneToOneAfterLeavingPresenterView,
            setLeavePresenterViewToJoinOneToOne,
          ),
        );
        if (alreadyInMeetingVideo && !leavePresenterViewToJoinOneToOne) {
          dispatch(setRaisedUnRaisedParticiant(false));
          dispatch(LeaveMeetingVideo(leaveMeetingVideoData, navigate, t));
        }
        leaveSuccess();
      }
    }
  }

  const endCallParticipant = async () => {
    try {
      if (iframeCurrent && iframeCurrent.contentWindow !== null) {
        console.log("busyCall");
        setIsMicActive(true);
        iframeCurrent.contentWindow.postMessage("leaveSession", "*");
        await new Promise((resolve) => setTimeout(resolve, 100)); // 100ms delay
      }
    } catch (error) {
      console.error("src/components/layout/talk/videoCallScreen/videoCallHeader/videoCallNormalHeader.js:", error);
    }

    if (getDashboardVideo?.isDashboardVideo === false) {
      console.log("Check isCaller True");
      let Data = {
        OrganizationID: currentOrganization,
        RoomID: roomID,
        IsCaller: false,
        CallTypeID: callTypeID,
      };
      console.log("Check LeaveCall new");
      if (isZoomEnabled) {
        if (globallyScreenShare) {
          console.log("Check LeaveCall new");
          await dispatch(screenShareTriggeredGlobally(false));
        }
      }
      dispatch(LeaveCall(Data, navigate, t));
      dispatch(normalizeVideoPanelFlag(false));
      dispatch(maximizeVideoPanelFlag(false));
      dispatch(minimizeVideoPanelFlag(false));
      localStorage.setItem("activeCall", false);
      sessionStorage.setItem("activeCallSessionforOtoandGroup", false);

      localStorage.setItem("isMeetingVideo", false);
      localStorage.setItem("acceptedRoomID", 0);
      localStorage.setItem("activeRoomID", 0);
      localStorage.removeItem("currentHostUserID");
      localStorage.removeItem("isHost");
      localStorage.removeItem("isNewHost");
      localStorage.setItem("MicOff", true);
      localStorage.setItem("VidOff", true);
    } else if (isMeeting === true) {
      const meetHostFlag = JSON.parse(localStorage.getItem("meetinHostInfo"));
      if (
        presenterViewFlag &&
        (presenterViewHostFlag || presenterViewJoinFlag)
      ) {
        console.log("busyCall");
        handlePresenterViewFunc();
      } else if (isMeetingVideo && isMeetingVideoHostCheck) {
        console.log("busyCall");
        let Data = {
          RoomID: String(newRoomID),
          UserGUID: String(UID),
          Name: String(newName),
          IsHost: meetHostFlag?.isHost ? true : false,
          MeetingID: Number(currentMeetingID),
        };

        dispatch(LeaveMeetingVideo(Data, navigate, t));
      } else if (isMeetingVideo) {
        dispatch(toggleParticipantsVisibility(false));
        let Data = {
          RoomID: String(participantRoomId),
          UserGUID: String(UID),
          Name: String(newName),
          IsHost: meetHostFlag?.isHost ? true : false,
          MeetingID: Number(currentMeetingID),
        };
        dispatch(setRaisedUnRaisedParticiant(false));

        dispatch(LeaveMeetingVideo(Data, navigate, t));
      }
      dispatch(normalizeVideoPanelFlag(false));
      dispatch(maximizeVideoPanelFlag(false));
      dispatch(minimizeVideoPanelFlag(false));
      localStorage.setItem("activeCall", false);
      sessionStorage.setItem("activeCallSessionforOtoandGroup", false);

      localStorage.setItem("isMeeting", false);
      sessionStorage.removeItem("isMeeting");
      localStorage.setItem("acceptedRecipientID", 0);
      localStorage.setItem("acceptedRoomID", 0);
      localStorage.setItem("activeRoomID", 0);
      localStorage.setItem("MicOff", true);
      localStorage.setItem("VidOff", true);
    }
  };

  // Open the meeting / presenter GROUP chat keyed by the meeting talkGroupID,
  // mirroring AgendaViewer's groupChatInitiation so every participant shares one
  // channel (fixes undelivered messages + stale 1:1 chat in presenter/meeting video).
  const openMeetingGroupChat = async (talkChatID) => {
    if (!talkChatID || talkChatID === 0) return;
    await dispatch(createShoutAllScreen(false));
    await dispatch(addNewChatScreen(false));
    await dispatch(footerActionStatus(false));
    await dispatch(createGroupScreen(false));
    await dispatch(recentChatFlag(true));
    await dispatch(activeChatBoxGS(true));
    await dispatch(headerShowHideStatus(true));
    await dispatch(footerShowHideStatus(true));
    setMeetingChatGroupID(talkChatID);
    let chatGroupData = {
      UserID: currentUserID,
      ChannelID: currentOrganization,
      GroupID: talkChatID,
      NumberOfMessages: 50,
      OffsetMessage: 0,
    };
    await dispatch(
      GetAllUserChats(navigate, currentUserID, currentOrganization, t),
    );
    await dispatch(GetGroupMessages(navigate, chatGroupData, t));
    await dispatch(
      GetAllUsers(navigate, currentUserID, currentOrganization, t),
    );
    await dispatch(
      GetAllUsersGroupsRoomsList(
        navigate,
        currentUserID,
        currentOrganization,
        t,
      ),
    );
  };

  // After chats load, select the meeting group record, force its display name to
  // the meeting title, and activate it as a group ("G") chat.
  useEffect(() => {
    if (
      AllUserChats?.AllUserChatsData !== null &&
      AllUserChats?.AllUserChatsData !== undefined &&
      Object.keys(AllUserChats?.AllUserChatsData).length > 0 &&
      meetingChatGroupID !== 0
    ) {
      let allChatMessages = AllUserChats?.AllUserChatsData;
      const foundRecord = allChatMessages?.allMessages?.find(
        (item) => item.id === meetingChatGroupID,
      );
      if (foundRecord) {
        const groupRecord = {
          ...foundRecord,
          fullName: meetingTitle?.trim() || foundRecord.fullName,
          name: meetingTitle?.trim() || foundRecord.name,
        };
        dispatch(chatBoxActiveFlag(true));
        localStorage.setItem("ActiveChatType", "G");
        localStorage.setItem("activeOtoChatID", meetingChatGroupID);
        dispatch(activeChat(groupRecord));
      }
      setMeetingChatGroupID(0);
    }
  }, [AllUserChats?.AllUserChatsData, meetingChatGroupID]);

  const onClickCloseChatHandler = () => {
    if (LeaveCallModalFlag === false) {
      if (VideoChatMessagesFlag === false) {
        if (isMeetingVideo || presenterViewFlag) {
          // MEETING / PRESENTER → meeting group chat (all participants, one channel)

          console.log(
            videoTalk?.talkGroupID,
            videoTalk,
            "videoTalkvideoTalkvideoTalk",
          );
          openMeetingGroupChat(videoTalk?.talkGroupID);
        } else {
          // 1:1 video call → existing one-to-one chat (unchanged)
          if (callerID === currentUserID) {
            let activeChatData = {
              id: VideoRecipentData.userID,
              fullName:
                VideoRecipentData?.recipients?.[0]?.userName ??
                VideoRecipentData?.userName ??
                "",
              imgURL: "",
              messageBody: "",
              messageDate: "",
              notiCount: 0,
              messageType: "O",
              isOnline: false,
              companyName: organizationName,
              sentDate: "",
              receivedDate: "",
              seenDate: "",
              attachmentLocation: "",
              senderID: currentUserID,
              admin: 0,
              isBlock: 0,
            };
            dispatch(activeChat(activeChatData));
          } else if (callerID !== currentUserID) {
            let activeChatData = {
              id: callerID,
              fullName: callerNameInitiate,
              imgURL: "",
              messageBody: "",
              messageDate: "",
              notiCount: 0,
              messageType: "O",
              isOnline: false,
              companyName: organizationName,
              sentDate: "",
              receivedDate: "",
              seenDate: "",
              attachmentLocation: "",
              senderID: currentUserID,
              admin: 0,
              isBlock: 0,
            };
            dispatch(activeChat(activeChatData));
          }
          localStorage.setItem("ActiveChatType", "O");
          dispatch(chatEnableNormalFlag(true));
          let chatOTOData = {
            UserID: currentUserID,
            ChannelID: currentOrganization,
            OpponentUserId:
              callerID !== currentUserID ? callerID : recipentCalledID,
            NumberOfMessages: 50,
            OffsetMessage: 0,
          };
          dispatch(GetOTOUserMessages(navigate, chatOTOData, t));
          localStorage.setItem("ActiveChatType", "O");
          localStorage.setItem(
            "activeOtoChatID",
            callerID !== currentUserID ? callerID : recipentCalledID,
          );
        }
        dispatch(videoChatMessagesFlag(true));
        if (setVideoChatUnreadCount) setVideoChatUnreadCount(0);
      } else {
        dispatch(videoChatMessagesFlag(false));
      }
    }
  };

  const closeParticipantHandler = (flag, value) => {
    console.log(flag, "CheckFlagFlag");
    if (flag === 1) {
      let check = priticipantListModalFlagForHost ? false : true;
      dispatch(participantWaitingListBox(check));
    } else if (flag === 2) {
      let check = priticipantListModalFlagForNonHost ? false : true;
      dispatch(toggleParticipantsVisibility(check));
    }

    if (!isMeetingVideo && isCaller) {
      if (LeaveCallModalFlag === false) {
        if (ParticipantPopupFlag === false) {
          dispatch(participantPopup(true));
        } else {
          dispatch(participantPopup(false));
        }
      }
    }
  };

  const normalizeScreen = () => {
    if (LeaveCallModalFlag === false) {
      dispatch(normalizeVideoPanelFlag(true));
      dispatch(maximizeVideoPanelFlag(false));
      dispatch(minimizeVideoPanelFlag(false));
    }
  };

  const cancelLeaveCallOption = () => {
    dispatch(leaveCallModal(false));
    dispatch(toggleParticipantsVisibility(false));
  };

  // for Host leave Call
  const leaveCall = async (flag, flag2, flag3, flag4) => {
    console.log("Check isCaller True");
    let UID = isMeetingVideoHostCheck ? isGuid : participantUID;
    try {
      if (!presenterStartedFlag) {
        if (iframeCurrent && iframeCurrent.contentWindow !== null) {
          console.log("busyCall");
          iframeCurrent.contentWindow.postMessage("leaveSession", "*");
          await new Promise((resolve) => setTimeout(resolve, 100)); // 100ms delay
        }
      }
    } catch (error) {
      console.log("busyCall", error);
    }
    if (isMeeting === true) {
      console.log("busyCall");

      if (
        presenterViewFlag &&
        (presenterViewHostFlag || presenterViewJoinFlag)
      ) {
        console.log("busyCall");
        handlePresenterViewFunc();
      } else if (isMeetingVideo && isMeetingVideoHostCheck) {
        console.log("busyCall");
        let isSharedSceenEnable = JSON.parse(
          localStorage.getItem("isSharedSceenEnable"),
        );
        if (isZoomEnabled) {
          if (isSharedSceenEnable && !globallyScreenShare) {
            console.log("busyCall");
            let isMeetingVideoHostCheck = JSON.parse(
              localStorage.getItem("isMeetingVideoHostCheck"),
            );
            let isGuid = localStorage.getItem("isGuid");
            let RoomID =
              isMeetingVideo && isMeetingVideoHostCheck ? newRoomID : null;

            let UID = isMeetingVideo && isMeetingVideoHostCheck ? isGuid : null;
            let data = {
              RoomID: RoomID,
              ShareScreen: false,
              UID: UID,
            };
            dispatch(screenShareTriggeredGlobally(false));
            await dispatch(isSharedScreenTriggeredApi(navigate, t, data));
          }

          if (pauseRecordingState || resumeRecordingState) {
            console.log("busyCall");

            console.log("Stop Recording Check");
            await onStopRecording();
            await new Promise((resolve) => setTimeout(resolve, 100));
          }
          //Jab Recording On Ho aur Host Stop krday toh
        }

        console.log("busyCall");
        let Data = {
          RoomID: String(newRoomID),
          UserGUID: String(UID),
          Name: String(newName),
          IsHost: isMeetingVideoHostCheck ? true : false,
          MeetingID: Number(currentMeetingID),
        };
        await dispatch(LeaveMeetingVideo(Data, navigate, t));
        leaveSuccess();
      } else if (isMeetingVideo) {
        let isSharedSceenEnable = JSON.parse(
          localStorage.getItem("isSharedSceenEnable"),
        );
        console.log("busyCall");
        if (isZoomEnabled) {
          if (isSharedSceenEnable && !globallyScreenShare) {
            console.log("busyCall");
            let participantRoomId = localStorage.getItem("participantRoomId");
            let isMeetingVideoHostCheck = JSON.parse(
              localStorage.getItem("isMeetingVideoHostCheck"),
            );
            let participantUID = String(localStorage.getItem("participantUID"));
            let RoomID =
              isMeetingVideo && !isMeetingVideoHostCheck
                ? participantRoomId
                : null;

            let UID =
              isMeetingVideo && !isMeetingVideoHostCheck
                ? participantUID
                : null;
            let data = {
              RoomID: RoomID,
              ShareScreen: false,
              UID: UID,
            };
            dispatch(screenShareTriggeredGlobally(false));
            await dispatch(isSharedScreenTriggeredApi(navigate, t, data));
          }
        }
        let Data = {
          RoomID: String(participantRoomId),
          UserGUID: String(UID),
          Name: String(newName),
          IsHost: isMeetingVideoHostCheck ? true : false,
          MeetingID: Number(currentMeetingID),
        };

        await dispatch(setRaisedUnRaisedParticiant(false));
        await dispatch(LeaveMeetingVideo(Data, navigate, t));
        leaveSuccess();
      } else if (getDashboardVideo?.isDashboardVideo === false) {
        console.log("Check isCaller True");
        let Data = {
          OrganizationID: currentOrganization,
          RoomID: initiateRoomID,
          IsCaller: true,
          CallTypeID: currentCallType,
        };
        await console.log("Check LeaveCall new");
        dispatch(LeaveCall(Data, navigate, t));
        leaveSuccess();
      }
    } else if (getDashboardVideo?.isDashboardVideo === false) {
      console.log("Check isCaller True");
      let Data = {
        OrganizationID: currentOrganization,
        RoomID: initiateRoomID,
        IsCaller: true,
        CallTypeID: currentCallType,
      };
      await console.log("Check LeaveCall new");
      dispatch(LeaveCall(Data, navigate, t));
      leaveSuccess();
    }

    if (flag) {
      await dispatch(leaveMeetingVideoOnlogout(false));
      dispatch(leaveMeetingOnlogout(true));
    }
    if (flag2) {
      dispatch(endMeetingStatusForQuickMeetingVideo(false));
      dispatch(endMeetingStatusForQuickMeetingModal(true));
    }
    if (flag3) {
      await dispatch(leaveMeetingVideoOnEndStatusMqtt(false));
      dispatch(leaveMeetingOnEndStatusMqtt(true));
    }
  };

  useEffect(() => {
    try {
      if (leaveMeetingVideoOnLogoutResponse) {
        console.log("busyCall");
        leaveCall(true, false, false, false);
      }
    } catch (error) {
      console.error("src/components/layout/talk/videoCallScreen/videoCallHeader/videoCallNormalHeader.js:", error);
    }
  }, [leaveMeetingVideoOnLogoutResponse]);

  useEffect(() => {
    try {
      if (closeQuickMeetingVideoReducer) {
        console.log("busyCall");
        leaveCall(false, true, false, false);
      }
    } catch (error) {
      console.error("src/components/layout/talk/videoCallScreen/videoCallHeader/videoCallNormalHeader.js:", error);
    }
  }, [closeQuickMeetingVideoReducer]);

  useEffect(() => {
    try {
      if (leaveMeetingVideoOnEndStatusMqttFlag) {
        console.log("busyCall");
        leaveCall(false, false, true, false);
      }
    } catch (error) {
      console.error("src/components/layout/talk/videoCallScreen/videoCallHeader/videoCallNormalHeader.js:", error);
    }
  }, [leaveMeetingVideoOnEndStatusMqttFlag]);

  const leaveCallForNonMeating = async (flag) => {
    try {
      if (iframeCurrent && iframeCurrent.contentWindow !== null) {
        console.log("busyCall");
        iframeCurrent.contentWindow.postMessage("leaveSession", "*");
        await new Promise((resolve) => setTimeout(resolve, 100)); // 100ms delay
      }
    } catch (error) {
      console.error("src/components/layout/talk/videoCallScreen/videoCallHeader/videoCallNormalHeader.js:", error);
    }
    try {
      let isZoomEnabled = JSON.parse(localStorage.getItem("isZoomEnabled"));
      let isMeetingVideoHostCheck = JSON.parse(
        localStorage.getItem("isMeetingVideoHostCheck"),
      );
      let initiateCallRoomID = localStorage.getItem("initiateCallRoomID");
      let acceptedRoomID = localStorage.getItem("acceptedRoomID");
      let activeRoomID = localStorage.getItem("activeRoomID");
      let isCaller = JSON.parse(localStorage.getItem("isCaller"));

      localStorage.removeItem("currentHostUserID");
      localStorage.removeItem("isHost");
      localStorage.removeItem("isNewHost");
      setGroupCallParticipantList([]);
      setGroupVideoCallAccepted([]);
      setUnansweredCallParticipant([]);
      // Stale-raised-hand fix: don't let a hand raised in this call carry
      // over as "still raised" into the next meeting/presentation joined
      // in this tab.
      dispatch(resetRaisedHandGuids());
      let isSharedSceenEnable = JSON.parse(
        localStorage.getItem("isSharedSceenEnable"),
      );

      if (isZoomEnabled) {
        if (isSharedSceenEnable && !globallyScreenShare) {
          console.log("busyCall");
          let acceptedRoomID = localStorage.getItem("acceptedRoomID");
          let isMeetingVideo = JSON.parse(
            localStorage.getItem("isMeetingVideo"),
          );
          let userID = String(localStorage.getItem("userID"));
          let RoomID = !isMeetingVideo ? acceptedRoomID : null;

          let UID = !isMeetingVideo
            ? currentCallType === 2
              ? isCaller
                ? localStorage.getItem("callerGuid")
                : localStorage.getItem("receipentGuid")
              : userID
            : null;
          let data = {
            RoomID: RoomID,
            ShareScreen: false,
            UID: UID,
          };
          dispatch(screenShareTriggeredGlobally(false));
          await dispatch(isSharedScreenTriggeredApi(navigate, t, data));
        }
      }
      console.log("Check isCaller True");
      if (isZoomEnabled) {
        if (isCaller && (currentCallType === 1 || currentCallType === 2)) {
          console.log("Check isCaller True");
          onStopRecording();
        }
      }

      let RoomID;
      if (isMeeting) {
        if (isZoomEnabled) {
          RoomID = String(acceptedRoomID);
          if (isCaller) {
            RoomID = String(initiateCallRoomID);
          }
        } else {
          RoomID = acceptedRoomID;
        }
      } else {
        if (isZoomEnabled) {
          console.log("Check LeaveCall new", initiateCallRoomID);
          console.log("Check LeaveCall new", activeRoomID);
          console.log("Check LeaveCall new");
          RoomID = String(initiateCallRoomID);
        } else {
          RoomID = activeRoomID;
        }
      }

      console.log("busyCall");
      let Data = {
        OrganizationID: currentOrganization,
        RoomID: RoomID,
        IsCaller: isCaller ? true : false,
        CallTypeID: callTypeID,
      };
      console.log("Check LeaveCall new");
      await dispatch(LeaveCall(Data, navigate, t));
      localStorage.setItem("isCaller", false);
      localStorage.setItem("isMeetingVideo", false);
      const emptyArray = [];
      localStorage.setItem("callerStatusObject", JSON.stringify(emptyArray));
      localStorage.setItem("activeCall", false);
      sessionStorage.setItem("activeCallSessionforOtoandGroup", false);

      localStorage.setItem("isCaller", false);
      localStorage.setItem("acceptedRoomID", 0);
      localStorage.setItem("activeRoomID", 0);
      dispatch(normalizeVideoPanelFlag(false));
      dispatch(maximizeVideoPanelFlag(false));
      dispatch(minimizeVideoPanelFlag(false));
      dispatch(leaveCallModal(false));
      dispatch(participantPopup(false));
      localStorage.setItem("MicOff", true);
      localStorage.setItem("VidOff", true);
      sessionStorage.setItem("NonMeetingVideoCall", false);
      let onlyLeaveCall = JSON.parse(localStorage.getItem("onlyLeaveCall"));
      if (
        onlyLeaveCall === null ||
        onlyLeaveCall === undefined ||
        onlyLeaveCall === false
      ) {
        if (flag === 1) {
          if (!unansweredFlagForOneToOneCall) {
            setJoinMeetingVideoParticipant(true);
          } else {
            dispatch(unansweredOneToOneCall(false));
          }
          setLeaveOneToOne(false);
        } else if (flag === 2) {
          setLeaveOneToOne(false);
          setPresenterForOneToOneOrGroup(false);
          // CR(0012249): this is the OTHER "Join Presentation" trigger —
          // fires after a participant who was in an active 1:1/group call
          // confirms leaving it to join the presentation instead (see
          // AgendaViewer.js's onClickStopPresenter, activeCallState branch).
          // Same waiting-room gate as the direct-click path there:
          // joinPresenterViewMainApi now fires later, from
          // maxParticipantVideoCallComponent.js, only once the host
          // approves.
          // The presentation room saved earlier wins; acceptedRoomID is the call's room
          let presentationRoomID = String(
            [
              localStorage.getItem("presentationRoomID"),
              localStorage.getItem("acceptedRoomID"),
            ].find(isValidRoomID) ?? localStorage.getItem("acceptedRoomID"),
          );
          localStorage.setItem("presentationRoomID", presentationRoomID);
          dispatch(presentationJoinFlowFlag(true));
          dispatch(maxParticipantVideoCallPanel(true));
        } else if (flag === 3) {
          setLeaveOneToOne(false);
          let currentMeetingVideoURL = localStorage.getItem("videoCallURL");
          setStartPresenterViewOrLeaveOneToOne(false);
          dispatch(maxParticipantVideoCallPanel(false));
          let data = {
            VideoCallURL: String(currentMeetingVideoURL || ""),
            Guid: "",
            WasInVideo: false,
          };

          dispatch(
            openPresenterViewMainApi(
              t,
              navigate,
              data,
              advanceMeetingModalID,
              4,
            ),
          );
        }
      } else {
        localStorage.removeItem("onlyLeaveCall");
        setLeaveOneToOne(false);
      }
    } catch (error) {
      console.error("src/components/layout/talk/videoCallScreen/videoCallHeader/videoCallNormalHeader.js:", error);
    }
  };

  useEffect(() => {
    try {
      if (leaveOneToOne) {
        leaveCallForNonMeating(
          joinPresenterForOneToOneOrGroup
            ? 2
            : startPresenterViewOrLeaveOneToOne
              ? 3
              : 1,
        );
      }
    } catch (error) {
      console.error("src/components/layout/talk/videoCallScreen/videoCallHeader/videoCallNormalHeader.js:", error);
    }
  }, [leaveOneToOne]);

  useEffect(() => {
    try {
      if (leavePresenterViewToJoinOneToOne) {
        participantLeaveCall();
      }
    } catch (error) {
      console.error("src/components/layout/talk/videoCallScreen/videoCallHeader/videoCallNormalHeader.js:", error);
    }
  }, [leavePresenterViewToJoinOneToOne]);

  useEffect(() => {
    try {
      if (leaveMeetingVideoForOneToOneOrGroup) {
        participantLeaveCall();
      }
    } catch (error) {
      console.error("src/components/layout/talk/videoCallScreen/videoCallHeader/videoCallNormalHeader.js:", error);
    }
  }, [leaveMeetingVideoForOneToOneOrGroup]);

  // For Participant Leave Call
  const participantLeaveCall = async () => {
    console.log("busyCall");
    if (presenterViewFlag && (presenterViewHostFlag || presenterViewJoinFlag)) {
      if (presenterViewJoinFlag) {
        dispatch(toggleParticipantsVisibility(false));
      } else {
        dispatch(participantWaitingListBox(false));
      }
    }
    let meetHostFlag = JSON.parse(localStorage.getItem("meetinHostInfo"));
    let isMeeting = JSON.parse(localStorage.getItem("isMeeting"));
    let isMeetingVideo = JSON.parse(localStorage.getItem("isMeetingVideo"));
    let isMeetingVideoHostCheck = JSON.parse(
      localStorage.getItem("isMeetingVideoHostCheck"),
    );

    if (isMeeting === true) {
      console.log("busyCall");
      if (
        presenterViewFlag &&
        (presenterViewHostFlag || presenterViewJoinFlag)
      ) {
        console.log("busyCall");
        handlePresenterViewFunc();
      } else if (isMeetingVideo && isMeetingVideoHostCheck) {
        console.log("busyCall");
        try {
          if (iframeCurrent && iframeCurrent.contentWindow !== null) {
            console.log("busyCall");
            iframeCurrent.contentWindow.postMessage("leaveSession", "*");
            await new Promise((resolve) => setTimeout(resolve, 100)); // 100ms delay
          }
        } catch (error) {
          console.error("src/components/layout/talk/videoCallScreen/videoCallHeader/videoCallNormalHeader.js:", error);
        }
        localStorage.removeItem("currentHostUserID");
        localStorage.removeItem("isHost");
        localStorage.removeItem("isNewHost");

        // when host share screen then leave meeting Video
        let isSharedSceenEnable = JSON.parse(
          localStorage.getItem("isSharedSceenEnable"),
        );
        console.log("busyCall");
        if (isZoomEnabled) {
          if (isSharedSceenEnable && !globallyScreenShare) {
            console.log("busyCall");
            console.log("busyCall");
            let isMeetingVideoHostCheck = JSON.parse(
              localStorage.getItem("isMeetingVideoHostCheck"),
            );
            let isGuid = localStorage.getItem("isGuid");
            let RoomID =
              isMeetingVideo && isMeetingVideoHostCheck
                ? String(newRoomID)
                : null;

            let UID =
              isMeetingVideo && isMeetingVideoHostCheck ? String(isGuid) : null;
            let data = {
              RoomID: RoomID,
              ShareScreen: false,
              UID: UID,
            };
            dispatch(screenShareTriggeredGlobally(false));
            await dispatch(isSharedScreenTriggeredApi(navigate, t, data));
          }
        }
        console.log("busyCall");
        let Data = {
          RoomID: String(RoomID),
          UserGUID: String(UID),
          Name: String(newName),
          IsHost: isMeetingVideoHostCheck ? true : false,
          MeetingID: Number(currentMeetingID),
        };
        if (leaveMeetingVideoForOneToOneOrGroup) {
          dispatch(setRaisedUnRaisedParticiant(false));
          await dispatch(
            LeaveMeetingVideo(
              Data,
              navigate,
              t,
              3,
              null,
              setJoiningOneToOneAfterLeavingPresenterView,
              setLeaveMeetingVideoForOneToOneOrGroup,
            ),
          );
        } else {
          await dispatch(LeaveMeetingVideo(Data, navigate, t));
        }
        localStorage.setItem("isCaller", false);
        localStorage.setItem("isMeetingVideo", false);
        const emptyArray = [];
        localStorage.setItem("callerStatusObject", JSON.stringify(emptyArray));
        localStorage.setItem("activeCall", false);
        sessionStorage.setItem("activeCallSessionforOtoandGroup", false);

        localStorage.setItem("isCaller", false);
        localStorage.setItem("acceptedRoomID", 0);
        localStorage.setItem("activeRoomID", 0);
        dispatch(normalizeVideoPanelFlag(false));
        dispatch(maximizeVideoPanelFlag(false));
        dispatch(minimizeVideoPanelFlag(false));
        dispatch(leaveCallModal(false));
        dispatch(participantPopup(false));
        localStorage.setItem("MicOff", true);
        localStorage.setItem("VidOff", true);
      } else if (isMeetingVideo) {
        localStorage.removeItem("currentHostUserID");
        localStorage.removeItem("isHost");
        localStorage.removeItem("isNewHost");
        try {
          if (iframeCurrent && iframeCurrent.contentWindow !== null) {
            console.log("busyCall");
            iframeCurrent.contentWindow.postMessage("leaveSession", "*");
            await new Promise((resolve) => setTimeout(resolve, 100)); // 100ms delay
          }
        } catch (error) {
          console.error("src/components/layout/talk/videoCallScreen/videoCallHeader/videoCallNormalHeader.js:", error);
        }
        console.log("busyCall");
        let isSharedSceenEnable = JSON.parse(
          localStorage.getItem("isSharedSceenEnable"),
        );
        // when Participant share screen then leave meeting Video
        if (isZoomEnabled) {
          if (isSharedSceenEnable && !globallyScreenShare) {
            console.log("busyCall");
            let participantRoomId = String(
              localStorage.getItem("participantRoomId"),
            );
            let isMeetingVideoHostCheck = JSON.parse(
              localStorage.getItem("isMeetingVideoHostCheck"),
            );
            let participantUID = String(localStorage.getItem("participantUID"));
            let RoomID =
              isMeetingVideo && !isMeetingVideoHostCheck
                ? participantRoomId
                : null;

            let UID =
              isMeetingVideo && !isMeetingVideoHostCheck
                ? participantUID
                : null;
            let data = {
              RoomID: RoomID,
              ShareScreen: false,
              UID: UID,
            };
            dispatch(screenShareTriggeredGlobally(false));
            await dispatch(isSharedScreenTriggeredApi(navigate, t, data));
          }
        }
        console.log("busyCall");
        let Data = {
          RoomID: String(RoomID),
          UserGUID: String(UID),
          Name: String(newName),
          IsHost: isMeetingVideoHostCheck ? true : false,
          MeetingID: Number(currentMeetingID),
        };
        dispatch(setRaisedUnRaisedParticiant(false));
        await dispatch(
          LeaveMeetingVideo(
            Data,
            navigate,
            t,
            leaveMeetingVideoForOneToOneOrGroup ? 3 : 0,
            null,
            setJoiningOneToOneAfterLeavingPresenterView,
            setLeaveMeetingVideoForOneToOneOrGroup,
          ),
        );
        localStorage.setItem("isCaller", false);
        localStorage.setItem("isMeetingVideo", false);
        const emptyArray = [];
        localStorage.setItem("callerStatusObject", JSON.stringify(emptyArray));
        localStorage.setItem("activeCall", false);
        sessionStorage.setItem("activeCallSessionforOtoandGroup", false);

        localStorage.setItem("isCaller", false);
        localStorage.setItem("acceptedRoomID", 0);
        localStorage.setItem("activeRoomID", 0);
        dispatch(normalizeVideoPanelFlag(false));
        dispatch(maximizeVideoPanelFlag(false));
        dispatch(minimizeVideoPanelFlag(false));
        dispatch(leaveCallModal(false));
        dispatch(participantPopup(false));
        localStorage.setItem("MicOff", true);
        localStorage.setItem("VidOff", true);
      } else {
        console.log("busyCall");
        leaveCallForNonMeating(0);
      }
    } else if (
      // isMeeting === false &&
      meetHostFlag?.isDashboardVideo === false
    ) {
      console.log("busyCall");
      leaveCallForNonMeating(0);
    }
  };

  const closeNotification = () => {
    setShowNotification(false);
  };

  const copyToClipboardd = () => {
    let data = {
      MeetingId: Number(currentMeetingID),
    };
    dispatch(getMeetingGuestVideoMainApi(navigate, t, data));
    show(t("Link-copied"), "success");
  };

  useEffect(() => {
    // Use setTimeout to hide the notification after 4 seconds
    if (showNotification === true) {
      const timeoutId = setTimeout(() => {
        setShowNotification(false);
      }, 4000);
      // Clear the timeout when the component unmounts to avoid memory leaks
      return () => clearTimeout(timeoutId);
    }
  }, [showNotification]);

  const videoHideUnHideForHost = (flag) => {
    console.log("VidOn 123", flag);
    // Set the HideVideo flag based on videoControlForParticipant
    if (!isZoomEnabled || !disableBeforeJoinZoom) {
      console.log("VidOn 123", flag);
      dispatch(setVideoControlHost(flag));
      let data = {
        RoomID: String(RoomID),
        HideVideo: !!flag, // Ensuring it's a boolean
        UID: String(UID),
        MeetingID: Number(currentMeetingID),
      };

      // Dispatch the API request with the data
      dispatch(hideUnhideSelfMainApi(navigate, t, data, 1));
    }
  };

  const muteUnMuteForHost = (flag) => {
    if (!isZoomEnabled || !disableBeforeJoinZoom) {
      // Prepare data for the API request
      dispatch(setAudioControlHost(flag));

      let data = {
        RoomID: String(RoomID),
        IsMuted: !!flag, // Ensuring it's a boolean
        UID: String(UID),
        MeetingID: currentMeetingID,
      };

      // Dispatch the API request with the data
      dispatch(muteUnMuteSelfMainApi(navigate, t, data, 1));
    }
  };

  const raiseUnRaiseForParticipant = (flag) => {
    if (!isZoomEnabled || !disableBeforeJoinZoom) {
      // Group call keeps its own room/guid keys; meeting video and
      // presentation participants use the room/uid computed above.
      const isGroupCallHand =
        callTypeID === 2 && !presenterViewFlag && !isMeetingVideo;
      const handRoomID = isGroupCallHand
        ? localStorage.getItem("groupCallRoomId")
        : RoomID;
      const handUID = isGroupCallHand
        ? isCaller
          ? localStorage.getItem("callerGuid")
          : localStorage.getItem("receipentGuid")
        : UID;
      dispatch(
        raiseUnRaisedHandMainApi(navigate, t, {
          RoomID: String(handRoomID),
          UID: String(handUID),
          IsHandRaised: flag,
        }),
      );
    }
  };

  useEffect(() => {
    try {
      if (makeParticipantAsHost) {
        if (participantUID === makeParticipantAsHost.newHost.guid) {
          dispatch(makeParticipantHost([], false));
        }
      }
    } catch (error) {
      console.error("src/components/layout/talk/videoCallScreen/videoCallHeader/videoCallNormalHeader.js:", error);
    }
  }, [makeParticipantAsHost]);

  const getMeetingTitle = () => {
    const isMeetingVideo = JSON.parse(localStorage.getItem("isMeetingVideo"));
    const callTypeID = Number(localStorage.getItem("callTypeID"));

    if (isMeetingVideo) {
      return meetingTitle?.trim();
    }
    if (presenterViewHostFlag || presenterViewJoinFlag) {
      return meetingTitle?.trim();
    }
    if (callTypeID === 2 && !presenterViewHostFlag && !presenterViewJoinFlag) {
      return t("Group-call");
    }
    if (
      currentUserName !== VideoRecipentData.userName &&
      Object.keys(VideoRecipentData).length > 0
    ) {
      return (
        VideoRecipentData.userName ||
        VideoRecipentData.recipients?.[0]?.userName
      );
    }

    if (Object.keys(VideoRecipentData).length === 0) {
      return callerName;
    }

    return null;
  };

  const handleScreenShareButton = async () => {
    if (!isZoomEnabled || !disableBeforeJoinZoom) {
      if (!LeaveCallModalFlag) {
        const iframe = iframeCurrent;
        if (iframe && iframe.contentWindow) {
          try {
            // Store current video and mic states
            const currentMicState = audioControl;
            const currentVideoState = videoControl;

            sessionStorage.setItem("isNonPresenterScreenShare", true);

            sessionStorage.setItem("nonPresenter", true);

            // Browser detection
            const isFirefox = navigator.userAgent
              .toLowerCase()
              .includes("firefox");
            const isSafari = /^((?!chrome|android).)*safari/i.test(
              navigator.userAgent,
            );
            const isEdge = navigator.userAgent.toLowerCase().includes("edg");

            if (isFirefox || isSafari) {
              // Firefox and Safari: immediate postMessage
              iframe.contentWindow.postMessage("ScreenShare", "*");
            } else if (isEdge) {
              setTimeout(() => {
                iframe?.contentWindow?.postMessage("ScreenShare", "*");
              }, 500);
            } else {
              setTimeout(() => {
                iframe?.contentWindow?.postMessage("ScreenShare", "*");
              }, 1000);
            }
          } catch (error) {
            console.error("Screen share failed:", error);
          }
        }
      }
    }
  };

  // Recording controls: the meeting-video host, or — during a presentation —
  // only the presenter (the meeting host watching it gets none).
  const showRecordingControls = Boolean(
    isMeeting &&
      ((isMeetingVideo &&
        isMeetingVideoHostCheck &&
        !presenterViewJoinFlag &&
        !presenterViewHostFlag) ||
        (presenterViewFlag && presenterViewHostFlag)),
  );
  // Everyone else (meeting-video / presentation participants and the meeting
  // host watching a presentation) only sees a read-only dot while recording.
  const showRecordingIndicator = Boolean(
    isZoomEnabled &&
      isMeeting &&
      (isMeetingVideo || presenterViewFlag) &&
      !showRecordingControls &&
      (pauseRecordingState || resumeRecordingState),
  );

  return (
    <>
      <Row className='mb-4'>
        <Col
          lg={8}
          md={8}
          sm={12}
          className='mt-1 d-flex justify-content-start align-items-center gap-2'>
          <p
            className={
              presenterViewFlag && MinimizeVideoFlag && isMeetingVideo
                ? "title-for-presenter"
                : "title-heading"
            }>
            {getMeetingTitle()}
          </p>
          {MaximizeVideoFlag === true &&
            showNotification === true &&
            !presenterViewFlag && (
              <div className='Notification-maximize'>
                <p className='Notification-text'>
                  {t("Minimize-call-to-see-the-screen")}
                </p>
                <img
                  className='cursor-pointer'
                  src={CloseNotification}
                  onClick={closeNotification}
                  alt='Close Notification'
                />
              </div>
            )}
        </Col>

        <Col lg={4} md={4} sm={12} className='normal-screen-top-icons'>
          <div
            className={
              LeaveCallModalFlag === true ||
              (isZoomEnabled && disableBeforeJoinZoom)
                ? "grayScaleImage"
                : showRecordingControls
                  ? "cursor-pointer meeting-Recording-State"
                  : // Read-only dot (or nothing): not clickable, so no pointer cursor
                    "recording-indicator-state"
            }>
            {isZoomEnabled && (
              <>
                {showRecordingControls ? (
                  <>
                    {/* if Recording is start */}
                    {startRecordingState && (
                      <div
                        className='start-Recording-div'
                        onClick={onStartRecording}>
                        <Tooltip
                          placement={presenterViewFlag ? "bottom" : "topRight"}
                          title={t("Start-recording")}
                          overlayClassName={
                            presenterViewFlag
                              ? "zindexing-for-presenter-tooltip"
                              : ""
                          }>
                          <img
                            src={StartRecordLarge}
                            className='Start-Record-Button'
                            alt='Record'
                          />
                        </Tooltip>
                      </div>
                    )}

                    {/* if Recording is Pause and Stop */}
                    {pauseRecordingState && (
                      <div className={"Record-Start-Background-MeetingVideo"}>
                        <Tooltip
                          placement={presenterViewFlag ? "bottom" : "topRight"}
                          title={t("Stop-recording")}
                          overlayClassName={
                            presenterViewFlag
                              ? "zindexing-for-presenter-tooltip"
                              : ""
                          }>
                          <img
                            src={StartRecordSmall}
                            onClick={onStopRecording}
                            className='Bunch-Start-Record-Button-2'
                            alt='Record'
                          />
                        </Tooltip>
                        <p className='Recording-text'>{t("Recording...")}</p>

                        <Tooltip
                          placement={presenterViewFlag ? "bottom" : "topRight"}
                          title={t("Pause-recording")}
                          overlayClassName={
                            presenterViewFlag
                              ? "zindexing-for-presenter-tooltip"
                              : ""
                          }>
                          <img
                            src={RecordStart}
                            onClick={onPauseRecording}
                            className='Bunch-Start-Record-Button'
                            alt='Record'
                          />
                        </Tooltip>
                      </div>
                    )}

                    {/* if Recording is Pause and Resume */}
                    {resumeRecordingState && (
                      <div
                        className={"Record-Start-BackgroundRed-VideoMeeting"}>
                        <p className={"RecordingPaused-text-videoMeeting"}>
                          {t("Recording-paused")}
                        </p>
                        <Tooltip
                          placement={presenterViewFlag ? "bottom" : "topRight"}
                          title={t("Resume-recording")}
                          overlayClassName={
                            presenterViewFlag
                              ? "zindexing-for-presenter-tooltip"
                              : ""
                          }>
                          <img
                            src={RecordPlay}
                            className='Bunch-Start-RecordingPaused-Button'
                            alt='Record'
                            onClick={onResumeRecording}
                          />
                        </Tooltip>
                      </div>
                    )}
                  </>
                ) : showRecordingIndicator ? (
                  <Tooltip
                    placement={presenterViewFlag ? "bottom" : "topRight"}
                    title={
                      pauseRecordingState
                        ? t("Recording...")
                        : t("Recording-paused")
                    }
                    overlayClassName={
                      presenterViewFlag ? "zindexing-for-presenter-tooltip" : ""
                    }>
                    <img
                      src={StartRecordLarge}
                      className={
                        pauseRecordingState
                          ? "Start-Record-Button recording-indicator-live"
                          : "Start-Record-Button"
                      }
                      style={{
                        pointerEvents: "none",
                        opacity: pauseRecordingState ? 1 : 0.5,
                        // Paused: red dot turns grey
                        filter: pauseRecordingState ? "none" : "grayscale(1)",
                      }}
                      alt='Recording'
                    />
                  </Tooltip>
                ) : null}
              </>
            )}
          </div>

          <div
            className={
              LeaveCallModalFlag === true ||
              (isZoomEnabled && disableBeforeJoinZoom)
                ? "grayScaleImage"
                : !isMicActive
                  ? "cursor-pointer active-state"
                  : "inactive-state"
            }>
            <Tooltip
              placement={presenterViewFlag ? "bottom" : "topRight"}
              title={
                getMeetingHostInfo?.isDashboardVideo
                  ? audioControl
                    ? t("Enable-mic")
                    : t("Disable-mic")
                  : isMicActive
                    ? t("Disable-mic")
                    : t("Enable-mic")
              }
              overlayClassName={
                presenterViewFlag ? "zindexing-for-presenter-tooltip" : ""
              }>
              <img
                src={
                  getMeetingHostInfo?.isDashboardVideo
                    ? audioControl
                      ? MicOff
                      : MicOn
                    : isMicActive
                      ? MicOn
                      : MicOff
                }
                onClick={() =>
                  getMeetingHostInfo?.isDashboardVideo
                    ? muteUnMuteForHost(audioControl ? false : true)
                    : disableBeforeJoinZoom
                      ? null
                      : disableMic()
                }
                alt='Mic'
              />
            </Tooltip>
          </div>
          <div
            className={
              LeaveCallModalFlag === true ||
              (isZoomEnabled && disableBeforeJoinZoom)
                ? "grayScaleImage"
                : !isVideoActive
                  ? "cursor-pointer active-state"
                  : "inactive-state"
            }>
            <Tooltip
              placement={presenterViewFlag ? "bottom" : "topRight"}
              overlayClassName={
                presenterViewFlag ? "zindexing-for-presenter-tooltip" : ""
              }
              title={
                getMeetingHostInfo?.isDashboardVideo
                  ? videoControl
                    ? t("Enable-video")
                    : t("Disable-video")
                  : isVideoActive
                    ? t("Disable-video")
                    : t("Enable-video")
              }>
              <img
                src={
                  getMeetingHostInfo?.isDashboardVideo
                    ? videoControl
                      ? VideoOff
                      : VideoOn
                    : isVideoActive
                      ? VideoOn
                      : VideoOff
                }
                onClick={() =>
                  getMeetingHostInfo?.isDashboardVideo
                    ? videoHideUnHideForHost(videoControl ? false : true)
                    : disableBeforeJoinZoom
                      ? null
                      : disableVideo()
                }
                alt='Video'
              />
            </Tooltip>
          </div>
          <div
            className={
              LeaveCallModalFlag === true ||
              (isZoomEnabled && disableBeforeJoinZoom)
                ? "grayScaleImage"
                : presenterViewFlag && presenterViewHostFlag
                  ? "presenterImage"
                  : presenterViewFlag && presenterViewJoinFlag
                    ? "presenterImage"
                    : globallyScreenShare
                      ? "presenterImage"
                      : "screenShare-Toggle inactive-state"
            }>
            <Tooltip
              placement={presenterViewFlag ? "bottom" : "topRight"}
              overlayClassName={
                presenterViewFlag ? "zindexing-for-presenter-tooltip" : ""
              }
              title={
                isScreenActive || (presenterViewFlag && presenterViewHostFlag)
                  ? t("Stop-sharing")
                  : t("Screen-share")
              }>
              <img
                onClick={
                  (!presenterViewFlag && !globallyScreenShare) ||
                  (isZoomEnabled && disableBeforeJoinZoom)
                    ? handleScreenShareButton
                    : null
                }
                src={NonActiveScreenShare}
                alt='Screen Share'
              />
            </Tooltip>
          </div>

          {(currentCallType === 1 || isMeetingVideo || presenterViewFlag) &&
            checkFeatureIDAvailability(3) &&
            videoTalk?.isChat === true && (
              <div
                className={
                  LeaveCallModalFlag || (isZoomEnabled && disableBeforeJoinZoom)
                    ? "grayScaleImage"
                    : "screenShare-Toggle inactive-state"
                }>
                <Tooltip placement='topRight' title={t("Chat")}>
                  <span
                    style={{ position: "relative", display: "inline-block" }}>
                    <img
                      onClick={onClickCloseChatHandler}
                      src={ChatIcon}
                      alt='Chat'
                    />
                    {(isMeetingVideo || presenterViewFlag) &&
                      VideoChatMessagesFlag === false &&
                      videoChatUnreadCount > 0 && (
                        <span
                          style={{
                            position: "absolute",
                            top: "-6px",
                            right: "-6px",
                            minWidth: "16px",
                            height: "16px",
                            padding: "0 4px",
                            borderRadius: "8px",
                            background:
                              "linear-gradient(to left, #49dbdb 0%, #6172d6 100%)",
                            color: "#fff",
                            fontSize: "10px",
                            lineHeight: "16px",
                            textAlign: "center",
                            fontWeight: 600,
                          }}>
                          {convertNumbersInString(
                            String(videoChatUnreadCount),
                            localStorage.getItem("i18nextLng") || "en",
                          )}
                        </span>
                      )}
                  </span>
                </Tooltip>
              </div>
            )}

          {(!presenterViewHostFlag && getMeetingHostInfo?.isDashboardVideo) ||
          (!getMeetingHostInfo?.isDashboardVideo && callTypeID === 2) ? (
            <div
              className={
                LeaveCallModalFlag === true ||
                (isZoomEnabled && disableBeforeJoinZoom)
                  ? "grayScaleImage"
                  : !raisedUnRaisedParticipant
                    ? "inactive-state"
                    : "cursor-pointer active-state"
              }>
              <Tooltip
                placement={
                  presenterViewJoinFlag && !presenterViewHostFlag
                    ? "bottom"
                    : "topRight"
                }
                overlayClassName={
                  presenterViewJoinFlag ? "zindexing-for-presenter-tooltip" : ""
                }
                title={
                  raisedUnRaisedParticipant ? t("Lower-hand") : t("Raise-hand")
                }>
                <img
                  onClick={() =>
                    raiseUnRaiseForParticipant(!raisedUnRaisedParticipant)
                  }
                  src={raisedUnRaisedParticipant ? LowerHand : RaiseHand}
                  alt='Raise Hand'
                />
              </Tooltip>
            </div>
          ) : null}

          {/* Meeting-video host, or the presenter of a running presentation (never a presentation viewer) */}
          {(!presenterViewFlag && getMeetingHostInfo?.isHost) ||
          (presenterViewFlag && presenterViewHostFlag) ? (
            <div
              className={
                LeaveCallModalFlag
                  ? "grayScaleImage"
                  : "screenShare-Toggle inactive-state"
              }>
              <Tooltip
                placement={presenterViewFlag ? "bottom" : "topRight"}
                overlayClassName={
                  presenterViewFlag ? "zindexing-for-presenter-tooltip" : ""
                }
                title={t("Copy-link")}>
                <img
                  onClick={copyToClipboardd}
                  src={CopyLink}
                  alt='Copy Link'
                />
              </Tooltip>
            </div>
          ) : null}

          {!isZoomEnabled && (
            <>
              {MaximizeVideoFlag && (
                <div
                  className={
                    LeaveCallModalFlag === true ||
                    (isZoomEnabled && disableBeforeJoinZoom)
                      ? "grayScaleImage"
                      : presenterViewFlag && !presenterViewHostFlag
                        ? "presenterImage"
                        : "screenShare-Toggle"
                  }>
                  <Tooltip
                    placement={presenterViewFlag ? "bottom" : "topRight"}
                    overlayClassName={
                      presenterViewFlag ? "zindexing-for-presenter-tooltip" : ""
                    }
                    title={t("Layout")}>
                    <img
                      className={"cursor-pointer"}
                      onClick={
                        presenterViewFlag &&
                        !presenterViewHostFlag &&
                        !JSON.parse(localStorage.getItem("isMeetingVideo"))
                          ? null
                          : layoutCurrentChange
                      }
                      src={showTile ? TileView : SidebarView}
                      alt='Layout Change'
                    />
                  </Tooltip>
                </div>
              )}
            </>
          )}

          {(presenterViewFlag && presenterViewHostFlag) ||
          (presenterViewFlag && presenterViewJoinFlag) ||
          (isMeetingVideo && !presenterViewFlag && !presenterViewHostFlag) ||
          (currentCallType === 2 &&
            !presenterViewJoinFlag &&
            !presenterViewHostFlag) ||
          (currentCallType === 3 &&
            !presenterViewFlag &&
            !presenterViewHostFlag) ? (
            <div className={"position-relative"}>
              {ParticipantPopupFlag === true ? (
                <>
                  <div className='cursor-pointer active-state'>
                    <img
                      src={ActiveParticipantIcon}
                      onClick={() => {
                        // ✅ If viewer (not caller, not host, not dashboard)
                        if (
                          !isCaller &&
                          !isMeetingVideo &&
                          !getMeetingHostInfo.isHost &&
                          !presenterViewHostFlag &&
                          !presenterViewJoinFlag &&
                          !getMeetingHostInfo.isDashboard
                        ) {
                          dispatch(participantPopup(false));
                          return; // Stop here, don't call handler
                        }

                        // ✅ Existing logic for caller/host
                        // During an active presentation, role is decided ONLY
                        // by whether THIS user is presenting it
                        // (presenterViewHostFlag) — not by overall meeting
                        // organizer status — so an organizer who is just
                        // viewing someone else's presentation correctly opens
                        // the viewer list, not the (now-empty) host panel.
                        const isEffectiveHostForParticipantPanel =
                          presenterViewFlag
                            ? presenterViewHostFlag
                            : getMeetingHostInfo.isHost;
                        const role = isEffectiveHostForParticipantPanel ? 1 : 2;
                        closeParticipantHandler(role, true);
                      }}
                      alt='Active participants'
                    />
                  </div>
                  <div className='participants-list'>
                    {!isCaller &&
                    !getMeetingHostInfo.isHost &&
                    !presenterViewHostFlag &&
                    !getMeetingHostInfo.isDashboard
                      ? /* ===== VIEWER LIST (MERGED) ===== */
                        (() => {
                          // Excludes anyone recently left, same as the caller list.
                          const recentlyLeftViewer = Array.isArray(
                            recentlyLeftGroupCallUserIDs,
                          )
                            ? recentlyLeftGroupCallUserIDs
                            : [];
                          // Merge inCall and pending lists, removing duplicates by userID
                          const inCallList = (
                            Array.isArray(inCallParticipantsList)
                              ? inCallParticipantsList
                              : []
                          ).filter(
                            (p) => !recentlyLeftViewer.includes(p.userID),
                          );
                          // Drop rejected / unanswered / declined invitees so they
                          // are removed from the participant list (not shown).
                          const pendingList = (
                            Array.isArray(pendingCallParticipantList)
                              ? pendingCallParticipantList
                              : []
                          )
                            .filter(isActiveInvitee)
                            .filter(
                              (p) => !recentlyLeftViewer.includes(p.userID),
                            );

                          // Create a Map to deduplicate by userID
                          const mergedMap = new Map();

                          // Add inCall participants first
                          inCallList.forEach((participant) => {
                            mergedMap.set(participant.userID, {
                              ...participant,
                              callStatus: "In Call", // or whatever status you want
                            });
                          });

                          // Add pending participants (won't override existing if same userID)
                          pendingList.forEach((participant) => {
                            if (!mergedMap.has(participant.userID)) {
                              mergedMap.set(participant.userID, {
                                ...participant,
                                callStatus: participant.callStatus || "Pending",
                              });
                            }
                          });

                          const mergedParticipants = Array.from(
                            mergedMap.values(),
                          );
                          // GC-DEBUG: temporary
                          console.log("GC-DEBUG viewer list rendered", {
                            recentlyLeftViewer,
                            inCallParticipantsList: (
                              inCallParticipantsList || []
                            ).map((p) => `${p.userID}:${p.name}`),
                            result: mergedParticipants.map(
                              (p) => `${p.userID}:${p.name}`,
                            ),
                          });

                          return mergedParticipants.length > 0
                            ? mergedParticipants.map((participant, index) => (
                                <Row className='m-0' key={index}>
                                  <Col className='p-0' lg={12} md={12} sm={12}>
                                    <p className='participant-name'>
                                      {participant.name}
                                      {participant.isHost && (
                                        <span className='ms-1'>(Caller)</span>
                                      )}
                                      {(participant.userID === currentUserID
                                        ? raisedUnRaisedParticipant
                                        : isParticipantHandRaised(
                                            participant,
                                          )) && (
                                        <img
                                          src={RaiseHand}
                                          alt='Hand raised'
                                          width={14}
                                          height={14}
                                        />
                                      )}
                                    </p>
                                  </Col>
                                </Row>
                              ))
                            : null;
                        })()
                      : /* ===== CALLER LIST ===== */
                        isCaller && (
                          <>
                            {groupCallParticipantList !== null &&
                            groupCallParticipantList.length > 0
                              ? groupCallParticipantList.map(
                                  (participantData, index) => {
                                    const displayStatus =
                                      participantData.callStatusID === 4
                                        ? t("Calling")
                                        : participantData.callStatus;

                                    const isMatchingParticipant =
                                      groupVideoCallAccepted.some(
                                        (user) =>
                                          user.recepientID ===
                                            participantData.userID &&
                                          user.recepientName ===
                                            participantData.name,
                                      );

                                    const isMatchingParticipantUnanswered =
                                      unansweredCallParticipant.some(
                                        (user) =>
                                          user.recepientID ===
                                            participantData.userID &&
                                          user.recepientName ===
                                            participantData.name,
                                      );

                                    return (
                                      <Row className='m-0' key={index}>
                                        <Col
                                          className='p-0'
                                          lg={8}
                                          md={8}
                                          sm={12}>
                                          <p className='participant-name'>
                                            {participantData.name}
                                            {(participantData.userID ===
                                            currentUserID
                                              ? raisedUnRaisedParticipant
                                              : isParticipantHandRaised(
                                                  participantData,
                                                )) && (
                                              <img
                                                src={RaiseHand}
                                                alt='Hand raised'
                                                width={14}
                                                height={14}
                                              />
                                            )}
                                          </p>
                                        </Col>
                                        <Col
                                          className='d-flex justify-content-end align-items-baseline gap-3 p-0'
                                          lg={4}
                                          md={4}
                                          sm={12}>
                                          {isMatchingParticipant ? (
                                            <p className='participant-state'>
                                              {t("Accepted")}
                                            </p>
                                          ) : isMatchingParticipantUnanswered ? (
                                            <p className='participant-state'>
                                              {t("Unanswered")}
                                            </p>
                                          ) : (
                                            <p className='participant-state'>
                                              {displayStatus}
                                            </p>
                                          )}
                                        </Col>
                                      </Row>
                                    );
                                  },
                                )
                              : null}
                          </>
                        )}
                  </div>
                </>
              ) : (
                <Tooltip placement='topRight' title={t("Participants")}>
                  <div
                    className={
                      LeaveCallModalFlag === true
                        ? "grayScaleImage"
                        : "inactive-state"
                    }>
                    <img
                      src={ParticipantsIcon}
                      onClick={() => {
                        if (
                          !isCaller &&
                          !isMeetingVideo &&
                          !getMeetingHostInfo.isHost &&
                          !presenterViewHostFlag &&
                          !presenterViewJoinFlag &&
                          !getMeetingHostInfo.isDashboard
                        ) {
                          // JUST TOGGLE PARTICIPANT POPUP
                          dispatch(participantPopup(!ParticipantPopupFlag));
                          return; // ⛔ STOP HERE — DO NOT CALL closeParticipantHandler
                        }

                        // During an active presentation, role is decided ONLY
                        // by whether THIS user is presenting it
                        // (presenterViewHostFlag) — not by overall meeting
                        // organizer status. Otherwise, fall back to the
                        // regular meeting-host check exactly as before.
                        const isEffectiveHostForParticipantPanel =
                          presenterViewFlag
                            ? presenterViewHostFlag
                            : getMeetingHostInfo.isHost;

                        const role = isEffectiveHostForParticipantPanel ? 1 : 2;
                        const flag = isEffectiveHostForParticipantPanel
                          ? false
                          : true;

                        closeParticipantHandler(role, flag);
                      }}
                      alt='Participants'
                    />
                  </div>
                </Tooltip>
              )}

              {presenterViewFlag && presenterViewHostFlag ? (
                <>
                  {handRaiseCounter > 0 && (
                    <span className='HandRaise-Counter-for-Presenter'>
                      {convertNumbersInString(handRaiseCounter, lan)}
                    </span>
                  )}
                </>
              ) : (
                <>
                  {!presenterViewJoinFlag && (
                    <div className='main-icon-div'>
                      {isMeetingVideo && isMeetingVideoHostCheck && (
                        <>
                          {handRaiseCounter > 0 && (
                            <span className='HandRaise-Counter-for-participant'>
                              {convertNumbersInString(handRaiseCounter, lan)}
                            </span>
                          )}
                        </>
                      )}
                      <span className='participants-counter-For-Host'>
                        {console.log(
                          "isDashboardVideoCounter",
                          participantCounterList,
                          getMeetingHostInfo,
                        )}
                        {getMeetingHostInfo?.isDashboardVideo ? (
                          <>
                            {console.log(
                              "isFor Host or Participant",
                              participantCounterList,
                            )}

                            {convertNumbersInString(
                              participantCounterList,
                              lan,
                            )}
                          </>
                        ) : (
                          <>
                            {console.log(
                              "isFor Host or Participant",
                              groupCallParticipantList,
                            )}

                            {convertNumbersInString(
                              !isCaller &&
                                !isMeetingVideo &&
                                !getMeetingHostInfo.isHost &&
                                !getMeetingHostInfo.isDashboard
                                ? /* ===== NON-CALLER: Merge both lists count ===== */
                                  (() => {
                                    const inCallList = Array.isArray(
                                      inCallParticipantsList,
                                    )
                                      ? inCallParticipantsList
                                      : [];
                                    const pendingList = (
                                      Array.isArray(pendingCallParticipantList)
                                        ? pendingCallParticipantList
                                        : []
                                    ).filter(isActiveInvitee);

                                    // Merge and deduplicate by userID
                                    const mergedSet = new Set();

                                    inCallList.forEach((p) =>
                                      mergedSet.add(p.userID),
                                    );
                                    pendingList.forEach((p) =>
                                      mergedSet.add(p.userID),
                                    );

                                    return mergedSet.size;
                                  })()
                                : /* ===== CALLER: Show group participants count ===== */
                                  Array.isArray(groupCallParticipantList) &&
                                    groupCallParticipantList?.length,
                              lan,
                            )}
                          </>
                        )}
                      </span>
                      {participantWaitingListCounter > 0 && (
                        <span className='participants-counter-For-Host-waiting-counter'>
                          {convertNumbersInString(
                            participantWaitingListCounter,
                            lan,
                          )}
                        </span>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          ) : null}

          <Tooltip
            placement={presenterViewFlag ? "bottom" : "topRight"}
            overlayClassName={
              presenterViewFlag ? "zindexing-for-presenter-tooltip" : ""
            }
            title={t("Minimize")}>
            <div
              onClick={minimizeVideoPanel}
              className={
                LeaveCallModalFlag === true
                  ? "grayScaleImage"
                  : "inactive-state"
              }>
              <img src={MinimizeIcon} alt='Minimize' />
            </div>
          </Tooltip>

          {LeaveCallModalFlag === true && callerID === currentUserID ? (
            <div className='active-state-end'>
              <Tooltip title={t("Cancel")}>
                <img
                  onClick={cancelLeaveCallOption}
                  src={videoEndIcon}
                  alt='End Call'
                />
              </Tooltip>
            </div>
          ) : (LeaveCallModalFlag === false && callerID === currentUserID) ||
            getMeetingHostInfo?.isDashboardVideo ? (
            // open={false} while the leave popup is open: the cursor is still
            // on the icon, so the tooltip would stay on top of the popup.
            <Tooltip
              open={LeaveCallModalFlag ? false : undefined}
              placement={presenterViewFlag ? "bottomRight" : "topRight"}
              overlayClassName={
                presenterViewFlag ? "zindexing-for-presenter-tooltip" : ""
              }
              title={
                isMeetingVideo ? t("Leave-meeting-video-call") : t("End-call")
              }>
              <div className='inactive-state'>
                <img
                  className='cursor-pointer'
                  src={CallEndRedIcon}
                  onClick={openVideoPanel}
                  alt='End Call'
                />
              </div>
            </Tooltip>
          ) : LeaveCallModalFlag === false && callerID !== currentUserID ? (
            <Tooltip
              open={LeaveCallModalFlag ? false : undefined}
              placement={presenterViewFlag ? "bottomRight" : "topRight"}
              overlayClassName={
                presenterViewFlag ? "zindexing-for-presenter-tooltip" : ""
              }
              title={
                isMeetingVideo ? t("Leave-meeting-video-call") : t("Leave-call")
              }>
              <div className='inactive-state'>
                <img
                  className='cursor-pointer'
                  src={CallEndRedIcon}
                  onClick={endCallParticipant}
                  alt='End Call'
                />
              </div>
            </Tooltip>
          ) : null}

          {(NormalizeVideoFlag || MaximizeVideoFlag) && (
            <Tooltip
              placement={presenterViewFlag ? "bottom" : "topRight"}
              overlayClassName={
                presenterViewFlag ? "zindexing-for-presenter-tooltip" : ""
              }
              title={
                NormalizeVideoFlag
                  ? t("Expand")
                  : MaximizeVideoFlag
                    ? t("Collapse")
                    : null
              }>
              <div
                className={
                  LeaveCallModalFlag === true
                    ? "grayScaleImage"
                    : presenterViewFlag &&
                        (presenterViewHostFlag || presenterViewJoinFlag)
                      ? "presenterImage"
                      : "inactive-state"
                }>
                <img
                  src={
                    NormalizeVideoFlag
                      ? ExpandIcon
                      : MaximizeVideoFlag ||
                          (!presenterViewFlag &&
                            (!presenterViewHostFlag || !presenterViewJoinFlag))
                        ? NormalizeIcon
                        : null
                  }
                  onClick={
                    NormalizeVideoFlag
                      ? otoMaximizeVideoPanel
                      : presenterViewFlag &&
                          MaximizeVideoFlag &&
                          (presenterViewHostFlag || presenterViewJoinFlag)
                        ? null
                        : MaximizeVideoFlag
                          ? normalizeScreen
                          : null
                  }
                  alt={
                    NormalizeVideoFlag
                      ? "Expand"
                      : MaximizeVideoFlag
                        ? "Maximize"
                        : null
                  }
                />
              </div>
            </Tooltip>
          )}
        </Col>
      </Row>
      <>
        <>
          <div ref={leaveModalPopupRef}>
            {LeaveCallModalFlag === true && !MinimizeVideoFlag ? (
              <div className='leave-meeting-options leave-meeting-options-position'>
                <div className='leave-meeting-options__inner'>
                  {editorRole.role === "Organizer" ? (
                    <>
                      <Button
                        className='leave-meeting-options__btn leave-meeting-red-button'
                        text={
                          presenterViewFlag && presenterViewHostFlag
                            ? t("Stop-presentation")
                            : presenterViewFlag && presenterViewJoinFlag
                              ? t("Leave-presentation")
                              : isMeetingVideo
                                ? t("Leave-meeting-video-call")
                                : t("End-call")
                        }
                        onClick={() => leaveCall(false, false, false, false)}
                      />
                      <Button
                        className='leave-meeting-options__btn leave-meeting-gray-button'
                        text={t("Cancel")}
                        onClick={closeVideoPanel}
                      />
                    </>
                  ) : (
                    <>
                      <Button
                        className='leave-meeting-options__btn leave-meeting-red-button'
                        text={
                          presenterViewFlag && presenterViewHostFlag
                            ? t("Stop-presentation")
                            : presenterViewFlag && presenterViewJoinFlag
                              ? t("Leave-presentation")
                              : isMeetingVideo
                                ? t("Leave-meeting-video-call")
                                : t("End-call")
                        }
                        onClick={participantLeaveCall}
                      />

                      <Button
                        className='leave-meeting-options__btn leave-meeting-gray-button'
                        text={t("Cancel")}
                        onClick={closeVideoPanel}
                      />
                    </>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </>
      </>
      {SnackBar}
    </>
  );
};

export default VideoCallNormalHeader;
