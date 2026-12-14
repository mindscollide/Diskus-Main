import React, { useState, useEffect, useRef, useMemo } from "react";
import { Row, Col } from "react-bootstrap";
import { useSelector, useDispatch } from "react-redux";
import "./videoCallNormalPanel.css";
import VideoCallNormalHeader from "../videoCallHeader/videoCallNormalHeader";
import VideoPanelNormalAgenda from "./videoCallNormalAgenda";
import { LoaderPanelVideoScreen, Notification } from "../../../../elements";
import MicOff from "../../../../../assets/images/Recent Activity Icons/Video/MicOff.png";
import VideoOff from "../../../../../assets/images/Recent Activity Icons/Video/VideoOff.png";
import Raisehandselected from "../../../../../assets/images/Recent Activity Icons/Video/Raisehandselected.png";
import {
  endIndexUrl,
  extractedUrl,
  generateURLCaller,
  generateURLParticipant,
  withFreshIframeLoad,
} from "../../../../../commen/functions/urlVideoCalls";
import VideoOutgoing from "../videoCallBody/VideoMaxOutgoing";
import { useTranslation } from "react-i18next";
import VideoNewParticipantList from "../videoNewParticipantList/VideoNewParticipantList";
import { isPresentationPresenter } from "../../../../../commen/functions/presentationPresenter";
import { transferMeetingHostSuccess } from "../../../../../store/actions/Guest_Video";
import { useNavigate } from "react-router-dom";
import {
  acceptHostTransferAccessGlobalFunc,
  disableZoomBeforeJoinSession,
  getVideoCallParticipantsMainApi,
  getVideoPresentationParticipantsMainApi,
  incomingVideoCallFlag,
  isSharedScreenTriggeredApi,
  leaveCallModal,
  leavePresenterViewMainApi,
  makeHostNow,
  makeParticipantHost,
  maximizeVideoPanelFlag,
  maxParticipantVideoRemoved,
  minimizeVideoPanelFlag,
  normalizeVideoPanelFlag,
  notifyParticipantsWhenHostIsTransferred,
  participanMuteUnMuteMeeting,
  participantListWaitingListMainApi,
  participantWaitingListBox,
  presenterFlagForAlreadyInParticipantMeetingVideo,
  presenterStartedMainFlag,
  presenterViewGlobalState,
  setAudioControlHost,
  setParticipantLeaveCallForJoinNonMeetingCall,
  setParticipantRemovedFromVideobyHost,
  setRaisedUnRaisedParticiant,
  setVideoControlHost,
  startPresenterViewMainApi,
  stopPresenterViewMainApi,
  stopScreenShareOnPresenterStarting,
  toggleParticipantsVisibility,
  updatedParticipantListForPresenter,
  videoChatMessagesFlag,
} from "../../../../../store/actions/VideoFeature_actions";
import {
  chatBoxActiveFlag,
  activeChatBoxGS,
} from "../../../../../store/actions/Talk_Feature_actions";
import BlackCrossIcon from "../../../../../assets/images/BlackCrossIconModals.svg";
import NormalHostVideoCallComponent from "@/container/meeting/commonComponents/meetingVideoCall/normalHostVideoCallComponent/NormalHostVideoCallComponent";
import MaxHostVideoCallComponent from "@/container/meeting/commonComponents/meetingVideoCall/maxHostVideoCallComponent/MaxHostVideoCallComponent";
import ParticipantVideoCallComponent from "@/container/meeting/commonComponents/meetingVideoCall/maxParticipantVideoCallComponent/maxParticipantVideoCallComponent";
import NormalParticipantVideoComponent from "@/container/meeting/commonComponents/meetingVideoCall/normalParticipantVideoComponent/NormalParticipantVideoComponent";
import MaxParticipantVideoDeniedComponent from "@/container/meeting/commonComponents/meetingVideoCall/maxParticipantVideoDeniedComponent/maxParticipantVideoDeniedComponent";
import MaxParticipantVideoRemovedComponent from "@/container/meeting/commonComponents/meetingVideoCall/maxParticipantVideoRemovedComponent/maxParticipantVideoRemovedComponent";
import { LeaveMeetingVideo } from "../../../../../store/actions/NewMeetingActions";
import {
  initiateVideoCallFail,
  VideoCallResponse,
} from "../../../../../store/actions/VideoMain_actions";
import { useMeetingContext } from "../../../../../context/MeetingContext";
import { useTalkContext } from "../../../../../context/TalkContext";
import { Tooltip } from "antd";
import useSnackbar from "../../../../elements/snack_bar/useSnackbar";

