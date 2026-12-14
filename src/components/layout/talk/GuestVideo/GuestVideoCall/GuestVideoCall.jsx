import React, { useEffect, useRef, useState } from "react";
import GuestJoinVideo from "../GuestJoinVideo/GuestJoinVideo";
import { useLocation, useNavigate } from "react-router-dom";
import { Row, Col, Container } from "react-bootstrap";
import "./GuestVideoCall.css";
import GuestVideoHeader from "../GuestVideoHeader/GuestVideoHeader";
import GuestVideoEnded from "../GuestVideoEnded/GuestVideoEnded";
import { extractActionFromUrl } from "../../../../../commen/functions/utils";
import { useTranslation } from "react-i18next";
import { useDispatch } from "react-redux";
import {
  getVideoCallParticipantGuestSuccess,
  guestLeaveMeetingVideoApi,
  guestEmptySession,
  getGuestMeetingLeaveData,
  hideUnhideSelfMainApi,
  getVideoCallParticipantsGuestMainApi,
  muteUnMuteSelfMainApi,
  raiseUnRaisedHandMainApi,
  getGuestPresentationWaitingLeaveData,
  leaveMeetingVideoWaitingRoomGuestMainApi,
  guestHostEmailUpdated,
  joinPresenterViewGuestMainApi,
  leavePresenterViewGuestMainApi,
  guestVideoNavigationScreen,
  hideUnHideVideoByHost,
  hideUnHideVideoParticipantsorGuest,
  makeStreamStop,
  muteUnMuteByHost,
  muteUnMuteParticipantsorGuest,
  muteUnMuteParticipantsorGuestbyHost,
  raisedUnRaisedParticipantsGuest,
  setVideoCameraGuest,
  setVoiceControleGuest,
  setVoiceControleGuestForAllbyHost,
  setGuestVideoHostByGuid,
  setGuestVideoHostByUserID,
  validateEncryptGuestVideoMainApi,
} from "../../../../../store/actions/Guest_Video";
import { useSelector } from "react-redux";
import Helper from "../../../../../commen/functions/history_logout";
import useSnackbar from "../../../../elements/snack_bar/useSnackbar";
import { meetingApi } from "../../../../../commen/apis/Api_ends_points";
import {
  guestLeaveMeetingVideo,
  guestLeavePresentationWaitingRoom,
  leaveGuestPresenterView,
} from "../../../../../commen/apis/Api_config";
import GuestVideoScreen from "../GuestVideoScreen/GuestVideoScreen";
import GuestVideoReject from "../GuestVideoReject/GuestVideoReject";
import {
  participanMuteUnMuteMeeting,
  participantWaitingList,
  screenShareTriggeredGlobally,
  setPresentationPresenter,
} from "../../../../../store/actions/VideoFeature_actions";
import GuestRemoveByHost from "../GuestRemoveByHost/GuestRemoveByHost";
import VideoCallNotStarteded from "../VIdeoCallNotStarted";
import VideoCallNotPublishedYet from "../VIdeoCallNotPublishYet";
import GuestPresentationEnded from "../GuestPresentationEnded/GuestPresentationEnded";
import store from "../../../../../store/store";
import {
  savePreMediaState,
  takePreMediaState,
} from "../../../../../commen/functions/presentationMediaState";

/**
 * @component GuestVideoCall
 * @description Root orchestrator component for the guest video call flow.
 * Manages the complete guest lifecycle: validating the encrypted invite URL,
 * establishing and maintaining the MQTT Socket.io connection for real-time
 * events, and routing between the five navigation screens based on
 * `GuestVideoReducer.guestVideoNavigationData`:
 *  - 1: Join lobby (`GuestJoinVideo`)
 *  - 2: Active call (`GuestVideoScreen`)
 *  - 3: Entry rejected (`GuestVideoReject`)
 *  - 4: Meeting ended (`GuestVideoEnded`)
 *  - 5: Removed by host (`GuestRemoveByHost`)
 *
 * Handles all inbound MQTT messages (approval, rejection, mute/unmute,
 * video hide/show, raise/lower hand, participant join/leave, host-ended call,
 * and forced guest leave), dispatching the appropriate Redux actions to keep
 * guest and participant state in sync. Also performs a cleanup leave-call API
 * call when the page is reloaded mid-session.
 */
// Two iframe URLs of the same Zoom session and user (only mic/camera/name params differ) need no iframe reload, like a participant's call
const isSameVideoSession = (a, b) => {
  try {
    const x = new URL(a).searchParams;
    const y = new URL(b).searchParams;
    return (
      Boolean(x.get("sessionKey")) &&
      x.get("sessionKey") === y.get("sessionKey") &&
      x.get("userGuid") === y.get("userGuid")
    );
  } catch {
    return false;
  }
};