const VideoPanelNormal = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const recordingToastShownRef = useRef(false);
  const hasTriggeredRecordingRef = useRef(false);
  const presentationRecordingTriggeredRef = useRef(false);
  const ActiveChatBoxGS = useSelector(
    (state) => state.talkFeatureStates.ActiveChatBoxGS,
  );
  const { activeVideoIcon, setActiveVideoIcon } = useTalkContext();

  const {
    shareScreenTrue,
    setShareScreenTrue,
    toggleVideoMinimizeNonMeeting,
    setToggleVideoMinimizeNonMeeting,
    toggleMicMinimizeNonMeeting,
    setToggleMicMinimizeNonMeeting,
    setStartRecordingState,
    setPauseRecordingState,
    setResumeRecordingState,
    startRecordingState,
    pauseRecordingState,
    resumeRecordingState,
    stopRecordingState,
    setStopRecordingState,
    iframeRef,
    setHandRaiseCounter,
    setLeavePresenterViewToJoinOneToOne,
    leavePresenterViewToJoinOneToOne,
    setJoiningOneToOneAfterLeavingPresenterView,
    setLeaveMeetingVideoForOneToOneOrGroup,
    stopApiCalledRef,
  } = useMeetingContext();

  let initiateCallRoomID = localStorage.getItem("initiateCallRoomID");

  let callAcceptedRoomID = localStorage.getItem("acceptedRoomID");

  let newRoomID = localStorage.getItem("newRoomId");

  let NewRoomID = localStorage.getItem("NewRoomID");

  let activeRoomID = localStorage.getItem("activeRoomID");

  let currentUserName = localStorage.getItem("name");

  let currentMeetingID = Number(localStorage.getItem("currentMeetingID"));

  let CallType = Number(localStorage.getItem("CallType"));

  let initiateVideoCall = JSON.parse(localStorage.getItem("initiateVideoCall"));

  let isCaller = JSON.parse(localStorage.getItem("isCaller"));

  let isMeeting = JSON.parse(localStorage.getItem("isMeeting"));

  let isMeetingVideo = JSON.parse(localStorage.getItem("isMeetingVideo"));

  let participantRoomIds = localStorage.getItem("participantRoomId");

  let isZoomEnabled = JSON.parse(localStorage.getItem("isZoomEnabled"));

  let isMeetingVideoHostChecker = JSON.parse(
    localStorage.getItem("isMeetingVideoHostCheck"),
  );

  localStorage.setItem("VideoView", "Sidebar");

  const MaximizeHostVideoFlag = useSelector(
    (state) => state.videoFeatureReducer.MaximizeHostVideoFlag,
  );
  const FullLoader = useSelector((state) => state.VideoMainReducer.FullLoader);

  const NormalizeVideoFlag = useSelector(
    (state) => state.videoFeatureReducer.NormalizeVideoFlag,
  );

  const MinimizeVideoFlag = useSelector(
    (state) => state.videoFeatureReducer.MinimizeVideoFlag,
  );

  const MaximizeVideoFlag = useSelector(
    (state) => state.videoFeatureReducer.MaximizeVideoFlag,
  );

  const VideoChatPanel = useSelector(
    (state) => state.videoFeatureReducer.VideoChatPanel,
  );

  const participantWaitinglistBox = useSelector(
    (state) => state.videoFeatureReducer.participantWaitinglistBox,
  );

  const VideoOutgoingCallFlag = useSelector(
    (state) => state.videoFeatureReducer.VideoOutgoingCallFlag,
  );

  const NormalHostVideoFlag = useSelector(
    (state) => state.videoFeatureReducer.NormalHostVideoFlag,
  );
  const VideoAgendaNormalFlag = useSelector(
    (state) => state.videoFeatureReducer.VideoAgendaNormalFlag,
  );

  const VideoMinutesMeetingNormalFlag = useSelector(
    (state) => state.videoFeatureReducer.VideoMinutesMeetingNormalFlag,
  );

  const LeaveCallModalFlag = useSelector(
    (state) => state.videoFeatureReducer.LeaveCallModalFlag,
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
  const participantRemovedFromVideobyHost = useSelector(
    (state) => state.videoFeatureReducer.participantRemovedFromVideobyHost,
  );
  const participantLeaveCallForJoinNonMeetingCall = useSelector(
    (state) =>
      state.videoFeatureReducer.participantLeaveCallForJoinNonMeetingCall,
  );

  // For acccept Join name participantList
  const getNewParticipantsMeetingJoin = useSelector(
    (state) => state.videoFeatureReducer.getNewParticipantsMeetingJoin,
  );

  const getAllParticipantMain = useSelector(
    (state) => state.videoFeatureReducer.getAllParticipantMain,
  );

  // Presentation-specific participant roster (non-host viewers of a
  // presentation). Backed by GetPresentationParticipants; kept in sync via
  // the effect below, which re-fetches whenever the canonical meeting
  // participant list changes (mute/video/raise-hand/join/leave already flow
  // into getAllParticipantMain via the existing MQTT pipeline).
  const presentationParticipantsList = useSelector(
    (state) => state.videoFeatureReducer.presentationParticipantsList,
  );
  const presentationPresenter = useSelector(
    (state) => state.videoFeatureReducer.presentationPresenter,
  );

  console.log("setHandRaiseCounter", getAllParticipantMain);
  console.log("stopApiCalled", stopApiCalledRef);

  const audioControl = useSelector(
    (state) => state.videoFeatureReducer.audioControlHost,
  );

  const videoControl = useSelector(
    (state) => state.videoFeatureReducer.videoControlHost,
  );

  const videoControlRef = useRef(videoControl);
  videoControlRef.current = videoControl;
  const audioControlRef = useRef(audioControl);
  audioControlRef.current = audioControl;

  const participantsVisible = useSelector(
    (state) => state.videoFeatureReducer.participantsVisible,
  );

  const makeParticipantAsHost = useSelector(
    (state) => state.videoFeatureReducer.makeParticipantAsHost,
  );

  const makeParticipantAsHostData = useSelector(
    (state) => state.videoFeatureReducer.makeParticipantAsHostData,
  );

  const disableBeforeJoinZoom = useSelector(
    (state) => state.videoFeatureReducer.disableBeforeJoinZoom,
  );

  const hostTransferFlag = useSelector(
    (state) => state.GuestVideoReducer.hostTransferFlag,
  );

  const accpetAccessOfHostTransfer = useSelector(
    (state) => state.videoFeatureReducer.accpetAccessOfHostTransfer,
  );

  const InitiateVideoCallData = useSelector(
    (state) => state.VideoMainReducer.InitiateVideoCallData,
  );
  const VideoCallResponseData = useSelector(
    (state) => state.VideoMainReducer.VideoCallResponseData,
  );

  const presenterViewFlag = useSelector(
    (state) => state.videoFeatureReducer.presenterViewFlag,
  );

  const presenterStartedFlag = useSelector(
    (state) => state.videoFeatureReducer.presenterStartedFlag,
  );
  console.log(presenterStartedFlag, "presenterStartedFlag");

  console.log(disableBeforeJoinZoom, "disableBeforeJoinZoom");
  console.log(iframeRef, "iframeRef");
  console.log(participantsVisible, "participantsVisible");

  const presenterViewHostFlag = useSelector(
    (state) => state.videoFeatureReducer.presenterViewHostFlag,
  );

  const presenterViewJoinFlag = useSelector(
    (state) => state.videoFeatureReducer.presenterViewJoinFlag,
  );


  // Fetch the presentation roster ONCE, the moment a non-host viewer joins
  // a presentation. From then on, PRESENTATION_PARTICIPANT_JOINED /
  // PRESENTATION_PARTICIPANT_LEFT MQTT events keep the list in sync via
  // direct, surgical Redux patches (see presentationParticipantJoinedMqtt /
  // presentationParticipantLeftMqtt in Dashboard.js) — no further API calls.
  // Deliberately NOT depending on getAllParticipantMain here: that list
  // changes for reasons unrelated to this presentation (any meeting
  // participant's mute/video/join/leave), which previously caused this
  // effect to re-fire the API repeatedly.
  const joiningPresentationView =
    presenterViewFlag && !presenterViewHostFlag && presenterViewJoinFlag;
  useEffect(() => {
    if (joiningPresentationView) {
      let presentationRoomID = localStorage.getItem("acceptedRoomID");
      if (presentationRoomID) {
        dispatch(
          getVideoPresentationParticipantsMainApi(
            { RoomID: String(presentationRoomID) },
            navigate,
            t,
          ),
        );
      }
    }
  }, [joiningPresentationView]);

  const presenterMeetingId = useSelector(
    (state) => state.videoFeatureReducer.presenterMeetingId,
  );

  const presenterParticipantAlreadyInMeetingVideo = useSelector(
    (state) =>
      state.videoFeatureReducer.presenterParticipantAlreadyInMeetingVideo,
  );

  const leavePresenterOrJoinOtherCalls = useSelector(
    (state) => state.videoFeatureReducer.leavePresenterOrJoinOtherCalls,
  );

  const stopScreenShareOnPresenter = useSelector(
    (state) => state.videoFeatureReducer.stopScreenShareOnPresenter,
  );

  const globallyScreenShare = useSelector(
    (state) => state.videoFeatureReducer.globallyScreenShare,
  );

  const leavePresenterParticipant = useSelector(
    (state) => state.videoFeatureReducer.leavePresenterParticipant,
  );

  const startPresenterTriggered = useSelector(
    (state) => state.videoFeatureReducer.startPresenterTriggered,
  );

  const notifyParticipantHostIsTransfer = useSelector(
    (state) => state.videoFeatureReducer.notifyParticipantHostIsTransfer,
  );

  console.log(
    notifyParticipantHostIsTransfer,
    "notifyParticipantHostIsTransfer",
  );

  const [allParticipant, setAllParticipant] = useState([]);

  const [participantsList, setParticipantsList] = useState([]);

  const [callerURL, setCallerURL] = useState("");
  // Recomputed only when callerURL changes, so re-renders don't reload the iframe.
  const iframeSrc = useMemo(() => withFreshIframeLoad(callerURL), [callerURL]);

  const [participantURL, setParticipantURL] = useState("");

  const [showTile, setShowTile] = useState(false);

  const [isScreenActive, setIsScreenActive] = useState(false);
  // True once the presenter's share was started for this iframe (a reconnect must not re-open the picker)
  const presenterShareStartedRef = useRef(false);
  // True from the moment the share picker is opened for an in-video user until the share really starts; a stop message in between is a cancel, not a stop
  const sharePickerPendingRef = useRef(false);

  let meetingHost = JSON.parse(localStorage.getItem("meetinHostInfo"));
  // for make host
  const [isMeetingHost, setIsMeetingHost] = useState(
    meetingHost?.isHost ? true : false,
  );
  let iframe = iframeRef.current;
  let micStatus = JSON.parse(localStorage.getItem("MicOff"));
  let vidStatus = JSON.parse(localStorage.getItem("VidOff"));

  let refinedParticipantVideoUrl = localStorage.getItem("refinedVideoUrl");
  let refinedURLCheck = JSON.parse(localStorage.getItem("refinedVideoGiven"));

  let urlFormeetingapi = localStorage.getItem("hostUrl");

  const [isMicActive, setIsMicActive] = useState(micStatus);
  const [isVideoActive, setIsVideoActive] = useState(vidStatus);
  const [isMeetinVideoCeckForParticipant, setIsMeetinVideoCeckForParticipant] =
    useState(false);

  const [show, SnackBar] = useSnackbar();

  console.log(
    {
      startRecordingState,
      pauseRecordingState,
      stopRecordingState,
      resumeRecordingState,
    },
    "checkstartRecordingState",
  );

  function validateRoomID(input) {
    try {
      // Convert input to string if not already a string
      const urlString = String(input);

      // Parse the URL
      const url = new URL(urlString);

      // Extract query parameters
      const params = new URLSearchParams(url.search);
      console.log("iframeiframe", params);
      const sessionKey = params.get("sessionKey");
      console.log("iframeiframe", params);
      if (sessionKey) {
        return true;
      }
      // Look for 'RoomID' or 'roomid' (case-insensitive)
      console.log("iframeiframe", input);
      let roomID = params.get("RoomID") || params.get("roomid");

      // Ensure RoomID is treated as a string
      roomID = String(roomID).trim();
      console.log("iframeiframe", roomID);

      console.log(
        "iframeiframe",
        /^\d+$/.test(roomID) && parseInt(roomID, 10) > 0,
      );
      // Validate RoomID - must be a number greater than 0
      return /^\d+$/.test(roomID) && parseInt(roomID, 10) > 0; // Only numbers > 0
    } catch (error) {
      // Return false for any parsing or validation error
      return false;
    }
  }

  useEffect(() => {
    if (stopScreenShareOnPresenter) {
      if (isScreenActive) {
        try {
          if (iframe && iframe.contentWindow) {
            console.log("Check ScreenShareMessage");

            setIsScreenActive(false);
            sessionStorage.setItem("nonPresenter", true);
            // Post message to iframe
            iframe.contentWindow.postMessage("ScreenShare", "*"); // Replace with actual origin
          } else {
            console.log("share screen Iframe contentWindow is not available.");
          }
        } catch (error) {
          console.error(
            "src/components/layout/talk/videoCallScreen/videoCallPanels/videoCallNormalPanel.js:",
            error,
          );
        }
      }
      let newRoomID = localStorage.getItem("newRoomId");
      let activeRoomID = localStorage.getItem("activeRoomID");
      if (newRoomID) {
        console.log("mqtt mqmqmqmqmqmq");
        localStorage.setItem("acceptedRoomID", newRoomID);
      } else {
        console.log("mqtt mqmqmqmqmqmq");
        localStorage.setItem("acceptedRoomID", activeRoomID);
      }
      console.log("mqtt mqmqmqmqmqmq");
      sessionStorage.setItem("alreadyInMeetingVideo", true);
      dispatch(participantWaitingListBox(false));
      dispatch(toggleParticipantsVisibility(false));
      dispatch(presenterViewGlobalState(currentMeetingID, true, false, true));
      dispatch(setAudioControlHost(true));
      console.log("videoHideUnHideForHost");
      dispatch(setVideoControlHost(true));
      dispatch(maximizeVideoPanelFlag(true));
      dispatch(normalizeVideoPanelFlag(false));
      dispatch(minimizeVideoPanelFlag(false));
      dispatch(stopScreenShareOnPresenterStarting(false));
    }
  }, [stopScreenShareOnPresenter]);

  useEffect(() => {
    if (
      (isMeeting &&
        isMeetingHost === false &&
        meetingHost?.isDashboardVideo === true) ||
      (presenterViewFlag && presenterViewHostFlag)
    ) {
      console.log("Check new");
      // A presentation viewer's roster comes from GetPresentationParticipants
      // (above); the generic video-call roster isn't needed for them.
      if (!leavePresenterOrJoinOtherCalls && !joiningPresentationView) {
        let Data = {
          RoomID: String(
            presenterViewFlag ? callAcceptedRoomID : participantRoomIds,
          ),
        };
        dispatch(getVideoCallParticipantsMainApi(Data, navigate, t));
      }
      setIsMeetinVideoCeckForParticipant(true);
      if (validateRoomID(refinedParticipantVideoUrl)) {
        console.log("iframeiframe", refinedParticipantVideoUrl !== callerURL);
        if (refinedParticipantVideoUrl !== callerURL) {
          console.log("iframeiframe", refinedParticipantVideoUrl);
          setCallerURL(refinedParticipantVideoUrl);
        }
      }
    }
    return () => {
      console.log("iframeiframe");
      if (callerURL !== "") {
        console.log("iframeiframe");
        setCallerURL("");
      }
      localStorage.removeItem("refinedVideoUrl");
      localStorage.removeItem("initiateCallRoomID");
      localStorage.removeItem("acceptedRoomID");
    };
  }, []);

  useEffect(() => {
    if (participantRemovedFromVideobyHost) {
      const handleLeaveSession = async () => {
        const iframe = iframeRef.current;
        if (participantRemovedFromVideobyHost && iframe?.contentWindow) {
          console.log("busyCall");

          iframe.contentWindow.postMessage("leaveSession", "*");
          await new Promise((resolve) => setTimeout(resolve, 100));
          const meetingHost = {
            isHost: false,
            isHostId: 0,
            isDashboardVideo: true,
          };
          dispatch(makeHostNow(meetingHost));
          localStorage.setItem("isMeeting", true);
          sessionStorage.setItem("isMeeting", true);
          localStorage.setItem("isMeetingVideo", false);
          localStorage.removeItem("refinedVideoUrl");
          localStorage.setItem("refinedVideoGiven", false);
          localStorage.setItem("isWebCamEnabled", false);
          localStorage.setItem("isMicEnabled", false);
          dispatch(setAudioControlHost(false));
          console.log("videoHideUnHideForHost");
          dispatch(setVideoControlHost(false));

          localStorage.setItem("meetinHostInfo", JSON.stringify(meetingHost));
          dispatch(minimizeVideoPanelFlag(false));
          dispatch(maximizeVideoPanelFlag(false));
          dispatch(maxParticipantVideoRemoved(true));
          // Close any open chat panel the moment the "removed by host" MQTT
          // is received, instead of waiting for the participant to click
          // "Close" on the removed modal.
          dispatch(videoChatMessagesFlag(false));
          dispatch(chatBoxActiveFlag(false));
          dispatch(activeChatBoxGS(false));
          // Participant room Id and usrrGuid
          let participantRoomIds = localStorage.getItem("participantRoomId");
          let participantUID = localStorage.getItem("participantUID");
          let currentMeetingID = localStorage.getItem("currentMeetingID");
          let newName = localStorage.getItem("name");
          let Data = {
            RoomID: String(participantRoomIds),
            UserGUID: String(participantUID),
            Name: String(newName),
            IsHost: false,
            MeetingID: Number(currentMeetingID),
          };
          dispatch(setRaisedUnRaisedParticiant(false));
          dispatch(LeaveMeetingVideo(Data, navigate, t));
          dispatch(setParticipantRemovedFromVideobyHost(false));
        }
      };

      handleLeaveSession();
    }
  }, [participantRemovedFromVideobyHost, iframe]);

  useEffect(() => {
    if (getAllParticipantMain?.length) {
      setAllParticipant(getAllParticipantMain);
    }
  }, [getAllParticipantMain]);

  useEffect(() => {
    const leftUID = leavePresenterParticipant?.uid;

    // Only proceed if all flags are valid and leftUID is defined
    if (leftUID && presenterViewFlag) {
      const updatedList = getAllParticipantMain.filter(
        (participant) => participant.guid !== leftUID,
      );
      const updatedRaisedHands = updatedList.filter(
        (participant) => participant.raiseHand === true,
      );
      setAllParticipant(updatedRaisedHands.length);

      console.log(updatedList, "setHandRaiseCounter");

      // if (!isMeetingVideo) {
      dispatch(updatedParticipantListForPresenter(updatedList));
      // }
    }
  }, [leavePresenterParticipant]);

  // 3️⃣ Cleanup presentation-only participants after presentation ends
  useEffect(() => {
    if (!presenterViewFlag || !presenterViewHostFlag) {
      const filteredParticipants = getAllParticipantMain.filter(
        (participant) => !participant.joinedForPresentation,
      );

      console.log(filteredParticipants, "setHandRaiseCounter");

      dispatch(updatedParticipantListForPresenter(filteredParticipants));
    }
  }, [presenterViewFlag, presenterViewHostFlag]);

  useEffect(() => {
    if (participantLeaveCallForJoinNonMeetingCall) {
      const handleLeaveSession = async () => {
        const iframe = iframeRef.current;
        if (
          participantLeaveCallForJoinNonMeetingCall &&
          iframe?.contentWindow
        ) {
          console.log("busyCall");
          let meetinHostInfo = JSON.parse(
            localStorage.getItem("meetinHostInfo"),
          );
          iframe.contentWindow.postMessage("leaveSession", "*");
          await new Promise((resolve) => setTimeout(resolve, 100));
          let currentMeetingID = JSON.parse(
            localStorage.getItem("currentMeetingID"),
          );
          let newRoomID = meetinHostInfo?.isHost
            ? localStorage.getItem("newRoomId")
            : localStorage.getItem("activeRoomID");
          let newUserGUID = meetinHostInfo?.isHost
            ? localStorage.getItem("isGuid")
            : localStorage.getItem("participantUID");
          let newName = localStorage.getItem("name");
          let Data = {
            RoomID: String(newRoomID),
            UserGUID: String(newUserGUID),
            Name: String(newName),
            IsHost: meetinHostInfo?.isHost ? true : false,
            MeetingID: Number(currentMeetingID),
          };
          await dispatch(LeaveMeetingVideo(Data, navigate, t));
          await dispatch(setAudioControlHost(false));
          console.log("videoHideUnHideForHost");
          await dispatch(setVideoControlHost(false));
          localStorage.setItem("isMicEnabled", false);
          localStorage.setItem("isWebCamEnabled", false);
          localStorage.setItem("activeOtoChatID", 0);
          localStorage.setItem("initiateVideoCall", false);
          localStorage.setItem("activeRoomID", 0);
          localStorage.setItem("meetingVideoID", 0);
          localStorage.setItem("newCallerID", 0);
          localStorage.setItem("callerStatusObject", JSON.stringify([]));
          localStorage.removeItem("newRoomId");
          localStorage.removeItem("isHost");
          localStorage.removeItem("isGuid");
          localStorage.removeItem("hostUrl");
          localStorage.removeItem("VideoView");
          localStorage.removeItem("videoIframe");
          localStorage.removeItem("CallType");
          localStorage.removeItem("NewRoomID");
          let currentUserId = Number(localStorage.getItem("userID"));
          let callTypeID = Number(localStorage.getItem("callTypeID"));
          let Data2 = {
            ReciepentID: currentUserId,
            RoomID: activeRoomID,
            CallStatusID: 1,
            CallTypeID: callTypeID,
          };
          dispatch(VideoCallResponse(Data2, navigate, t));
          console.log("busyCall");
          dispatch(incomingVideoCallFlag(false));
          dispatch(setParticipantLeaveCallForJoinNonMeetingCall(false));
        }
      };

      handleLeaveSession();
    }
  }, [participantLeaveCallForJoinNonMeetingCall, iframe]);

  useEffect(() => {
    // Define the leave function to clean up the session
    const handleBeforeUnload = async (event) => {
      try {
        dispatch(updatedParticipantListForPresenter([]));
        console.log("busyCall");

        const iframe = iframeRef.current;
        if (iframe && iframe.contentWindow !== null) {
          console.log("busyCall");

          iframe.contentWindow.postMessage("leaveSession", "*");
          await new Promise((resolve) => setTimeout(resolve, 100)); // 100ms delay
        }
      } catch (error) {
        console.error(
          "src/components/layout/talk/videoCallScreen/videoCallPanels/videoCallNormalPanel.js:",
          error,
        );
      }
    };

    // Attach the event listener for beforeunload
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      dispatch(updatedParticipantListForPresenter([]));
      console.log("busyCall");
    };
  }, []);

  //Hand Raise Counter To show on Participant Counter in presenter View
  useEffect(() => {
    let dublicateData = [...getAllParticipantMain];
    const raisedHandCounter = dublicateData.filter(
      (participant) => participant.raiseHand === true,
    );
    setHandRaiseCounter(raisedHandCounter.length);
  }, [getAllParticipantMain]);

  useEffect(() => {
    try {
      if (Object.keys(InitiateVideoCallData).length > 0) {
        let dynamicBaseURLCaller = localStorage.getItem("videoBaseURLCaller");
        let endIndexBaseURLCaller = "";
        let extractedBaseURLCaller = "";
        if (dynamicBaseURLCaller) {
          endIndexBaseURLCaller = dynamicBaseURLCaller
            ? endIndexUrl(dynamicBaseURLCaller)
            : "";
          extractedBaseURLCaller = endIndexBaseURLCaller
            ? extractedUrl(dynamicBaseURLCaller, endIndexBaseURLCaller)
            : "";
        }
        if (isMeeting) {
          console.log("iframeiframe");
          if (!isMeetingVideo) {
            console.log("iframeiframe", InitiateVideoCallData);
            console.log("iframeiframe", extractedBaseURLCaller);
            console.log("iframeiframe", initiateCallRoomID);
            if (initiateCallRoomID) {
              let newurl = generateURLCaller(
                extractedBaseURLCaller,
                currentUserName,
                initiateCallRoomID,
                InitiateVideoCallData?.guid,
              );
              console.log("iframeiframe", newurl);
              if (validateRoomID(newurl)) {
                console.log("iframeiframe", newurl);
                if (newurl !== callerURL) {
                  console.log("iframeiframe", newurl);
                  setCallerURL(newurl);
                  dispatch(initiateVideoCallFail(""));
                }
              }
            }
          } else if (isMeetingHost) {
            console.log("iframeiframe");
            console.log("iframeiframe", urlFormeetingapi);
            console.log("iframeiframe", validateRoomID(urlFormeetingapi));
            if (validateRoomID(urlFormeetingapi)) {
              console.log("iframeiframe", urlFormeetingapi);
              if (urlFormeetingapi !== callerURL) {
                console.log("iframeiframe", urlFormeetingapi);
                setCallerURL(urlFormeetingapi);
              }
            }
          } else {
            console.log("iframeiframe");

            if (
              isMeeting &&
              isMeetingHost === false &&
              meetingHost?.isDashboardVideo === false
            ) {
              let newurl = generateURLCaller(
                extractedBaseURLCaller,
                currentUserName,
                initiateCallRoomID,
              );
              if (validateRoomID(newurl)) {
                console.log("iframeiframe", newurl);
                if (newurl !== callerURL) {
                  console.log("iframeiframe", newurl);
                  setCallerURL(newurl);
                }
              }
            }
          }
        } else {
          console.log("iframeiframe", InitiateVideoCallData);
          console.log("iframeiframe", extractedBaseURLCaller);
          console.log("iframeiframe", initiateCallRoomID);
          if (initiateCallRoomID) {
            let newurl = generateURLCaller(
              extractedBaseURLCaller,
              currentUserName,
              initiateCallRoomID,
              InitiateVideoCallData?.guid,
            );
            console.log("iframeiframe", newurl);
            if (validateRoomID(newurl)) {
              console.log("iframeiframe", newurl);
              if (newurl !== callerURL) {
                console.log("iframeiframe", newurl);
                setCallerURL(newurl);
                dispatch(initiateVideoCallFail(""));
              }
            }
          }
        }
      }
    } catch (error) {
      console.error(
        "src/components/layout/talk/videoCallScreen/videoCallPanels/videoCallNormalPanel.js:",
        error,
      );
    }
  }, [InitiateVideoCallData]);

  useEffect(() => {
    try {
      console.log("Check iframe Presenter");
      let dynamicBaseURLCaller = localStorage.getItem(
        "videoBaseURLParticipant",
      );
      let endIndexBaseURLCaller = "";
      let extractedBaseURLCaller = "";
      if (dynamicBaseURLCaller) {
        endIndexBaseURLCaller = dynamicBaseURLCaller
          ? endIndexUrl(dynamicBaseURLCaller)
          : "";
        extractedBaseURLCaller = endIndexBaseURLCaller
          ? extractedUrl(dynamicBaseURLCaller, endIndexBaseURLCaller)
          : "";
      }

      if (isMeeting === false) {
        console.log("iframeiframe");
        if (callAcceptedRoomID && Number(callAcceptedRoomID) !== 0) {
          console.log("iframeiframe");
          let newurl = generateURLParticipant(
            extractedBaseURLCaller,
            currentUserName,
            callAcceptedRoomID,
            VideoCallResponseData?.guid,
          );
          console.log("iframeiframe");
          if (validateRoomID(newurl)) {
            console.log("iframeiframe", newurl !== callerURL);
            if (newurl !== callerURL) {
              console.log("iframeiframe", newurl);
              setCallerURL(newurl);
            }
          }
        }
      } else if (isMeeting === true) {
        console.log("iframeiframe", isMeeting);
        // if (presenterViewFlag) {
        //   console.log("iframeiframe", isMeeting);
        //   let newurl = generateURLParticipant(
        //     extractedBaseURLCaller,
        //     currentUserName,
        //     callAcceptedRoomID
        //   );
        //   if (validateRoomID(newurl)) {
        //     console.log("iframeiframe", validateRoomID(newurl));

        //     if (newurl !== callerURL) {
        //       console.log("iframeiframe", newurl !== callerURL);
        //       console.log("iframeiframe", newurl);
        //       console.log("Check iframe Presenter", newurl);
        //       setCallerURL(newurl);
        //     }
        //   }
        // }
        if (presenterViewJoinFlag || presenterViewHostFlag) {
          console.log("iframeiframe", isMeeting);
          let newurl = generateURLParticipant(
            extractedBaseURLCaller,
            currentUserName,
            callAcceptedRoomID,
          );
          if (validateRoomID(newurl)) {
            console.log("iframeiframe", validateRoomID(newurl));

            if (newurl !== callerURL) {
              console.log("iframeiframe", newurl !== callerURL);
              console.log("iframeiframe", newurl);
              console.log("Check iframe Presenter", newurl);
              setCallerURL(newurl);
            }
          }
        } else if (isMeetingVideo) {
          console.log("iframeiframe", isMeetingHost);
          if (isMeetingHost) {
            console.log("iframeiframe", urlFormeetingapi);
            if (validateRoomID(urlFormeetingapi)) {
              console.log("iframeiframe", validateRoomID(urlFormeetingapi));
              if (urlFormeetingapi !== callerURL) {
                console.log("iframeiframe", urlFormeetingapi !== callerURL);
                console.log("iframeiframe", urlFormeetingapi);
                console.log("iframeiframe", callerURL);
                setCallerURL(urlFormeetingapi);
              }
            }
          } else {
            if (
              isMeeting &&
              isMeetingHost === false &&
              meetingHost?.isDashboardVideo === false
            ) {
              let newurl = generateURLParticipant(
                extractedBaseURLCaller,
                currentUserName,
                callAcceptedRoomID,
              );
              console.log("iframeiframe", newurl);
              if (validateRoomID(newurl)) {
                console.log("iframeiframe", validateRoomID(newurl));

                if (newurl !== callerURL) {
                  console.log("iframeiframe", newurl !== callerURL);
                  console.log("iframeiframe", newurl);
                  setCallerURL(newurl);
                }
              }
            }
          }
        } else {
          let newurl = generateURLParticipant(
            extractedBaseURLCaller,
            currentUserName,
            callAcceptedRoomID,
            VideoCallResponseData?.guid,
          );
          console.log("iframeiframe", newurl);
          if (validateRoomID(newurl)) {
            console.log("iframeiframe", validateRoomID(newurl));
            if (newurl !== callerURL) {
              console.log("iframeiframe", newurl);
              setCallerURL(newurl);
            }
          }
        }
      }
    } catch (error) {
      console.error(
        "src/components/layout/talk/videoCallScreen/videoCallPanels/videoCallNormalPanel.js:",
        error,
      );
    }
  }, [VideoCallResponseData]);

  useEffect(() => {
    try {
      if (localStorage.getItem("newRoomId") !== null) {
        let dynamicBaseURLCaller = localStorage.getItem("videoBaseURLCaller");
        const endIndexBaseURLCaller = dynamicBaseURLCaller
          ? endIndexUrl(dynamicBaseURLCaller)
          : "";
        let isMeeting = JSON.parse(localStorage.getItem("isMeeting"));
        const extractedBaseURLCaller = endIndexBaseURLCaller
          ? extractedUrl(dynamicBaseURLCaller, endIndexBaseURLCaller)
          : "";
        if (isMeeting) {
          console.log("iframeiframe");
          if (isMeetingHost) {
            console.log("iframeiframe");
            if (validateRoomID(urlFormeetingapi)) {
              console.log("iframeiframe", urlFormeetingapi !== callerURL);
              if (urlFormeetingapi !== callerURL) {
                console.log("iframeiframe", urlFormeetingapi);
                setCallerURL(urlFormeetingapi);
              }
            }
          } else {
            if (
              isMeeting &&
              isMeetingHost === false &&
              meetingHost?.isDashboardVideo === false
            ) {
              console.log("iframeiframe");
              let newurl = generateURLCaller(
                extractedBaseURLCaller,
                currentUserName,
                newRoomID,
              );
              if (validateRoomID(newurl)) {
                console.log("iframeiframe", newurl !== callerURL);
                if (newurl !== callerURL) {
                  console.log("iframeiframe", newurl);
                  setCallerURL(newurl);
                }
              }
            }
          }
        } else {
          let newurl = generateURLCaller(
            extractedBaseURLCaller,
            currentUserName,
            newRoomID === 0 ? activeRoomID : newRoomID,
          );
          if (validateRoomID(newurl)) {
            console.log("iframeiframe", newurl !== callerURL);
            if (newurl !== callerURL) {
              console.log("iframeiframe", newurl);
              setCallerURL(newurl);
            }
          }
        }
      }
    } catch (error) {
      console.error(
        "src/components/layout/talk/videoCallScreen/videoCallPanels/videoCallNormalPanel.js:",
        error,
      );
    }
  }, [newRoomID]);

  useEffect(() => {
    try {
      if (presenterParticipantAlreadyInMeetingVideo) {
        const iframe = iframeRef.current;
        console.log("maximizeParticipantVideoFlag");
        if (iframe && iframe.contentWindow) {
          console.log("Check ScreenShareMessage");

          // Post message to iframe
          sharePickerPendingRef.current = true;
          iframe.contentWindow.postMessage("ScreenShare", "*"); // Replace with actual origin
          dispatch(presenterFlagForAlreadyInParticipantMeetingVideo(false));
        } else {
          console.log("maximizeParticipantVideoFlag");
          console.log("share screen Iframe contentWindow is not available.");
        }
      }
    } catch (error) {
      console.error(
        "src/components/layout/talk/videoCallScreen/videoCallPanels/videoCallNormalPanel.js:",
        error,
      );
    }
  }, [presenterParticipantAlreadyInMeetingVideo]);

  useEffect(() => {
    try {
      if (shareScreenTrue) {
        const iframe = iframeRef.current;
        if (iframe && iframe.contentWindow) {
          console.log("Check ScreenShareMessage");
          // Post message to iframe
          sessionStorage.setItem("nonPresenter", true);
          iframe.contentWindow.postMessage("ScreenShare", "*"); // Replace with actual origin
        } else {
          console.log("share screen Iframe contentWindow is not available.");
        }
        setShareScreenTrue(false);
      }
    } catch (error) {
      console.error(
        "src/components/layout/talk/videoCallScreen/videoCallPanels/videoCallNormalPanel.js:",
        error,
      );
    }
  }, [shareScreenTrue]);

  // Add this useEffect to trigger RecordingStartMsgFromIframe when isMeetingVideo becomes true
  useEffect(() => {
    console.log("useEffect triggered - isMeetingVideo:", isMeetingVideo);
    console.log(
      "hasTriggeredRecordingRef.current:",
      hasTriggeredRecordingRef.current,
    );
    console.log("iframeRef.current:", iframeRef.current);

    if (isMeetingVideo === true && !hasTriggeredRecordingRef.current) {
      console.log(
        "Condition passed - isMeetingVideo is true and not triggered before",
      );
      hasTriggeredRecordingRef.current = true;

      // Wait a bit for iframe to be ready, then send postMessage ONLY
      // DO NOT show notification here
      setTimeout(() => {
        const iframe = iframeRef.current;
        console.log("iframe inside setTimeout:", iframe);

        if (iframe && iframe.contentWindow) {
          console.log(
            "Triggering RecordingStartMsgFromIframe because isMeetingVideo is true",
          );
          iframe.contentWindow.postMessage("RecordingStartMsgFromIframe", "*");
        } else {
          console.log("iframe or contentWindow not available");
        }
      }, 1000); // Give iframe time to load
    }

    // Reset when isMeetingVideo becomes false
    if (!isMeetingVideo || isMeetingVideo === false) {
      console.log("isMeetingVideo is false, resetting trigger ref");
      hasTriggeredRecordingRef.current = false;
      recordingToastShownRef.current = false;
    }
  }, [isMeetingVideo, iframeRef]);

  // Allow the auto-start again for the next presentation.
  useEffect(() => {
    if (!presenterViewFlag) {
      presentationRecordingTriggeredRef.current = false;
    }
  }, [presenterViewFlag]);

  // A user already in the meeting video who starts / joins a presentation keeps
  // the SAME iframe session, so no new StreamConnected fires and the recording
  // state of that session was never read for the presentation header. Ask the
  // iframe for the current status when the presentation begins.
  // A presentation that just ended while still in meeting video also re-reads it, so the host gets its controls back and everyone else the dot
  const wasInPresenterViewRef = useRef(false);
  useEffect(() => {
    const presentationJustEnded =
      wasInPresenterViewRef.current && !presenterViewFlag;
    wasInPresenterViewRef.current = Boolean(presenterViewFlag);
    if (
      !isZoomEnabled ||
      !(
        presenterViewFlag ||
        (presentationJustEnded &&
          JSON.parse(localStorage.getItem("isMeetingVideo")))
      )
    )
      return undefined;
    const timers = [1000, 4000].map((delay) =>
      setTimeout(() => {
        const statusIframe = iframeRef.current;
        if (statusIframe && statusIframe.contentWindow) {
          statusIframe.contentWindow.postMessage("RequestRecordingStatus", "*");
        }
      }, delay),
    );
    return () => timers.forEach(clearTimeout);
  }, [presenterViewFlag, presenterViewHostFlag, presenterViewJoinFlag]);

  // Add this useEffect to watch for the transfer completion
  useEffect(() => {
    if (hostTransferFlag) {
      console.log("Host transfer detected, showing recording notification");

      // Show recording notification
      if (!recordingToastShownRef.current) {
        recordingToastShownRef.current = true;
        show(t("The-recording-is-started"), "info");
      }
    }
  }, [hostTransferFlag]);

  useEffect(() => {
    if (notifyParticipantHostIsTransfer) {
      console.log(
        "Check Notification for Host Transfer",
        notifyParticipantHostIsTransfer,
      );
      show(t("Host-has-been-changed"), "info");
      // Reload the participant list from the backend so the new host's isHost
      // flags are applied for every participant. Without this, non-host clients
      // (e.g. User C / User D) keep showing the previous host after a manual
      // host transfer, since the notification only flips a boolean flag.
      //
      // Resolve the room reliably: `participantRoomId` can be empty at this
      // moment, which made the first call go out with a null RoomID (response
      // code 3). Fall back to the joined/active room keys and only fire when a
      // valid RoomID is present, so the call succeeds on the first hit.
      const resolvedRoomID =
        (presenterViewFlag ? callAcceptedRoomID : participantRoomIds) ||
        localStorage.getItem("acceptedRoomID") ||
        localStorage.getItem("activeRoomID") ||
        localStorage.getItem("newRoomId");

      if (resolvedRoomID && String(resolvedRoomID) !== "0") {
        let Data = { RoomID: String(resolvedRoomID) };
        // A presentation viewer's roster is the presentation list; loading the presentation room into the meeting-video roster would overwrite it
        if (joiningPresentationView) {
          dispatch(getVideoPresentationParticipantsMainApi(Data, navigate, t));
        } else {
          dispatch(getVideoCallParticipantsMainApi(Data, navigate, t));
        }
      }
      // RESET AFTER SHOWING TOAST
      dispatch(notifyParticipantsWhenHostIsTransferred(false));
    }
  }, [notifyParticipantHostIsTransfer]);

  const handleScreenShareButton = async () => {
    if (!isZoomEnabled || !disableBeforeJoinZoom) {
      if (!LeaveCallModalFlag) {
        const iframe = iframeRef.current;
        if (iframe && iframe.contentWindow) {
          sessionStorage.setItem("nonPresenter", true);
          // Post message to iframe
          console.log("Check ScreenShareMessage");
          iframe.contentWindow.postMessage("ScreenShare", "*"); // Replace with actual origin
        } else {
          console.log("share screen Iframe contentWindow is not available.");
        }
      }
    } else {
      console.log("Check");
    }
  };

  const handlePresenterView = async () => {
    const iframe = iframeRef.current;
    console.log("videoHideUnHideForHost");

    if (iframe && iframe.contentWindow) {
      sessionStorage.removeItem("nonPresenter");

      console.log("videoHideUnHideForHost");
      await dispatch(setVideoControlHost(true));
      dispatch(setAudioControlHost(false));

      const isFirefox = navigator.userAgent.toLowerCase().includes("firefox");

      const targetOrigin = process.env.REACT_APP_VIDEO_EVENTS || "*";

      if (isFirefox) {
        console.log("Yes Its FireFox");
        console.log("Check ScreenShareMessage");
        // 🔥 Firefox requires synchronous user gesture
        iframe.contentWindow.postMessage("ScreenShare", targetOrigin);
      } else {
        console.log("No, Its not FireFox");
        console.log("Check ScreenShareMessage");
        // Existing behavior preserved for Chrome / Edge
        setTimeout(() => {
          iframe?.contentWindow?.postMessage("ScreenShare", targetOrigin);
        }, 1000);
      }
    } else {
      console.log("share screen Iframe contentWindow is not available.");
    }
  };

  // For Recording Scenario In One To One
  const RecordingStopScenarioForOneToOne = () => {
    let initiateVideoCall = JSON.parse(
      localStorage.getItem("initiateVideoCall"),
    );
    if (isZoomEnabled) {
      if (!isMeetingVideo && initiateVideoCall) {
        const iframe = iframeRef.current;
        if (iframe && iframe?.contentWindow) {
          setTimeout(() => {
            iframe?.contentWindow?.postMessage(
              "RecordingStopMsgFromIframe",
              "*",
            );
          }, 1000);
        }
      }
      //  else {
      //   if (isMeeting && isMeetingVideo && isMeetingVideoHostChecker) {
      //     console.log("Does Check Recording Stop");
      //     const iframe = iframeRef.current;
      //     if (iframe && iframe?.contentWindow) {
      //       console.log("Does Check Recording Stop");
      //       setTimeout(() => {
      //         console.log("Does Check Recording Stop");
      //         iframe?.contentWindow?.postMessage(
      //           "RecordingStopMsgFromIframe",
      //           "*"
      //         );
      //       }, 1000);
      //     }
      //   }
      // }
    }
  };

  const handlePresenterViewForParticipent = async () => {
    sessionStorage.removeItem("nonPresenter");
    dispatch(setAudioControlHost(true));
    console.log("videoHideUnHideForHost");
    dispatch(setVideoControlHost(true));
  };

  let alreadyInMeetingVideo = JSON.parse(
    sessionStorage.getItem("alreadyInMeetingVideo"),
  );

  const handlerForStaringPresenterView = async () => {
    console.log("maximizeParticipantVideoFlag");
    const isNonPresenterScreenShare = JSON.parse(
      sessionStorage.getItem("isNonPresenterScreenShare") || "false",
    );

    let currentMeetingID = Number(localStorage.getItem("currentMeetingID"));
    let isMeetingVideoHostCheck = JSON.parse(
      localStorage.getItem("isMeetingVideoHostCheck"),
    );
    let alreadyInMeetingVideo = JSON.parse(
      sessionStorage.getItem("alreadyInMeetingVideo"),
    );
    let callAcceptedRoomID = localStorage.getItem("acceptedRoomID");
    let newRoomID = localStorage.getItem("newRoomId");
    let activeRoomID = localStorage.getItem("activeRoomID");
    let isGuid = localStorage.getItem("isGuid");
    let participantUID = localStorage.getItem("participantUID");
    // Fresh read: WasInVideo is true only when the user is in meeting video.
    let wasInVideo = false;
    try {
      wasInVideo = Boolean(JSON.parse(localStorage.getItem("isMeetingVideo")));
    } catch {}
    // Post message to iframe
    let data = {
      MeetingID: currentMeetingID,
      RoomID: String(
        alreadyInMeetingVideo
          ? newRoomID
            ? newRoomID
            : activeRoomID
          : callAcceptedRoomID,
      ),
      Guid: isMeetingVideoHostCheck ? isGuid : participantUID,
      WasInVideo: wasInVideo,
    };
    sessionStorage.removeItem("nonPresenter");
    dispatch(participanMuteUnMuteMeeting(true, true, true, true, 1));
    dispatch(startPresenterViewMainApi(navigate, t, data, 1));
  };

  const stopScreenShareEventTRiger = () => {
    console.log("Check triggered or not");
    if (alreadyInMeetingVideo) {
      sessionStorage.removeItem("alreadyInMeetingVideo");
    } else if (presenterViewFlag && presenterViewHostFlag) {
      console.log("Check triggered or not");
      // The PRESENTER stopping their own screen-share must call
      // StopPresenterView (ends the presentation for everyone), never
      // LeavePresenterView. LeavePresenterView is only for viewers/
      // non-presenters leaving a presentation that is still running for
      // others — see the identical host-vs-viewer branching already used
      // for the logout flow in Header2.js / videoCallNormalHeader.js, and
      // the other stopPresenterViewMainApi call site in this same file.
      let callAcceptedRoomID = localStorage.getItem("acceptedRoomID");
      localStorage.setItem("VidOff", false);
      let data = {
        MeetingID: currentMeetingID,
        RoomID: String(callAcceptedRoomID),
        VideoCallUrl: Number(localStorage.getItem("videoCallURL")),
      };
      sessionStorage.setItem("StopPresenterViewAwait", true);
      setLeavePresenterViewToJoinOneToOne(false);
      if (stopApiCalledRef.current) {
        console.log("Blocked — StopPresenterView already called elsewhere");
        return;
      }
      dispatch(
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
    }
  };

  // Iframe message handler. Rebuilt on every render and called through a ref,
  // so it always sees current state/props. It used to be created once at
  // mount, freezing values such as isScreenActive (false), which made Firefox
  // ignore every ScreenSharedStopMsgFromIframe.
  const iframeMessageHandlerRef = useRef(null);
  iframeMessageHandlerRef.current = async (event) => {
    // Check the origin for security
    console.log("handlePostMessage", event.data);
    console.log("handlePostMessage", process.env.REACT_APP_VIDEO_EVENTS);
    console.log("handlePostMessage", event.origin);
    if (event.origin === process.env.REACT_APP_VIDEO_EVENTS) {
      // Example actions based on the message received

      console.log("handlePostMessage", presenterViewHostFlag);
      console.log("handlePostMessage", presenterViewHostFlag);
      console.log("handlePostMessage", event.data);
      console.log("handlePostMessagesss", event.data);
      console.log("maximizeParticipantVideoFlag");
      switch (event.data) {
        case "ScreenSharedMsgFromIframe":
          // The share really started, so a later stop is a real stop
          sharePickerPendingRef.current = false;
          console.log("handlePostMessage", event.data);
          let alreadyInMeetingVideo = JSON.parse(
            sessionStorage.getItem("alreadyInMeetingVideo"),
          );
          let alreadyInMeetingVideoStartPresenterCheck = JSON.parse(
            sessionStorage.getItem("alreadyInMeetingVideoStartPresenterCheck"),
          );
          let nonPresenter = JSON.parse(sessionStorage.getItem("nonPresenter"));
          console.log("handlePostMessage", alreadyInMeetingVideo);
          console.log(
            "handlePostMessage",
            alreadyInMeetingVideoStartPresenterCheck,
          );
          console.log("handlePostMessage", nonPresenter);

          setIsScreenActive(true); // Show a modal or perform an action
          // The presenter's share is running (also covers a user already in video)
          if (presenterViewFlag && presenterViewHostFlag) {
            presenterShareStartedRef.current = true;
          }
          if (nonPresenter) {
            console.log("handlePostMessage", nonPresenter);
            console.log("busyCall");

            sessionStorage.removeItem("nonPresenter");
            if (isZoomEnabled) {
              console.log("busyCall");

              let participantRoomId = String(
                localStorage.getItem("participantRoomId"),
              );
              let roomID = String(localStorage.getItem("acceptedRoomID"));
              let newRoomID = String(localStorage.getItem("newRoomId"));

              let isMeetingVideoHostCheck = JSON.parse(
                localStorage.getItem("isMeetingVideoHostCheck"),
              );
              let isMeetingVideo = JSON.parse(
                localStorage.getItem("isMeetingVideo"),
              );
              let userID = localStorage.getItem("userID");
              let isGuid = localStorage.getItem("isGuid");

              let participantUID = localStorage.getItem("participantUID");
              let RoomID = !isMeetingVideo
                ? roomID
                : isMeetingVideoHostCheck
                  ? newRoomID
                  : participantRoomId;
              let UID = !isMeetingVideo
                ? CallType === 2
                  ? isCaller
                    ? localStorage.getItem("callerGuid")
                    : localStorage.getItem("receipentGuid")
                  : userID
                : isMeetingVideoHostCheck
                  ? isGuid
                  : participantUID;
              let data = {
                RoomID: RoomID,
                ShareScreen: true,
                UID: UID,
              };
              dispatch(isSharedScreenTriggeredApi(navigate, t, data));
            }
          } else if (alreadyInMeetingVideo) {
            console.log("handlePostMessage", alreadyInMeetingVideo);
            if (alreadyInMeetingVideoStartPresenterCheck) {
              console.log(
                "handlePostMessage",
                alreadyInMeetingVideoStartPresenterCheck,
              );
              dispatch(setAudioControlHost(false));
              console.log("videoHideUnHideForHost");
              dispatch(setVideoControlHost(true));
            } else {
              console.log(
                "handlePostMessage",
                alreadyInMeetingVideoStartPresenterCheck,
              );

              dispatch(setAudioControlHost(true));
              console.log("videoHideUnHideForHost");
              dispatch(setVideoControlHost(true));
            }
            handlerForStaringPresenterView();
          } else if (presenterViewFlag && presenterViewHostFlag) {
            console.log("handlePostMessage", presenterViewHostFlag);
            // If this presenter is REJOINING their own already-active
            // presentation (presenterID === userID on JoinPresenterView —
            // e.g. after closing/refreshing the browser), the presentation
            // is already started on the backend. Calling StartPresenterView
            // again here would incorrectly restart/duplicate the existing
            // session, so skip it for this one resumed share-click only.
            const isRejoiningOwnPresentation = JSON.parse(
              localStorage.getItem("isRejoiningOwnPresentation") || "false",
            );
            if (isRejoiningOwnPresentation) {
              console.log(
                "handlePostMessage: skipping StartPresenterView — rejoining own active presentation",
              );
              localStorage.setItem("isRejoiningOwnPresentation", false);
            } else {
              handlerForStaringPresenterView();
            }
          }

          break;
        case "ScreenSharedStopMsgFromIframe":
          setIsScreenActive(false);
          console.log("ScreenSharedStopMsgFromIframe");
          // Picker cancelled before any share started: StartPresenterView never ran, so no stop / mute / camera API must run
          if (sharePickerPendingRef.current) {
            sharePickerPendingRef.current = false;
            sessionStorage.removeItem("alreadyInMeetingVideo");
            sessionStorage.removeItem("alreadyInMeetingVideoStartPresenterCheck");
            sessionStorage.removeItem("StopPresenterViewAwait");
            sessionStorage.removeItem("nonPresenter");
            dispatch(presenterFlagForAlreadyInParticipantMeetingVideo(false));
            break;
          }
          const isFirefox = navigator.userAgent
            .toLowerCase()
            .includes("firefox");

          // 🔒 Firefox false stop protection
          if (isFirefox && !isScreenActive) {
            console.warn("Firefox blocked screen share – ignoring stop event");
            return;
          }

          console.log("busyCall");
          if (isZoomEnabled) {
            console.log("busyCall");
            let isSharedSceenEnable = JSON.parse(
              localStorage.getItem("isSharedSceenEnable"),
            );
            let alreadyInMeetingVideo = JSON.parse(
              sessionStorage.getItem("alreadyInMeetingVideo"),
            );
            if (isSharedSceenEnable && !globallyScreenShare) {
              console.log("busyCall");
              let participantRoomId = String(
                localStorage.getItem("participantRoomId"),
              );
              let newRoomID = String(localStorage.getItem("newRoomId"));
              let roomID = String(localStorage.getItem("acceptedRoomID"));
              let isMeetingVideoHostCheck = JSON.parse(
                localStorage.getItem("isMeetingVideoHostCheck"),
              );
              let isMeetingVideo = JSON.parse(
                localStorage.getItem("isMeetingVideo"),
              );
              let userID = localStorage.getItem("userID");
              let isGuid = localStorage.getItem("isGuid");
              let participantUID = localStorage.getItem("participantUID");
              let RoomID = !isMeetingVideo
                ? roomID
                : isMeetingVideoHostCheck
                  ? newRoomID
                  : participantRoomId;
              let UID = !isMeetingVideo
                ? CallType === 2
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
              console.log("busyCall");
              dispatch(isSharedScreenTriggeredApi(navigate, t, data));
            } else if (presenterViewFlag && presenterViewHostFlag) {
              // alreadyInMeetingVideo is true for everyone in a meeting video, so it cannot tell a presenter from a cancelled share picker
              console.log("busyCall");
              let isMeetingVideoHostCheck = JSON.parse(
                localStorage.getItem("isMeetingVideoHostCheck"),
              );

              let videoCallURL = Number(localStorage.getItem("videoCallURL"));
              let roomID = localStorage.getItem("acceptedRoomID");
              let participantRoomId = localStorage.getItem("participantRoomId");
              let RoomID =
                presenterViewFlag &&
                (presenterViewHostFlag || presenterViewJoinFlag)
                  ? roomID
                  : isMeetingVideoHostCheck
                    ? newRoomID
                    : participantRoomId;
              console.log(RoomID, "Check isShare Issue");

              if (alreadyInMeetingVideo || presenterViewHostFlag) {
                console.log("busyCall");
                let data = {
                  MeetingID: currentMeetingID,
                  RoomID: String(RoomID),
                  VideoCallUrl: videoCallURL,
                };
                sessionStorage.setItem("StopPresenterViewAwait", true);
                setLeavePresenterViewToJoinOneToOne(false);
                console.log("stopPresenterViewMainApi");

                if (stopApiCalledRef.current) {
                  console.log(
                    "⛔ Blocked in Panel — Header already called API",
                  );
                  return;
                }

                try {
                  // ... existing code

                  const result = await dispatch(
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

                  console.log("Stop presentation completed:", result);
                } catch (error) {
                  console.error("Stop presentation failed:", error);
                  stopApiCalledRef.current = false; // Reset on error
                }
              }
            } else {
              // Share picker cancelled (no share, no presentation): drop the markers the share button left behind
              sessionStorage.removeItem("nonPresenter");
              sessionStorage.removeItem("isNonPresenterScreenShare");
            }
          }

          break;

        case "StreamConnected":
          console.log("disableZoomBeforeJoinSession", event.data);
          // RecordingStopScenarioForOneToOne();

          // Show recording notification when stream is connected
          if (isMeetingVideo && !recordingToastShownRef.current) {
            recordingToastShownRef.current = true;
            show(t("The-recording-is-started"), "info");
            console.log(" Recording notification shown on StreamConnected");
          }

          if (isZoomEnabled) {
            console.log("is Zoom Connected");
            setTimeout(() => {
              dispatch(disableZoomBeforeJoinSession(false));
            }, 4000);
          }

          // Meeting-video participant: the iframe starts with its own default
          // mic / camera, and the MicOn/VidOn effects below only fire when the
          // value CHANGES — before the iframe exists, so the chosen state was
          // never delivered. Once the stream is up, tell the iframe the state
          // the icons show (sent twice in case it is not ready the first time;
          // the messages set a state, they do not toggle).
          if (
            isMeetingVideo &&
            !isMeetingVideoHostChecker &&
            !presenterViewFlag &&
            JSON.parse(localStorage.getItem("meetinHostInfo"))
              ?.isDashboardVideo
          ) {
            [1500, 4500].forEach((delay) =>
              setTimeout(() => {
                const syncIframe = iframeRef.current;
                if (syncIframe && syncIframe.contentWindow) {
                  syncIframe.contentWindow.postMessage(
                    audioControlRef.current ? "MicOn" : "MicOff",
                    "*",
                  );
                  syncIframe.contentWindow.postMessage(
                    videoControlRef.current ? "VidOn" : "VidOff",
                    "*",
                  );
                }
              }, delay),
            );
          }

          // Everyone in a meeting video / presentation asks the iframe for the
          // CURRENT recording status once connected. Recording-change events
          // only fire on a change, so a user who joins while a recording is
          // already running (participants, a host watching a presentation)
          // otherwise never learns about it and shows no recording UI.
          if (isZoomEnabled && (isMeetingVideo || presenterViewFlag)) {
            [2000, 5000].forEach((delay) =>
              setTimeout(() => {
                const statusIframe = iframeRef.current;
                if (statusIframe && statusIframe.contentWindow) {
                  statusIframe.contentWindow.postMessage(
                    "RequestRecordingStatus",
                    "*",
                  );
                }
              }, delay),
            );
          }

          // Presentation recording starts automatically (like meeting video
          // does on join) for the presenter / meeting-video host.
          if (
            isZoomEnabled &&
            presenterViewFlag &&
            canControlRecording() &&
            !presentationRecordingTriggeredRef.current
          ) {
            presentationRecordingTriggeredRef.current = true;
            setTimeout(() => {
              const recIframe = iframeRef.current;
              if (recIframe && recIframe.contentWindow) {
                recIframe.contentWindow.postMessage(
                  "RecordingStartMsgFromIframe",
                  "*",
                );
              }
            }, 1000);
          }

          if (presenterViewFlag && presenterViewHostFlag) {
            // Only the first connection starts the share; a reconnect must not toggle it
            if (presenterShareStartedRef.current) {
              console.log("StreamConnected again — share not re-triggered");
            } else if (isZoomEnabled) {
              presenterShareStartedRef.current = true;
              setTimeout(() => {
                console.log("stream");
                handlePresenterView();
              }, 2000);
            } else {
              presenterShareStartedRef.current = true;
              handlePresenterView();
            }
          } else if (presenterViewFlag && presenterViewJoinFlag) {
            handlePresenterViewForParticipent();
          }
          break;

        case "ScreenSharedCancelMsg":
          stopScreenShareEventTRiger();
          break;

        case "RecordingStartMsgFromIframe":
          console.log("recording Start");
          // Show toast only once per recording session
          if (!recordingToastShownRef.current) {
            recordingToastShownRef.current = true;
            show(t("The-recording-is-started"), "info");
          }

          // Update recording states
          setStartRecordingState(false);
          setPauseRecordingState(true);
          setResumeRecordingState(false);
          setStopRecordingState(false);

          break;

        case "RecordingStopMsgFromIframe":
          recordingToastShownRef.current = false;
          // Recording has actually stopped — reflect that in the UI state.
          // Previously this case never updated these flags, so the badge
          // stayed frozen at whatever it last was (e.g. still showing
          // "Recording..." after a host-transferred user's stale state).
          setStartRecordingState(true);
          setPauseRecordingState(false);
          setResumeRecordingState(false);
          setStopRecordingState(false);
          break;

        case "RecordingPauseMsgFromIframe":
          console.log("recording Pause");
          // Recording is now paused — show the "Recording Paused" /
          // Resume state. (Same gap as above: this case never updated the
          // state flags before.)
          setStartRecordingState(false);
          setPauseRecordingState(false);
          setResumeRecordingState(true);
          setStopRecordingState(false);
          break;

        case "RecordingResumeMsgFromIframe":
          console.log("recording Resume");
          // Recording is active again after a resume — same end state as
          // a fresh start (Pause/Stop controls visible).
          setStartRecordingState(false);
          setPauseRecordingState(true);
          setResumeRecordingState(false);
          setStopRecordingState(false);
          break;

        case "HostTransferEvent":
          console.log("HostTransferEvent");

          break;

        default:
          console.log(
            "handlePostMessage share screen Unknown message received:",
            event.data,
          );
      }
    } else {
    }
  };

  // A new iframe load or the end of the presentation allows the next share auto-start
  useEffect(() => {
    presenterShareStartedRef.current = false;
  }, [iframeSrc]);
  useEffect(() => {
    if (!(presenterViewFlag && presenterViewHostFlag)) {
      presenterShareStartedRef.current = false;
    }
  }, [presenterViewFlag, presenterViewHostFlag]);

  // Attach the iframe message listener once; it delegates to the latest handler
  useEffect(() => {
    sessionStorage.removeItem("isWaiting");
    const messageHandler = (event) => iframeMessageHandlerRef.current?.(event);

    window.addEventListener("message", messageHandler);

    // Clean up the event listener when the component unmounts
    return () => {
      window.removeEventListener("message", messageHandler);
      recordingToastShownRef.current = false;
    };
  }, []);

  const layoutCurrentChange = () => {
    if (!isZoomEnabled || !disableBeforeJoinZoom) {
      let videoView = localStorage.getItem("VideoView");
      if (LeaveCallModalFlag === false) {
        const iframe = iframeRef.current;
        if (iframe && videoView === "Sidebar") {
          iframe.contentWindow.postMessage("TileView", "*");
          localStorage.setItem("VideoView", "TileView");
          setShowTile(true);
        } else if (iframe && videoView === "TileView") {
          iframe.contentWindow.postMessage("SidebarView", "*");
          localStorage.setItem("VideoView", "Sidebar");
          setShowTile(false);
        }
      }
    } else {
      console.log("Check");
    }
  };

  useEffect(() => {
    const iframe = iframeRef.current;
    if (iframe && iframe.contentWindow !== null) {
      if (audioControl === true) {
        console.log("audioControl Check");
        iframe.contentWindow.postMessage("MicOn", "*");
      } else {
        console.log("audioControl Check");
        iframe.contentWindow.postMessage("MicOff", "*");
      }
    }
  }, [audioControl]);

  // Presentation just ended for a user back in meeting video: resend the restored mic/camera, because the effects above stay silent when redux kept the same value
  const wasInPresentationForMediaRef = useRef(false);
  useEffect(() => {
    const justEnded = wasInPresentationForMediaRef.current && !presenterViewFlag;
    wasInPresentationForMediaRef.current = Boolean(presenterViewFlag);
    if (!justEnded || localStorage.getItem("isMeetingVideo") !== "true") {
      return undefined;
    }
    // Sent now, and again once the iframe is surely ready; both read the latest values
    const sendMedia = () => {
      const target = iframeRef.current;
      if (!target || target.contentWindow === null) return;
      target.contentWindow.postMessage(
        audioControlRef.current === true ? "MicOn" : "MicOff",
        "*",
      );
      target.contentWindow.postMessage(
        videoControlRef.current === true ? "VidOn" : "VidOff",
        "*",
      );
    };
    sendMedia();
    const timer = setTimeout(sendMedia, 1500);
    return () => clearTimeout(timer);
  }, [presenterViewFlag]);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (iframe && iframe.contentWindow !== null) {
      console.log("VidOn 123", videoControl);
      if (videoControl === true) {
        console.log("VidOn 123");
        iframe.contentWindow.postMessage("VidOn", "*");
      } else {
        console.log("VidOn 123");
        iframe.contentWindow.postMessage("VidOff", "*");
      }
    }
  }, [videoControl]);

  useEffect(() => {
    if (toggleMicMinimizeNonMeeting) {
      try {
        console.log("VidOn", toggleMicMinimizeNonMeeting);
        const iframe = iframeRef.current;
        if (iframe && iframe.contentWindow) {
          if (isMicActive) {
            console.log("VidOn");
            iframe.contentWindow.postMessage("MicOff", "*");
          } else {
            console.log("VidOn");
            iframe.contentWindow.postMessage("MicOn", "*");
          }
          console.log("VidOn");
          setIsMicActive(!isMicActive);
          localStorage.setItem("MicOff", !isMicActive);
          setToggleMicMinimizeNonMeeting(false);
        }
      } catch (error) {
        console.log("disableMicFunction", error);
      }
    }
  }, [toggleMicMinimizeNonMeeting]);

  useEffect(() => {
    if (toggleVideoMinimizeNonMeeting) {
      try {
        const iframe = iframeRef.current;
        if (iframe && iframe.contentWindow) {
          console.log("videoHideUnHideForHost");
          if (isVideoActive) {
            console.log("VidOn");
            iframe.contentWindow.postMessage("VidOff", "*");
          } else {
            console.log("VidOn");
            iframe.contentWindow.postMessage("VidOn", "*");
          }
          setIsVideoActive(!isVideoActive);
          localStorage.setItem("VidOff", !isVideoActive);
          setToggleVideoMinimizeNonMeeting(false);
        }
      } catch (error) {
        console.error(
          "src/components/layout/talk/videoCallScreen/videoCallPanels/videoCallNormalPanel.js:",
          error,
        );
      }
    }
  }, [toggleVideoMinimizeNonMeeting]);

  const disableMicFunction = () => {
    console.log("disableMicFunction");
    try {
      const iframe = iframeRef.current;
      if (iframe && iframe.contentWindow) {
        console.log("disableMicFunction");
        let isZoomEnabled = JSON.parse(localStorage.getItem("isZoomEnabled"));
        if (isZoomEnabled) {
          if (isMicActive) {
            console.log("VidOn");
            setIsMicActive(false);
            localStorage.setItem("MicOff", false);
            iframe.contentWindow.postMessage("MicOn", "*");
          } else {
            console.log("VidOn");
            setIsMicActive(true);
            localStorage.setItem("MicOff", true);
            iframe.contentWindow.postMessage("MicOff", "*");
          }
        } else {
          if (isMicActive) {
            console.log("VidOn");
            iframe.contentWindow.postMessage("MicOff", "*");
          } else {
            console.log("VidOn");
            iframe.contentWindow.postMessage("MicOn", "*");
          }
          setIsMicActive(!isMicActive);
          localStorage.setItem("MicOff", !isMicActive);
        }
      }
    } catch (error) {
      console.log("disableMicFunction", error);
    }
  };

  const disableVideoFunction = () => {
    try {
      const iframe = iframeRef.current;
      console.log("videoHideUnHideForHost");
      if (iframe && iframe.contentWindow) {
        console.log("videoHideUnHideForHost");
        let isZoomEnabled = JSON.parse(localStorage.getItem("isZoomEnabled"));
        if (isZoomEnabled) {
          if (isVideoActive) {
            console.log("VidOn");
            setIsVideoActive(false);
            localStorage.setItem("VidOff", false);
            console.log("busyCall");
            iframe.contentWindow.postMessage("VidOn", "*");
          } else {
            console.log("VidOn");
            setIsVideoActive(true);
            localStorage.setItem("VidOff", true);
            iframe.contentWindow.postMessage("VidOff", "*");
          }
        } else {
          if (isVideoActive) {
            iframe.contentWindow.postMessage("VidOff", "*");
          } else {
            console.log("busyCall");
            iframe.contentWindow.postMessage("VidOn", "*");
          }
          setIsVideoActive(!isVideoActive);
          localStorage.setItem("VidOff", !isVideoActive);
        }
      }
    } catch (error) {
      console.error(
        "src/components/layout/talk/videoCallScreen/videoCallPanels/videoCallNormalPanel.js:",
        error,
      );
    }
  };

  const closeParticipantsList = () => {
    dispatch(toggleParticipantsVisibility(false));
  };

  // Participants popup: close on any outside click. The header icon is skipped
  // (its own click already toggles it) and a click inside the call iframe
  // doesn't bubble to this document, so it's caught via the window blur.
  useEffect(() => {
    if (!participantsVisible) return undefined;
    const onOutsideClick = (e) => {
      if (
        e.target?.closest?.(
          '.Participants-Lists, img[alt="Participants"], img[alt="Active participants"]',
        )
      )
        return;
      dispatch(toggleParticipantsVisibility(false));
    };
    const onWindowBlur = () => {
      if (document.activeElement?.tagName === "IFRAME")
        dispatch(toggleParticipantsVisibility(false));
    };
    document.addEventListener("mousedown", onOutsideClick);
    window.addEventListener("blur", onWindowBlur);
    return () => {
      document.removeEventListener("mousedown", onOutsideClick);
      window.removeEventListener("blur", onWindowBlur);
    };
  }, [participantsVisible, dispatch]);

  useEffect(() => {
    try {
      if (makeParticipantAsHost) {
        hostTrasfer(makeParticipantAsHostData);
        dispatch(makeParticipantHost([], false));
      }
    } catch (error) {
      console.error(
        "src/components/layout/talk/videoCallScreen/videoCallPanels/videoCallNormalPanel.js:",
        error,
      );
    }
  }, [makeParticipantAsHost]);

  async function hostTrasfer(mqttData) {
    try {
      if (localStorage.getItem("participantUID") === mqttData.newHost.guid) {
        await dispatch(toggleParticipantsVisibility(false));
        await dispatch(participantWaitingListBox(false));
        const meetingHost = {
          isHost: true,
          isHostId: Number(localStorage.getItem("userID")),
          isDashboardVideo: true,
        };
        let participantRoomId = localStorage.getItem("participantRoomId");
        let participantUID = localStorage.getItem("participantUID");
        let refinedVideoUrl = localStorage.getItem("refinedVideoUrl");

        await setIsMeetingHost(true);
        let Data = { RoomID: participantRoomId };
        await dispatch(participantListWaitingListMainApi(Data, navigate, t));
        refinedURLCheck = false;

        await localStorage.setItem("hostUrl", refinedVideoUrl);
        await localStorage.setItem("newRoomId", participantRoomId);
        await localStorage.setItem(
          "meetinHostInfo",
          JSON.stringify(meetingHost),
        );
        await localStorage.setItem("isGuid", participantUID);
        await localStorage.setItem("isMeetingVideoHostCheck", true);
        await localStorage.setItem("isHost", true);
        await localStorage.removeItem("participantRoomId");
        await localStorage.removeItem("refinedVideoUrl");
        await localStorage.removeItem("participantUID");
        if (validateRoomID(refinedVideoUrl)) {
          console.log("iframeiframe", refinedVideoUrl);
          if (refinedVideoUrl !== callerURL) {
            console.log("iframeiframe", refinedVideoUrl !== callerURL);
            console.log("iframeiframe", refinedVideoUrl);
            setCallerURL(refinedVideoUrl);
          }
        }
        // localStorage.removeItem("participantUID");
        // localStorage.removeItem("participantRoomId");
      } else {
      }
    } catch (error) {
      console.error(
        "src/components/layout/talk/videoCallScreen/videoCallPanels/videoCallNormalPanel.js:",
        error,
      );
    }
  }
  useEffect(() => {
    try {
      console.log("videoHideUnHideForHost", meetingHost);
      if (hostTransferFlag) {
        console.log("videoHideUnHideForHost", hostTransferFlag);
        setIsMeetingHost(false);
        dispatch(transferMeetingHostSuccess(false));
      }
    } catch (error) {
      console.error(
        "src/components/layout/talk/videoCallScreen/videoCallPanels/videoCallNormalPanel.js:",
        error,
      );
    }
  }, [hostTransferFlag]);

  useEffect(() => {
    try {
      console.log("videoHideUnHideForHost", meetingHost);
      if (accpetAccessOfHostTransfer) {
        console.log("videoHideUnHideForHost", hostTransferFlag);
        setIsMeetingHost(true);
        dispatch(acceptHostTransferAccessGlobalFunc(false));
        dispatch(toggleParticipantsVisibility(false));
      }
    } catch (error) {
      console.error(
        "src/components/layout/talk/videoCallScreen/videoCallPanels/videoCallNormalPanel.js:",
        error,
      );
    }
  }, [accpetAccessOfHostTransfer]);

  useEffect(() => {
    try {
      console.log("videoHideUnHideForHost", meetingHost);
      meetingHost = JSON.parse(localStorage.getItem("meetinHostInfo"));
      // for make host
      setIsMeetingHost(meetingHost?.isHost ? true : false);
    } catch (error) {
      console.error(
        "src/components/layout/talk/videoCallScreen/videoCallPanels/videoCallNormalPanel.js:",
        error,
      );
    }
  }, [participantWaitinglistBox]);

  // Recording controls: the meeting-video host (not during a presentation), or
  // — during a presentation — only the presenter.
  const canControlRecording = () =>
    Boolean(
      isMeeting &&
        ((isMeetingVideo &&
          isMeetingVideoHostChecker &&
          !presenterViewJoinFlag &&
          !presenterViewHostFlag) ||
          (presenterViewFlag && presenterViewHostFlag)),
    );

  const onHandleClickForStartRecording = () => {
    console.log("onHandleClickForStartRecording");

    if (!recordingToastShownRef.current) {
      recordingToastShownRef.current = true;
      show(t("The-recording-is-started"), "info");
    }

    setStartRecordingState(false);
    setPauseRecordingState(true);
    setResumeRecordingState(false);
    setStopRecordingState(false);

    if (isZoomEnabled) {
      if (
        canControlRecording()
      ) {
        const iframe = iframeRef.current;
        if (iframe && iframe.contentWindow) {
          iframe.contentWindow.postMessage("RecordingStartMsgFromIframe", "*");
          console.log("onHandleClickForStartRecording");
        }
      }
    }
  };

  const onHandleClickForPauseRecording = () => {
    console.log("RecordingPauseMsgFromIframe");
    setStartRecordingState(false);
    setPauseRecordingState(false);
    setResumeRecordingState(true);
    setStopRecordingState(false);

    if (isZoomEnabled) {
      if (
        canControlRecording()
      ) {
        const iframe = iframeRef.current;
        if (iframe && iframe.contentWindow) {
          iframe.contentWindow.postMessage("RecordingPauseMsgFromIframe", "*");
          console.log("RecordingPauseMsgFromIframe");
        }
      }
    }
  };

  const onHandleClickForResumeRecording = () => {
    console.log("RecordingResumeMsgFromIframe");
    setStartRecordingState(false);
    setPauseRecordingState(true);
    setResumeRecordingState(false);
    setStopRecordingState(false);

    if (isZoomEnabled) {
      if (
        canControlRecording()
      ) {
        const iframe = iframeRef.current;
        if (iframe && iframe.contentWindow) {
          iframe.contentWindow.postMessage("RecordingResumeMsgFromIframe", "*");
          console.log("RecordingResumeMsgFromIframe");
        }
      }
    }
  };

  const onHandleClickForStopRecording = () => {
    return new Promise((resolve) => {
      console.log("RecordingStopMsgFromIframe");
      // Reset the recording toast flag so it can show again next time
      recordingToastShownRef.current = false;
      setStartRecordingState(true);
      setPauseRecordingState(false);
      setResumeRecordingState(false);
      setStopRecordingState(false);

      if (isZoomEnabled) {
        const iframe = iframeRef.current;

        const sendMessage = () => {
          if (iframe && iframe.contentWindow) {
            iframe.contentWindow.postMessage("RecordingStopMsgFromIframe", "*");
          }

          // Slight delay to allow iframe to process the message
          setTimeout(() => {
            resolve();
          }, 100);
        };

        // Host-specific path
        if (
          canControlRecording()
        ) {
          setTimeout(sendMessage, 1000); // 1s delay for host
        } else {
          if (isCaller && (CallType === 1 || CallType === 2)) {
            sendMessage(); // Immediate for caller
          } else {
            resolve(); // If none of the conditions matched, resolve immediately
          }
        }
      } else {
        resolve(); // Zoom not enabled, no message needed
      }
    });
  };

  const baseClass =
    !NormalizeVideoFlag &&
    !MinimizeVideoFlag &&
    MaximizeVideoFlag &&
    VideoChatPanel
      ? "max-video-panel"
      : !NormalizeVideoFlag &&
          !MinimizeVideoFlag &&
          MaximizeVideoFlag &&
          !VideoChatPanel &&
          presenterViewFlag &&
          (presenterViewHostFlag || presenterViewJoinFlag)
        ? "Presenter-Max-VideoPanel"
        : NormalizeVideoFlag &&
            !MinimizeVideoFlag &&
            !MaximizeVideoFlag &&
            VideoChatPanel
          ? "videoCallScreen"
          : NormalizeVideoFlag &&
              !MinimizeVideoFlag &&
              !MaximizeVideoFlag &&
              !VideoChatPanel
            ? "videoCallScreen "
            : "max-video-panel ";
  const chatClass =
    activeVideoIcon || ActiveChatBoxGS
      ? `${baseClass} more-zindexwithChatOpen`
      : baseClass;
  // A maximised call (meeting, 1:1 or group) covers the whole window at every
  // resolution (.meeting-full-window in videoCallNormalPanel.css). The
  // docked/minimised states keep their original size.
  const finalClass =
    baseClass.trim() === "max-video-panel"
      ? `${chatClass} meeting-full-window`
      : chatClass;

  return (
    <>
      {MaximizeHostVideoFlag ? (
        <MaxHostVideoCallComponent />
      ) : NormalHostVideoFlag ? (
        <NormalHostVideoCallComponent />
      ) : maximizeParticipantVideoFlag ? (
        <ParticipantVideoCallComponent />
      ) : normalParticipantVideoFlag ? (
        <NormalParticipantVideoComponent />
      ) : maxParticipantVideoDeniedFlag ? (
        <MaxParticipantVideoDeniedComponent />
      ) : maxParticipantVideoRemovedFlag ? (
        <MaxParticipantVideoRemovedComponent />
      ) : (
        <Row>
          <Col sm={12} md={12} lg={12}>
            <div
              className={finalClass}
              // className={
              //   activeVideoIcon || ActiveChatBoxGS
              //     ? "videoCallScreen more-zindexwithChatOpen"
              //     : NormalizeVideoFlag === true &&
              //       MinimizeVideoFlag === false &&
              //       MaximizeVideoFlag === false &&
              //       VideoChatPanel === true
              //     ? "videoCallScreen"
              //     : NormalizeVideoFlag === true &&
              //       MinimizeVideoFlag === false &&
              //       MaximizeVideoFlag === false &&
              //       VideoChatPanel === false
              //     ? "videoCallScreen more-zindex"
              //     : NormalizeVideoFlag === false &&
              //       MinimizeVideoFlag === false &&
              //       MaximizeVideoFlag === true &&
              //       VideoChatPanel === true
              //     ? "max-video-panel"
              //     : NormalizeVideoFlag === false &&
              //       MinimizeVideoFlag === false &&
              //       MaximizeVideoFlag === true &&
              //       VideoChatPanel === false &&
              //       presenterViewFlag &&
              //       (presenterViewHostFlag || presenterViewJoinFlag)
              //     ? "Presenter-Max-VideoPanel"
              //     : "max-video-panel more-zindex"
              // }
            >
              {FullLoader === true ? (
                <>
                  <LoaderPanelVideoScreen
                  // message={t(
                  //   "Securing-your-connection-You'll-be-able-to-join-in-a-moment"
                  // )}
                  />
                </>
              ) : (
                <>
                  <VideoCallNormalHeader
                    screenShareButton={handleScreenShareButton}
                    layoutCurrentChange={layoutCurrentChange}
                    isScreenActive={isScreenActive}
                    disableMic={disableMicFunction}
                    disableVideo={disableVideoFunction}
                    isVideoActive={isVideoActive}
                    isMicActive={isMicActive}
                    setIsMicActive={setIsMicActive}
                    showTile={showTile}
                    onStartRecording={onHandleClickForStartRecording}
                    onPauseRecording={onHandleClickForPauseRecording}
                    onStopRecording={onHandleClickForStopRecording}
                    onResumeRecording={onHandleClickForResumeRecording}
                    iframeCurrent={iframe}
                  />
                  {VideoOutgoingCallFlag && <VideoOutgoing />}
                  {/* videoCallBodyRow / videoCallBodyCol stretch the iframe to the
                      panel's remaining height (see videoCallNormalPanel.css). */}
                  <Row className='videoCallBodyRow'>
                    <>
                      <Col
                        className='videoCallBodyCol'
                        lg={
                          (isMeetingHost &&
                            !presenterViewFlag &&
                            meetingHost.isDashboardVideo &&
                            participantWaitinglistBox) ||
                          (presenterViewHostFlag &&
                            presenterViewFlag &&
                            participantWaitinglistBox)
                            ? 9
                            : 12
                        }
                        md={
                          (isMeetingHost &&
                            !presenterViewFlag &&
                            meetingHost.isDashboardVideo &&
                            participantWaitinglistBox) ||
                          (presenterViewHostFlag &&
                            presenterViewFlag &&
                            participantWaitinglistBox)
                            ? 9
                            : 12
                        }
                        sm={
                          (isMeetingHost &&
                            !presenterViewFlag &&
                            meetingHost.isDashboardVideo) ||
                          presenterViewHostFlag
                            ? 9
                            : 12
                        }>
                        <div
                          className={
                            presenterViewFlag &&
                            (presenterViewHostFlag || presenterViewJoinFlag)
                              ? "normal-Presenter-avatar-large"
                              : NormalizeVideoFlag === true &&
                                  MinimizeVideoFlag === false &&
                                  MaximizeVideoFlag === false
                                ? "normal-avatar"
                                : NormalizeVideoFlag === false &&
                                    MinimizeVideoFlag === false &&
                                    MaximizeVideoFlag === true
                                  ? "normal-avatar-large"
                                  : ""
                          }>
                          {console.log("iframeiframe", isMeetingHost)}
                          {console.log("iframeiframe", callerURL)}
                          <>
                            {callerURL !== "" && (
                              <iframe
                                src={iframeSrc}
                                ref={iframeRef}
                                title={t("Live-video")}
                                width='100%'
                                height='100%'
                                frameBorder='0'
                                allow='camera; microphone; fullscreen; display-capture; cross-origin-isolated'
                                // Add these for better cross-browser support
                                mozallowfullscreen='true'
                                webkitallowfullscreen='true'
                              />
                            )}
                          </>
                        </div>
                      </Col>

                      {/* During an active presentation, host-panel access is
                          decided ONLY by whether THIS user is presenting it
                          (presenterViewHostFlag) — NOT by overall meeting
                          organizer status (isMeetingHost). Otherwise the
                          organizer keeps the host panel even while merely
                          viewing someone else's presentation. Outside an
                          active presentation, isMeetingHost is used as
                          before. */}
                      {(presenterViewFlag
                        ? presenterViewHostFlag
                        : isMeetingHost) &&
                      meetingHost.isDashboardVideo &&
                      participantWaitinglistBox ? (
                        <>
                          {participantWaitinglistBox ? (
                            <Col
                              lg={3}
                              md={3}
                              sm={3}
                              className={`${
                                participantWaitinglistBox
                                  ? "ParticipantsWaiting_In"
                                  : "ParticipantsWaiting_Out"
                              } ps-0`}>
                              {/* <VideoCallParticipants /> */}

                              {/* this is new Host Panel */}
                              {(presenterViewFlag
                                ? presenterViewHostFlag
                                : isMeetingHost) &&
                                participantWaitinglistBox && (
                                  <VideoNewParticipantList />
                                )}
                            </Col>
                          ) : null}
                        </>
                      ) : isMeeting &&
                        isMeetingVideo &&
                        !isMeetingHost &&
                        !joiningPresentationView ? (
                        // (a presentation viewer, even one who is also in
                        // meeting video, uses the presentation list below)
                        <>
                          {participantsVisible && (
                            <div className='Participants-Lists'>
                              <>
                                {/* Title row stays on top; only the list below it scrolls */}
                                <div className='Participants-head'>
                                  <p className='Participant-name-title'>
                                    {t("Participants")}
                                  </p>
                                  <img
                                    draggable={false}
                                    src={BlackCrossIcon}
                                    alt=''
                                    className={"cursor-pointer"}
                                    width='8px'
                                    height='8px'
                                    onClick={closeParticipantsList}
                                  />
                                </div>
                                <div className='Participants-body'>
                                {allParticipant.length > 0 &&
                                  allParticipant.map((participant, index) => {
                                    console.log(participant, "checkcheck");
                                    return (
                                      <>
                                        <div
                                          key={participant.guid}
                                          className='participantModal_row'>
                                          <div className='participantModal_info'>
                                            <p className='participantModal_name'>
                                              <span
                                                className='participantModal_nameText'
                                                dir='auto'>
                                                {participant.name}
                                              </span>
                                              {participant.isHost && (
                                                <span className='hostName-in-participant'>
                                                  ({t("Host")})
                                                </span>
                                              )}
                                            </p>
                                          </div>
                                          <div className='participantModal_icons'>
                                            <img
                                              src={VideoOff}
                                              width='20px'
                                              height='20px'
                                              alt='Video Off'
                                              style={{
                                                visibility:
                                                  participant.hideCamera
                                                    ? "visible"
                                                    : "hidden",
                                              }}
                                            />

                                            <img
                                              src={MicOff}
                                              width='20px'
                                              height='20px'
                                              alt='Mic Mute'
                                              style={{
                                                visibility: participant.mute
                                                  ? "visible"
                                                  : "hidden",
                                              }}
                                            />
                                            <img
                                              src={Raisehandselected}
                                              width='20px'
                                              height='20px'
                                              alt='raise hand'
                                              style={{
                                                visibility:
                                                  participant.raiseHand
                                                    ? "visible"
                                                    : "hidden",
                                              }}
                                            />
                                          </div>
                                        </div>
                                      </>
                                    );
                                  })}
                                </div>
                              </>
                            </div>
                          )}
                        </>
                      ) : presenterViewFlag &&
                        !presenterViewHostFlag &&
                        presenterViewJoinFlag ? (
                        // Presentation-view participant list (non-host viewer
                        // of a presentation). Same design/CSS classes as the
                        // regular meeting participant list above — only the
                        // data source differs (presentationParticipantsList
                        // instead of allParticipant), per
                        // GetPresentationParticipants' response shape.
                        <>
                          {participantsVisible && (
                            <div className='Participants-Lists'>
                              <>
                                {/* Title row stays on top; only the list below it scrolls */}
                                <div className='Participants-head'>
                                  <p className='Participant-name-title'>
                                    {t("Participants")}
                                  </p>
                                  <img
                                    draggable={false}
                                    src={BlackCrossIcon}
                                    alt=''
                                    className={"cursor-pointer"}
                                    width='8px'
                                    height='8px'
                                    onClick={closeParticipantsList}
                                  />
                                </div>
                                <div className='Participants-body'>
                                {(() => {
                                  // GetPresentationParticipants_SUCCESS stores
                                  // the whole responseResult ({participantList,
                                  // ...}) into this state, but INIT/FAIL/default
                                  // reset it back to a plain []. Guard both
                                  // shapes so this never crashes.
                                  const presentationRoster = Array.isArray(
                                    presentationParticipantsList?.participantList,
                                  )
                                    ? presentationParticipantsList.participantList
                                    : [];
                                  return (
                                    presentationRoster.length > 0 &&
                                    presentationRoster.map((participant) => (
                                      <div
                                        key={participant.guid}
                                        className='participantModal_row'>
                                        <div className='participantModal_info'>
                                          <p className='participantModal_name'>
                                            <span
                                              className='participantModal_nameText'
                                              dir='auto'>
                                              {participant.name}
                                            </span>
                                            {/* In a presentation the presenter is the host; the row's own isHost is the meeting-video host */}
                                            {isPresentationPresenter(
                                              participant,
                                              presentationPresenter,
                                            ) && (
                                              <span className='hostName-in-participant'>
                                                ({t("Host")})
                                              </span>
                                            )}
                                          </p>
                                        </div>
                                        <div className='participantModal_icons'>
                                          <img
                                            src={VideoOff}
                                            width='20px'
                                            height='20px'
                                            alt='Video Off'
                                            style={{
                                              visibility: participant.hideCamera
                                                ? "visible"
                                                : "hidden",
                                            }}
                                          />
                                          <img
                                            src={MicOff}
                                            width='20px'
                                            height='20px'
                                            alt='Mic Mute'
                                            style={{
                                              visibility: participant.mute
                                                ? "visible"
                                                : "hidden",
                                            }}
                                          />
                                          <img
                                            src={Raisehandselected}
                                            width='20px'
                                            height='20px'
                                            alt='raise hand'
                                            style={{
                                              visibility: participant.raiseHand
                                                ? "visible"
                                                : "hidden",
                                            }}
                                          />
                                        </div>
                                      </div>
                                    ))
                                  );
                                })()}
                                </div>
                              </>
                            </div>
                          )}
                        </>
                      ) : null}
                    </>
                  </Row>
                  <Row>
                    <Col lg={8} md={8} sm={12}></Col>
                    <Col lg={4} md={4} sm={12}>
                      {/* {videoFeatureReducer.VideoChatNormalFlag === true ? (
                      <VideoPanelNormalChat />
                    ) : null} */}

                      {VideoAgendaNormalFlag === true ? (
                        <VideoPanelNormalAgenda />
                      ) : null}
                    </Col>
                  </Row>
                </>
              )}
            </div>
          </Col>
        </Row>
      )}

      {SnackBar}
    </>
  );
};

export default VideoPanelNormal;