const GuestVideoCall = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  let guestUserId = sessionStorage.getItem("GuestUserID");
  let MeetingId = Number(sessionStorage.getItem("MeetingId"));

  const validateData = useSelector(
    (state) => state.GuestVideoReducer.validateData,
  );
  const guestClient = useSelector(
    (state) => state.GuestVideoReducer.guestClient,
  );
  const videoCameraGuest = useSelector(
    (state) => state.GuestVideoReducer.videoCameraGuest,
  );
  const voiceControle = useSelector(
    (state) => state.GuestVideoReducer.voiceControle,
  );

  const guestVideoNavigationData = useSelector(
    (state) => state.GuestVideoReducer.guestVideoNavigationData,
  );
  const getAllParticipantGuest = useSelector(
    (state) => state.GuestVideoReducer.getAllParticipantGuest,
  );
  // The MQTT handler is bound once, so it reads the current screen through a ref
  const guestScreenRef = useRef(guestVideoNavigationData);
  guestScreenRef.current = guestVideoNavigationData;
  // Outside the call nobody's share can lock the button, so a stale lock never carries into the next call
  useEffect(() => {
    if (guestVideoNavigationData !== 2) {
      dispatch(screenShareTriggeredGlobally(false));
    }
  }, [guestVideoNavigationData]);
  // Blocks a second JoinGuestPresenterView while the first one is still in flight
  const presentationAutoJoinRef = useRef(false);
  const [showToast, SnackBar] = useSnackbar();
  // Blocks a second GuestLeaveMeetingVideoWaitingRoom while the first is in flight
  const waitingRoomLeaveRef = useRef(false);
  // Bumped when the waiting-room leave succeeded: the lobby then sends the presentation request
  const [autoJoinSignal, setAutoJoinSignal] = useState(0);
  // Bumped when a meeting-video guest moves into the presentation (same roomId, so roomId alone cannot remount the header)
  const [callSessionKey, setCallSessionKey] = useState(0);
  // The header registers a function here that changes its mic/camera/hand icons and sends them to the iframe (used while the iframe stays loaded)
  const mediaApplierRef = useRef(null);
  // let viewState = sessionStorage.getItem("viewState");

  const [actionValue, setActionValue] = useState("");
  //video Url state
  const [videoUrl, setVideoUrl] = useState("");
  // The MQTT handler is bound once, so it reads the current iframe URL through a ref
  const videoUrlRef = useRef("");
  videoUrlRef.current = videoUrl;
  console.log(actionValue, "videoUrlvideoUrl");
  // extract meeting ID state
  const [extractMeetingId, setExtractMeetingId] = useState(0);
  // extract Meeting Title
  const [extractMeetingTitle, setExtractMeetingTitle] = useState("");
  const [guestName, setGuestName] = useState("");
  const [roomId, setRoomId] = useState("");
  console.log(guestVideoNavigationData, "guestName");

  function modifyUrl(url, isMute, isHideCamera, guestName) {
    let modifiedUrl = url.replace("$ParticipantFullName$", guestName);

    // Replace placeholders with actual values
    modifiedUrl = modifiedUrl.replace("$IsMute$", isMute.toString());
    modifiedUrl = modifiedUrl.replace(
      "$IsHideCamera$",
      isHideCamera.toString(),
    );

    // Zoom iframe URLs (identified by sessionKey) have no placeholders. The
    // Zoom app applies isMute / isHideCamera when its audio and camera start,
    // so pass the lobby choices through so the call starts in that state.
    try {
      const parsedUrl = new URL(modifiedUrl);
      if (parsedUrl.searchParams.has("sessionKey")) {
        parsedUrl.searchParams.set("isMute", String(Boolean(isMute)));
        parsedUrl.searchParams.set(
          "isHideCamera",
          String(Boolean(isHideCamera)),
        );
        modifiedUrl = parsedUrl.toString();
      }
    } catch (error) {
      console.error(
        "src/components/layout/talk/GuestVideo/GuestVideoCall/GuestVideoCall.js:",
        error,
      );
    }

    return modifiedUrl;
  }
  useEffect(() => {
    console.log(voiceControle, "updatedUrlupdatedUrlupdatedUrl");
    console.log(videoCameraGuest, "updatedUrlupdatedUrlupdatedUrl");
    if (videoUrl && guestName) {
      const modifiedUrl = modifyUrl(
        videoUrl,
        voiceControle,
        videoCameraGuest,
        guestName,
      );

      console.log(modifiedUrl, "updatedUrlupdatedUrlupdatedUrl");
      setVideoUrl(modifiedUrl); // Update the video URL with the actual name
    }
    // Mic/camera flags are read only when a URL arrives: changing them later must not rewrite the URL (that reloads the iframe); the header sends them with postMessage
  }, [videoUrl, guestName]);

  const onJoinNameChange = (name) => {
    setGuestName(name);
  };

  const onMessageArrived = async (msg) => {
    try {
      console.log(msg, "msgmsgmsgmsg");
      let data = JSON.parse(msg.payloadString);
      console.log(data, "datadatadata");

      if (data.action === "Meeting") {
        if (
          data.payload.message.toLowerCase() ===
          "MEETING_VIDEO_JOIN_REQUEST_APPROVED".toLowerCase()
        ) {
          if (data.payload.isAccepted === true) {
            // Meeting room, kept for GuestLeaveMeetingVideo after the guest moves into a presentation
            sessionStorage.setItem(
              "guestMeetingRoomId",
              String(data.payload.roomID),
            );
            // Meeting-video iframe URL, so the guest can come back to it when the presentation stops
            if (data.payload.videoUrl) {
              sessionStorage.setItem(
                "guestMeetingVideoUrl",
                String(data.payload.videoUrl),
              );
            }
            // Needed later by JoinGuestPresenterView when a presentation starts
            if (data.payload.videoCallUrl) {
              sessionStorage.setItem(
                "guestVideoCallUrl",
                String(data.payload.videoCallUrl),
              );
            }
            setVideoUrl(data.payload.videoUrl);
            setRoomId(data.payload.roomID);
            sessionStorage.setItem("roomId", data.payload.roomID);
            dispatch(makeStreamStop(true, 2));
            // dispatch(guestVideoNavigationScreen(2));
          } else {
            // Denied: guest never joined, so refresh must not call leave API
            sessionStorage.removeItem("hasJoined");
            dispatch(makeStreamStop(true, 3));
            // dispatch(guestVideoNavigationScreen(3));
          }
        } else if (
          data.payload.message.toLowerCase() ===
          "PRESENTATION_JOIN_REQUEST_APPROVED".toLowerCase()
        ) {
          // Presenter admitted this guest: register with JoinPresenterView first, then open the call
          if (data.payload.isAccepted === true) {
            const approved = data.payload;
            dispatch(
              joinPresenterViewGuestMainApi(
                {
                  VideoCallURL: String(approved.videoCallUrl),
                  WasInVideo: false,
                  IsGuest: true,
                  UID: String(approved.uid),
                },
                () => {
                  // Remember this guest is in a presentation so a later rejoin lobby shows the presentation view
                  sessionStorage.setItem("guestInPresentation", "true");
                  setVideoUrl(approved.videoUrl);
                  setRoomId(approved.roomID);
                  sessionStorage.setItem("roomId", approved.roomID);
                  dispatch(makeStreamStop(true, 2));
                },
                () => {
                  // Could not join: hasJoined stays so a refresh still clears the waiting entry
                  dispatch(makeStreamStop(true, 3));
                },
              ),
            );
          }
        } else if (
          data.payload.message.toLowerCase() ===
          "MEETING_PRESENTATION_STARTED".toLowerCase()
        ) {
          // Remember who is presenting: the presentation list marks them "(Host)"
          dispatch(
            setPresentationPresenter({
              guid: data.payload.presenterGuid,
              userID: data.payload.presenterID,
            }),
          );
          // Use the URL from this MQTT if the backend sends it, else the one saved from the join response / approval
          const videoCallUrl =
            data.payload.videoCallUrl ||
            data.payload.videoCallURL ||
            sessionStorage.getItem("guestVideoCallUrl");
          // Guest waiting for approval in the meeting video (joined, still on the lobby, not a presentation guest):
          // leave that waiting room, then the lobby sends the presentation join request on its own
          if (
            guestScreenRef.current === 1 &&
            sessionStorage.getItem("hasJoined") === "true" &&
            sessionStorage.getItem("guestInPresentation") !== "true" &&
            !waitingRoomLeaveRef.current
          ) {
            showToast(t("Guest-presentation-started"), "info");
            waitingRoomLeaveRef.current = true;
            // The waiting entry is gone, so a refresh must not call a leave API for it; then the lobby sends JoinPresentationGuestRequest
            const waitingRoomLeft = () => {
              waitingRoomLeaveRef.current = false;
              sessionStorage.removeItem("hasJoined");
              setAutoJoinSignal((n) => n + 1);
            };
            if (videoCallUrl) {
              dispatch(
                leaveMeetingVideoWaitingRoomGuestMainApi(
                  navigate,
                  t,
                  {
                    VideoCallURL: String(videoCallUrl),
                    MeetingID: Number(
                      data.payload.meetingID ||
                        sessionStorage.getItem("MeetingId"),
                    ),
                    UserGUID: String(sessionStorage.getItem("GuestUserID")),
                  },
                  waitingRoomLeft,
                  () => {
                    waitingRoomLeaveRef.current = false;
                  },
                ),
              );
            } else {
              // The backend did not send the meeting's VideoCallURL to this guest: leave the waiting room with GuestLeaveMeetingVideo instead
              console.warn(
                "videoCallUrl missing: leaving the waiting room with GuestLeaveMeetingVideo",
              );
              dispatch(
                guestLeaveMeetingVideoApi(
                  navigate,
                  t,
                  {
                    RoomID: String(
                      sessionStorage.getItem("roomID") ||
                        sessionStorage.getItem("roomId"),
                    ),
                    UID: String(sessionStorage.getItem("GuestUserID")),
                    Name: String(sessionStorage.getItem("guestName")),
                    MeetingID: Number(
                      data.payload.meetingID ||
                        sessionStorage.getItem("MeetingId"),
                    ),
                  },
                  false,
                  true,
                  waitingRoomLeft,
                ),
              );
              // Safety: allow a later MQTT to retry if that call never answers
              setTimeout(() => {
                waitingRoomLeaveRef.current = false;
              }, 8000);
            }
          }
          // A guest already inside the meeting video joins the presentation automatically (no waiting room)
          if (
            guestScreenRef.current === 2 &&
            sessionStorage.getItem("guestInPresentation") !== "true" &&
!presentationAutoJoinRef.current
          ) {
            if (!videoCallUrl) {
              console.error(
                "JoinGuestPresenterView not sent: videoCallUrl missing from MEETING_VIDEO_JOIN_REQUEST_APPROVED",
              );
            } else {
              const presentationRoomId = String(data.payload.roomID);
              presentationAutoJoinRef.current = true;
              // Remember the guest's mic/camera before the presentation forces both off (read live: this handler's closure can be stale)
              // The header's icons hold the real state; redux only has the lobby choice (in-call toggles never update it)
              const preGuestMedia = store.getState().GuestVideoReducer;
              const headerMedia = mediaApplierRef.current?.read?.();
              savePreMediaState(
                headerMedia ? headerMedia.muted : preGuestMedia?.voiceControle,
                headerMedia ? headerMedia.hidden : preGuestMedia?.videoCameraGuest,
              );
              dispatch(
                joinPresenterViewGuestMainApi(
                  {
                    VideoCallURL: String(videoCallUrl),
                    WasInVideo: true,
                    RoomID: presentationRoomId,
                    IsMuted: true,
                    HideVideo: true,
                    UID: String(sessionStorage.getItem("GuestUserID")),
                  },
                  (result) => {
                    presentationAutoJoinRef.current = false;
                    // Flag and room are set before the iframe switches so the header remounts with presentation state
                    sessionStorage.setItem("guestInPresentation", true);
                    // Marks a guest who is still in the meeting video: leaving or stopping must also leave the meeting video
                    sessionStorage.setItem("guestPresentationFromVideo", true);
                    sessionStorage.setItem(
                      "roomId",
                      String(result?.roomID || presentationRoomId),
                    );
                    // Mic and camera stay off in a presentation
                    dispatch(setVoiceControleGuest(true));
                    dispatch(setVideoCameraGuest(true));
                    setRoomId(String(result?.roomID || presentationRoomId));
                    if (
                      result?.videoURL &&
                      !isSameVideoSession(videoUrlRef.current, result.videoURL)
                    ) {
                      // A different session or user: the iframe really has to switch (it reloads)
                      setVideoUrl(result.videoURL);
                      setCallSessionKey((k) => k + 1);
                    } else {
                      // Same session and user, like a participant: the iframe stays, only mic and camera are sent to it
                      // JoinGuestPresenterView (IsMuted/HideVideo true) already answered, so the icons may change now
                      mediaApplierRef.current?.({ mute: true, hideCamera: true });
                      // No header remount here, so the participants list is fetched once, directly (a reload path gets it from the remounted header)
                      dispatch(
                        getVideoCallParticipantsGuestMainApi(
                          { RoomID: String(result?.roomID || presentationRoomId) },
                          navigate,
                          t,
                        ),
                      );
                    }
                  },
                  () => {
                    // Stay in the meeting video if the join failed
                    presentationAutoJoinRef.current = false;
                    takePreMediaState();
                  },
                ),
              );
            }
          }
        } else if (
          data.payload.message.toLowerCase() ===
          "PRESENTATION_JOIN_REQUEST_REJECTED".toLowerCase()
        ) {
          // Presenter declined: guest never joined, so refresh must not call leave API
          sessionStorage.removeItem("isWaiting");
          sessionStorage.removeItem("hasJoined");
          dispatch(guestVideoNavigationScreen(9));
        } else if (
          data.payload.message.toLowerCase() ===
          "MEETING_PRESENTATION_STOPPED".toLowerCase()
        ) {
          // The presenter's "(Host)" label ends with the presentation
          dispatch(setPresentationPresenter(null));
          // Only a guest that is part of the presentation (waiting, inside, or left/removed from it) gets the "presentation ended" screen
          const screen = guestScreenRef.current;
          if (
            sessionStorage.getItem("guestInPresentation") === "true" &&
            (screen === 1 || screen === 2 || screen === 5)
          ) {
            const meetingVideoUrl = sessionStorage.getItem("guestMeetingVideoUrl");
            if (
              screen === 2 &&
              sessionStorage.getItem("guestPresentationFromVideo") === "true" &&
              meetingVideoUrl
            ) {
              // A guest who came from the meeting video goes back to it (the meeting video kept running): same room and iframe as before, camera off
              const meetingRoomId = String(
                sessionStorage.getItem("guestMeetingRoomId") ||
                  sessionStorage.getItem("roomID"),
              );
              sessionStorage.removeItem("guestInPresentation");
              sessionStorage.removeItem("guestPresentationFromVideo");
              sessionStorage.setItem("roomId", meetingRoomId);
              // Back to the mic/camera the guest had before the presentation (old default: mic on, camera off if nothing was saved)
              const preMedia = takePreMediaState();
              const restoreMuted = preMedia ? preMedia.muted : false;
              const restoreHidden = preMedia ? preMedia.hidden : true;
              // Flags are set before anything else so a reload (if needed) starts with the restored mic and camera
              dispatch(setVoiceControleGuest(restoreMuted));
              dispatch(setVideoCameraGuest(restoreHidden));
              setRoomId(meetingRoomId);
              const keepIframe = isSameVideoSession(
                videoUrlRef.current,
                meetingVideoUrl,
              );
              if (!keepIframe) {
                // The iframe is on another session or user: switch it back (it reloads)
                setVideoUrl(meetingVideoUrl);
                setCallSessionKey((k) => k + 1);
              } else {
                // Same session and user, like a participant: the iframe stays, only mic and camera are sent to it
                // No header remount here, so the participants list is fetched once, directly (a reload path gets it from the remounted header)
                dispatch(
                  getVideoCallParticipantsGuestMainApi(
                    { RoomID: meetingRoomId },
                    navigate,
                    t,
                  ),
                );
              }
              const meetingGuestUid = String(
                sessionStorage.getItem("GuestUserID"),
              );
              const meetingId = Number(sessionStorage.getItem("MeetingId"));
              // Camera off, mic on (not muted), hand down: each icon (and the iframe) changes only after its own API answered
              // (when the iframe reloads instead, it starts from the URL and the header follows the URL)
              dispatch(
                hideUnhideSelfMainApi(
                  navigate,
                  t,
                  {
                    RoomID: meetingRoomId,
                    HideVideo: restoreHidden,
                    UID: meetingGuestUid,
                    MeetingID: meetingId,
                  },
                  undefined,
                  () => {
                    if (keepIframe) mediaApplierRef.current?.({ hideCamera: restoreHidden });
                  },
                ),
              );
              dispatch(
                muteUnMuteSelfMainApi(
                  navigate,
                  t,
                  {
                    RoomID: meetingRoomId,
                    IsMuted: restoreMuted,
                    UID: meetingGuestUid,
                    MeetingID: meetingId,
                  },
                  undefined,
                  () => {
                    if (keepIframe) mediaApplierRef.current?.({ mute: restoreMuted });
                  },
                ),
              );
              // Lower the hand only if one is up (raised during the presentation); handStatus is the last RaiseUnRaiseHand result
              if (localStorage.getItem("handStatus") === "true") {
                dispatch(
                  raiseUnRaisedHandMainApi(
                    navigate,
                    t,
                    {
                      RoomID: meetingRoomId,
                      UID: meetingGuestUid,
                      IsHandRaised: false,
                    },
                    () => {
                      if (keepIframe) mediaApplierRef.current?.({ lowerHand: true });
                    },
                  ),
                );
              }
            } else {
              // The presentation is over, so refresh must not call a leave API
              // A guest who came from the meeting video but cannot return to it leaves it too (screen stays "presentation ended")
              const meetingLeaveData = getGuestMeetingLeaveData();
              if (meetingLeaveData && screen === 2) {
                dispatch(
                  guestLeaveMeetingVideoApi(navigate, t, meetingLeaveData, false, true),
                );
              }
              sessionStorage.removeItem("guestPresentationFromVideo");
              sessionStorage.removeItem("hasJoined");
              sessionStorage.removeItem("isZoomEnabled");
              dispatch(setVideoCameraGuest(false));
              dispatch(setVoiceControleGuest(false));
              dispatch(guestVideoNavigationScreen(8));
            }
          }
        } else if (
          data.payload.message.toLowerCase() ===
          "GUEST_REMOVED_FROM_PRESENTATION".toLowerCase()
        ) {
          // Presenter removed this guest: same cleanup as a meeting removal, but the removed screen and rejoin lobby use the presentation view
          // A guest who came from the meeting video is still in it, so leave it too (screen stays "removed")
          const meetingLeaveData = getGuestMeetingLeaveData();
          if (meetingLeaveData && guestScreenRef.current === 2) {
            dispatch(
              guestLeaveMeetingVideoApi(navigate, t, meetingLeaveData, false, true),
            );
          }
          sessionStorage.removeItem("guestPresentationFromVideo");
          sessionStorage.setItem("isLeftCheck", false);
          sessionStorage.removeItem("isZoomEnabled");
          sessionStorage.removeItem("hasJoined");
          sessionStorage.setItem("guestInPresentation", true);
          sessionStorage.setItem("removedFromPresentation", true);
          dispatch(setVideoCameraGuest(false));
          dispatch(setVoiceControleGuest(false));
          dispatch(guestVideoNavigationScreen(5));
        } else if (
          data.payload.message.toLowerCase() ===
          "REMOVED_FROM_MEETING".toLowerCase()
        ) {
          sessionStorage.removeItem("removedFromPresentation");
          sessionStorage.setItem("isLeftCheck", false);
          sessionStorage.removeItem("isZoomEnabled");
          // Removed by host: guest is already out, so refresh must not call leave API
          sessionStorage.removeItem("hasJoined");
          dispatch(setVideoCameraGuest(false));
          dispatch(setVoiceControleGuest(false));
          dispatch(guestVideoNavigationScreen(5));
        } else if (
          data.payload.message.toLowerCase() ===
          "MUTE_UNMUTE_PARTICIPANT".toLowerCase()
        ) {
          if (data.payload.isForAll) {
            // Dispatch to globally mute/unmute participants
            // dispatch(setVoiceControleGuest(true));
            console.log("data formute", data);
            dispatch(
              setVoiceControleGuestForAllbyHost(true, data.payload.isMuted),
            );
          } else {
            // // Handle additional logic for individual mute/unmute, if needed
            // dispatch(muteUnMuteByHost(data.payload));

            dispatch(muteUnMuteParticipantsorGuestbyHost(true));
            dispatch(muteUnMuteParticipantsorGuest(data.payload));
          }

          console.log(data.payload, "guestDataGuestData");
        } else if (
          data.payload.message.toLowerCase() ===
          "MEETING_VIDEO_JOIN_REQUEST_REJECTED".toLowerCase()
        ) {
          sessionStorage.removeItem("isWaiting");
          // Denied: guest never joined, so refresh must not call leave API
          sessionStorage.removeItem("hasJoined");
          dispatch(guestVideoNavigationScreen(3));
        } else if (
          data.payload.message.toLowerCase() ===
          "HIDE_UNHIDE_PARTICIPANT_VIDEO".toLowerCase()
        ) {
          dispatch(hideUnHideVideoByHost(data.payload));
          console.log(data.payload, "guestDataGuestDataVideo");
        }
        // below MQTT is imagined will replace this soon
        else if (
          data.payload.message.toLowerCase() ===
          "HOST_END_VIDEO_CALL_MEETING".toLowerCase()
        ) {
          dispatch(guestVideoNavigationScreen(4));
          console.log(data.payload, "guestDataGuestData");
        } else if (
          data.payload.message.toLowerCase() ===
          "PARTICIPANT_RAISE_UNRAISE_HAND".toLowerCase()
        ) {
          dispatch(raisedUnRaisedParticipantsGuest(data.payload));
          console.log(data.payload, "guestDataGuestData");
        } else if (
          data.payload.message.toLowerCase() ===
          "HIDE_UNHIDE_VIDEO_BY_PARTICIPANT".toLowerCase()
        ) {
          dispatch(hideUnHideVideoParticipantsorGuest(data.payload));
          console.log(data.payload, "guestDataGuestData");
        } else if (
          data.payload.message.toLowerCase() ===
          "MUTE_UNMUTE_AUDIO_BY_PARTICIPANT".toLowerCase()
        ) {
          // dispatch(participanMuteUnMuteMeeting(data.payload, false));
          dispatch(muteUnMuteParticipantsorGuest(data.payload));
          console.log(data.payload, "guestDataGuestData");
        } else if (
          data.payload.message.toLowerCase() ===
          "MEETING_NEW_PARTICIPANTS_JOINED".toLowerCase()
        ) {
          console.log(data, "JOINEDJOINEDJOINED");
          console.log(getAllParticipantGuest, "JOINEDJOINEDJOINED");
          // Append every participant in the batch, not just the first
          dispatch(
            getVideoCallParticipantGuestSuccess(
              data.payload.newParticipants,
              "",
              2,
            ),
          );
        } else if (
          data.payload.message.toLowerCase() ===
            "VIDEO_SHARING_ENABLED".toLowerCase() ||
          data.payload.message.toLowerCase() ===
            "VIDEO_SHARING_DISABLED".toLowerCase()
        ) {
          // Someone else started/stopped sharing: lock/unlock this guest's screen-share button (own share is ignored)
          const isZoomOn =
            String(sessionStorage.getItem("isZoomEnabled")).toLowerCase() ===
            "true";
          const isOwnShare =
            String(data.payload.shareScreenUID) ===
            String(sessionStorage.getItem("GuestUserID"));
          if (isZoomOn && !isOwnShare) {
            dispatch(
              screenShareTriggeredGlobally(
                data.payload.message.toLowerCase() ===
                  "VIDEO_SHARING_ENABLED".toLowerCase(),
              ),
            );
          }
        } else if (
          data.payload.message.toLowerCase() ===
          "PRESENTATION_NEW_PARTICIPANTS_JOINED".toLowerCase()
        ) {
          // Presenter admitted more people: append them to the guest's roster (same guid is replaced, not duplicated)
          dispatch(
            getVideoCallParticipantGuestSuccess(
              data.payload.newParticipants,
              "",
              2,
            ),
          );
        } else if (
          data.payload.message.toLowerCase() ===
          "PRESENTATION_PARTICIPANT_JOINED".toLowerCase()
        ) {
          // Single-participant version of the same event
          dispatch(
            getVideoCallParticipantGuestSuccess(
              data.payload.newParticipant,
              "",
              2,
            ),
          );
        } else if (
          data.payload.message.toLowerCase() ===
          "PRESENTATION_PARTICIPANT_LEFT".toLowerCase()
        ) {
          // A presentation participant (user or guest) left: drop them from the guest's roster by guid
          dispatch(
            getVideoCallParticipantGuestSuccess(data.payload.uid, "", 3),
          );
        } else if (
          data.payload.message.toLowerCase() ===
          "PARTICIPANT_REMOVED_FROM_PRESENTATION".toLowerCase()
        ) {
          // Presenter removed someone: backend sends their guid in removedUID
          dispatch(
            getVideoCallParticipantGuestSuccess(
              data.payload.removedUID ??
                data.payload.guid ??
                data.payload.UID ??
                data.payload.uid,
              "",
              3,
            ),
          );
        } else if (
          data.payload.message.toLowerCase() ===
          "PARTICIPANT_REMOVED_FROM_MEETING".toLowerCase()
        ) {
          console.log(data, "JOINEDJOINEDJOINED");
          console.log(getAllParticipantGuest, "JOINEDJOINEDJOINED");
          dispatch(
            getVideoCallParticipantGuestSuccess(data.payload.removedUID, "", 3),
          );
        } else if (
          data.payload.message.toLowerCase() ===
          "MEETING_VIDEO_END_FOR_GUEST".toLowerCase()
        ) {
          let guestName = sessionStorage.getItem("guestName");
          let roomId = sessionStorage.getItem("roomId");
          let GuestUserID = sessionStorage.getItem("GuestUserID");
          let data = {
            RoomID: String(roomId),
            UID: String(GuestUserID),
            Name: String(guestName),
            MeetingID: MeetingId,
          };
          sessionStorage.setItem("isLeftCheck", true);
          await dispatch(guestLeaveMeetingVideoApi(navigate, t, data));
        } else if (
          data.payload.message.toLowerCase() ===
          "EMPTY_SESSION_FOR_GUEST".toLowerCase()
        ) {
          // Only a guest inside the call leaves; the header runs the normal leave
          if (guestScreenRef.current === 2) {
            dispatch(guestEmptySession(true));
          }
        } else if (
          data.payload.message.toLowerCase() ===
          "VIDEO_PARTICIPANT_LEFT".toLowerCase()
        ) {
          console.log(data.payload, "JOINEDJOINEDJOINED");
          console.log(getAllParticipantGuest, "JOINEDJOINEDJOINED");
          dispatch(
            getVideoCallParticipantGuestSuccess(data.payload.uid, "", 3),
          );
        } else if (
          data.payload.message.toLowerCase() ===
          "AUTO_TRANSFER_HOST_TO_PARTICIPANT_NOTIFY".toLowerCase()
        ) {
          // Host left: show "(Host)" next to the new host in the guest's list
          const newHost = data.payload.newHost;
          if (newHost?.guid) {
            dispatch(setGuestVideoHostByGuid(newHost.guid));
            // Rejoin after leaving must send the current host's email, not the first host's
            dispatch(guestHostEmailUpdated(newHost.email));
            sessionStorage.setItem(
              "currentmeetingHost",
              JSON.stringify([{ guid: newHost.guid, userID: newHost.userID }]),
            );
          }
        } else if (
          data.payload.message.toLowerCase() ===
          "HOST_TRANSFERRED_NOTIFICATION".toLowerCase()
        ) {
          // Manual transfer: only the new host's userID comes, so the reducer finds the row (this handler's own list can be stale)
          dispatch(setGuestVideoHostByUserID(data.payload.newHost));
        }
      }
    } catch (error) {
      console.error(
        "src/components/layout/talk/GuestVideo/GuestVideoCall/GuestVideoCall.js:",
        error,
      );
    }
  };

  useEffect(() => {
    if (guestClient !== null) {
      console.log(
        guestClient,
        "guestVideoClientguestVideoClientguestVideoClient",
      );
      // Reconnect is handled by mqttConnectionGuestUser's own onConnectionLost
      // (3s delay); overriding it here reconnected immediately.
      guestClient.onMessageArrived = onMessageArrived;
    } else {
      console.log(guestUserId, "guestUserIdguestUserId");
    }
  }, [guestClient, guestUserId]);

  // useEffect(() => {
  //   if (viewState !== null && viewState !== 0) {
  //     dispatch(guestVideoNavigationScreen(Number(viewState)));
  //   } else {
  //     sessionStorage.setItem("viewState", 1);
  //     dispatch(guestVideoNavigationScreen(1));
  //   }
  // }, []);

  // get the String from API
  useEffect(() => {
    const extractActionFromCurrentUrl = () => {
      const url = window.location.href; // Get the current full URL
      const action = extractActionFromUrl(url); // Use the utility function to extract the action value
      setActionValue(action);
    };
    extractActionFromCurrentUrl();
    // Optionally, you can listen for URL hash changes if needed
    window.addEventListener("hashchange", extractActionFromCurrentUrl, false);
    // Cleanup event listener
    return () => {
      window.removeEventListener(
        "hashchange",
        extractActionFromCurrentUrl,
        false,
      );
    };
  }, []);

  // Api Hit Validate Encrypted Guest Video
  useEffect(() => {
    if (actionValue) {
      let data = {
        EncryptedString: actionValue,
      };
      dispatch(validateEncryptGuestVideoMainApi(navigate, t, data));
    }
    // if (validateData !== null && validateData !== undefined) {
    //   setExtractMeetingId(validateData.meetingId);
    //   setExtractMeetingTitle(validateData.meetingTitle);
    // } else {
    //   setExtractMeetingId(0);
    //   setExtractMeetingTitle("");
    // }
  }, [actionValue]);

  useEffect(() => {
    const isPageRefresh =
      window.performance &&
      performance.getEntriesByType("navigation")[0]?.type === "reload";

    // Stored as a string: "false" is truthy, so compare explicitly
    const hasJoined = sessionStorage.getItem("hasJoined") === "true";

    if (isPageRefresh && hasJoined && validateData) {
      const getGuestUid = sessionStorage.getItem("GuestUserID");
      const getMeetingId = sessionStorage.getItem("MeetingId");
      const getGuestName = sessionStorage.getItem("guestName");
      const getRoomId = sessionStorage.getItem("roomID");
      console.log(getRoomId, "getRoomIdgetRoomId");

      const data = {
        RoomID: String(getRoomId),
        UID: String(getGuestUid),
        Name: String(getGuestName),
        MeetingID: Number(getMeetingId),
      };

      if (sessionStorage.getItem("guestInPresentation") === "true") {
        // Refreshed inside a presentation: leave it with LeavePresenterView (room is the presentation room saved at approval)
        dispatch(
          leavePresenterViewGuestMainApi(
            navigate,
            t,
            {
              RoomID: String(sessionStorage.getItem("roomId") || getRoomId),
              UserGUID: String(getGuestUid),
              Name: String(getGuestName),
            },
            getGuestMeetingLeaveData(),
          ),
        );
      } else {
        dispatch(guestLeaveMeetingVideoApi(navigate, t, data));
      }
      sessionStorage.removeItem("hasJoined");
    }
  }, [validateData]);

  // Tab/window close (and refresh): the page is unloading, so a normal axios
  // call would be cancelled. Send the leave request with fetch `keepalive`.
  // `hasJoined` is cleared right after, so the post-reload leave above (and a
  // second pagehide) doesn't hit the API twice.
  useEffect(() => {
    const onPageHide = () => {
      if (sessionStorage.getItem("hasJoined") !== "true") return;
      try {
        const inPresentation =
          sessionStorage.getItem("guestInPresentation") === "true";
        const roomID = String(
          sessionStorage.getItem("roomId") || sessionStorage.getItem("roomID"),
        );
        // Still waiting for the presenter (lobby screen, presentation request sent, not admitted): leave the waiting room
        const waitingLeaveData =
          inPresentation && guestScreenRef.current === 1
            ? getGuestPresentationWaitingLeaveData()
            : null;
        // LeaveGuestPresenterView takes only RoomID, UserGUID and Name; GuestLeaveMeetingVideo keeps its own payload
        const data = waitingLeaveData
          ? waitingLeaveData
          : inPresentation
            ? {
                RoomID: roomID,
                UserGUID: String(sessionStorage.getItem("GuestUserID")),
                Name: String(sessionStorage.getItem("guestName")),
              }
            : {
                RoomID: roomID,
                UID: String(sessionStorage.getItem("GuestUserID")),
                Name: String(sessionStorage.getItem("guestName")),
                MeetingID: Number(sessionStorage.getItem("MeetingId")),
              };
        const form = new FormData();
        form.append(
          "RequestMethod",
          waitingLeaveData
            ? guestLeavePresentationWaitingRoom.RequestMethod
            : inPresentation
              ? leaveGuestPresenterView.RequestMethod
              : guestLeaveMeetingVideo.RequestMethod,
        );
        form.append("RequestData", JSON.stringify(data));
        fetch(meetingApi, { method: "POST", body: form, keepalive: true });
        // Guest who came from the meeting video: leave the meeting video right after the presentation
        const meetingLeaveData = inPresentation
          ? getGuestMeetingLeaveData()
          : null;
        if (meetingLeaveData) {
          const meetingForm = new FormData();
          meetingForm.append(
            "RequestMethod",
            guestLeaveMeetingVideo.RequestMethod,
          );
          meetingForm.append("RequestData", JSON.stringify(meetingLeaveData));
          fetch(meetingApi, {
            method: "POST",
            body: meetingForm,
            keepalive: true,
          });
          sessionStorage.removeItem("guestPresentationFromVideo");
        }
        sessionStorage.removeItem("hasJoined");
      } catch (error) {
        console.error(
          "src/components/layout/talk/GuestVideo/GuestVideoCall/GuestVideoCall.js:",
          error,
        );
      }
    };
    window.addEventListener("pagehide", onPageHide);
    return () => window.removeEventListener("pagehide", onPageHide);
  }, []);

  useEffect(() => {
    if (validateData !== null && validateData !== undefined) {
      setExtractMeetingId(validateData.meetingId);
      setExtractMeetingTitle(validateData.meetingTitle);
    } else {
      setExtractMeetingId(0);
      setExtractMeetingTitle("");
    }
  }, [validateData]);

  useEffect(() => {
    if (location.pathname.includes("GuestVideoCall")) {
      document.body.classList.add("guest-video-call");
    } else {
      document.body.classList.remove("guest-video-call");
    }
    return () => {
      document.body.classList.remove("guest-video-call");
    };
  }, [location]);

  return (
    <>
      {/* <GuestVideoHeader /> */}
      {SnackBar}

      {guestVideoNavigationData === 4 ? (
        <>
          <div className='Main-Guest-Video'>
            <GuestVideoEnded />
          </div>
        </>
      ) : guestVideoNavigationData === 1 ? (
        <>
          <div className='Main-Guest-Video'>
            <GuestJoinVideo
              extractMeetingId={extractMeetingId}
              extractMeetingTitle={extractMeetingTitle}
              onJoinNameChange={onJoinNameChange}
              autoJoinPresentationSignal={autoJoinSignal}
            />
          </div>
        </>
      ) : guestVideoNavigationData === 2 ? (
        <>
          {/* key: moving from meeting video into a presentation remounts the header so mic/camera state and participants reload */}
          <GuestVideoScreen
            key={`${roomId}-${callSessionKey}`}
            videoUrlName={videoUrl}
            roomId={roomId}
            mediaApplierRef={mediaApplierRef}
          />
        </>
      ) : guestVideoNavigationData === 3 ? (
        <>
          <div className='Main-Guest-Video'>
            <GuestVideoReject />
          </div>
        </>
      ) : guestVideoNavigationData === 5 ? (
        <>
          <div className='Main-Guest-Video'>
            <GuestRemoveByHost />
          </div>
        </>
      ) : guestVideoNavigationData === 6 ? (
          <VideoCallNotStarteded />
      ) : guestVideoNavigationData === 7 ? (
        <VideoCallNotPublishedYet />
      ) : guestVideoNavigationData === 8 ? (
        <div className='Main-Guest-Video'>
          <GuestPresentationEnded />
        </div>
      ) : guestVideoNavigationData === 9 ? (
        <div className='Main-Guest-Video'>
          <GuestVideoReject isPresentation />
        </div>
      ) : null}
    </>
  );
};

export default GuestVideoCall;
