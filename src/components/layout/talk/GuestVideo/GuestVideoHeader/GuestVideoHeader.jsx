import React, { useRef, useState, useEffect, useMemo } from "react";
import { Row, Col, Container } from "react-bootstrap";
import MicOff from "../../../../../assets/images/Recent Activity Icons/Video/MicOff.png";
import VideoOff from "../../../../../assets/images/Recent Activity Icons/Video/VideoOff.png";
import ScreenShareEnabled from "../../../../../assets/images/Recent Activity Icons/Video/ScreenShareEnabled.png";
import Raisehandselected from "../../../../../assets/images/Recent Activity Icons/Video/Raisehandselected.png";
import SpeakerView from "../../../../../assets/images/Recent Activity Icons/Video/SpeakerView.png";
import ParticipantSelected from "../../../../../assets/images/Recent Activity Icons/Video/ParticipantSelected.png";

import MicOn2 from "../../../../../assets/images/Recent Activity Icons/Video/MicOn2.png";
import VideoOn2 from "../../../../../assets/images/Recent Activity Icons/Video/VideoOn2.png";
import Screenshare from "../../../../../assets/images/Recent Activity Icons/Video/Screenshare.png";
import RaiseHand from "../../../../../assets/images/Recent Activity Icons/Video/RaiseHand.png";
import TileView from "../../../../../assets/images/Recent Activity Icons/Video/TileView.png";
import Participant from "../../../../../assets/images/Recent Activity Icons/Video/Participant.png";
import EndCall from "../../../../../assets/images/Recent Activity Icons/Video/EndCall.png";
import BlackCrossIcon from "../../../../../assets/images/BlackCrossIconModals.svg";
import "./GuestVideoHeader.css";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import { Tooltip } from "antd";
import {
  getVideoCallParticipantsGuestMainApi,
  guestEmptySession,
  guestLeaveMeetingVideoApi,
  hideUnhideSelfMainApi,
  leavePresenterViewGuestMainApi,
  getGuestMeetingLeaveData,
  muteUnMuteParticipantsorGuestbyHost,
  muteUnMuteSelfMainApi,
  raiseUnRaisedHandMainApi,
  setVoiceControleGuestForAllbyHost,
} from "../../../../../store/actions/Guest_Video";
import { isSharedScreenTriggeredApi } from "../../../../../store/actions/VideoFeature_actions";
import { useSelector } from "react-redux";
import { withFreshIframeLoad } from "../../../../../commen/functions/urlVideoCalls";
import { isPresentationPresenter } from "../../../../../commen/functions/presentationPresenter";

/**
 * @component GuestVideoHeader
 * @description In-call control bar and embedded video frame for an active
 * guest video session. Renders the meeting title alongside a toolbar of
 * call controls (microphone, camera, screen share, raise hand, layout toggle,
 * participants panel, and end call), and embeds the third-party video
 * provider via an `<iframe>`. Communicates with the iframe using
 * `postMessage` to toggle mic/camera state in response to both local user
 * actions and host-initiated remote commands received via Redux state
 * (mute-by-host, hide-video-by-host, mute-all). Also displays a real-time
 * participant list with per-participant mute, video-off, and raised-hand
 * status indicators.
 *
 * @param {string} extractMeetingTitle - Title of the meeting shown in the
 *   header bar above the video iframe.
 * @param {string} roomId - The video room identifier used when dispatching
 *   API calls (mute self, hide self, raise hand, end call).
 * @param {string} videoUrlName - The fully resolved URL of the third-party
 *   video provider iframe that contains the actual video stream.
 */
const GuestVideoHeader = ({
  extractMeetingTitle,
  roomId,
  videoUrlName,
  mediaApplierRef,
}) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const frameRef = useRef(null);
  // Recomputed only when the URL changes, so re-renders don't reload the iframe.
  const iframeSrc = useMemo(() => withFreshIframeLoad(videoUrlName), [videoUrlName]);

  const joinGuestData = useSelector(
    (state) => state.GuestVideoReducer.joinGuestData
  );
  console.log(joinGuestData, "joinGuestData");

  const guesthideunHideByHostData = useSelector(
    (state) => state.GuestVideoReducer.hideunHideByHost
  );
  console.log(guesthideunHideByHostData, "guesthideunHideByHostData");

  const raiseUnRaisedGuestorParticipant = useSelector(
    (state) => state.GuestVideoReducer.raiseUnRaisedParticipantorGuest
  );

  const hideUnHideParticpantorGuest = useSelector(
    (state) => state.GuestVideoReducer.hideUnHideParticpantorGuest
  );

  const muteUnMuteParticpantorGuest = useSelector(
    (state) => state.GuestVideoReducer.muteUnMuteParticpantorGuest
  );
  const muteUnMuteParticpantorGuestByHost = useSelector(
    (state) => state.GuestVideoReducer.muteUnMuteParticpantorGuestByHost
  );

  console.log(muteUnMuteParticpantorGuest, "ChechkerDataNewest");

  const getAllParticipantGuest = useSelector(
    (state) => state.GuestVideoReducer.getAllParticipantGuest
  );

  console.log(getAllParticipantGuest, "hideUnHideParticpantorGuest123");

  const videoCameraGuest = useSelector(
    (state) => state.GuestVideoReducer.videoCameraGuest
  );

  const voiceControle = useSelector(
    (state) => state.GuestVideoReducer.voiceControle
  );
  const voiceControleForAllByHostFlag = useSelector(
    (state) => state.GuestVideoReducer.voiceControleForAllByHostFlag
  );
  // Host's mute-all / unmute-all choice (true = muted)
  const voiceControleForAllByHost = useSelector(
    (state) => state.GuestVideoReducer.voiceControleForAllByHost
  );

  console.log(voiceControle, "voiceControlevoiceControle");

  let guestName = sessionStorage.getItem("guestName");
  let guestUID = sessionStorage.getItem("GuestUserID");
  let MeetingId = Number(sessionStorage.getItem("MeetingId"));

  const [micOn, setMicOn] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(false);
  const [isScreenShare, setIsScreenShare] = useState(false);
  const [isRaiseHand, setIsRaiseHand] = useState(false);
  const [isSpeakerView, setIsSpeakerView] = useState(false);
  const [isParticipant, setIsParticipant] = useState(false);
  const [showTile, setShowTile] = useState(false);

  // this is for Participant list for video state when Multiple user VidOff and On
  const [participantStatusMap, setParticipantStatusMap] = useState({});

  const [allParticipantGuest, setAllParticipantGuest] = useState([]);
  console.log(micOn, "micOn");
  console.log(isVideoOn, "isVideoOn");

  console.log(isRaiseHand, "isRaiseHandisRaiseHand");

  const webcamStatus = sessionStorage.getItem("isWebCamEnabled");

  // Stored as the string "true"/"false"; "false" is truthy, so compare explicitly
  let isZoomEnabled =
    String(sessionStorage.getItem("isZoomEnabled")).toLowerCase() === "true";

  console.log(isZoomEnabled, "isZoomEnabledisZoomEnabled");

  useEffect(() => {
    let getRoomId = sessionStorage.getItem("roomId");
    let Data = {
      RoomID: String(getRoomId),
    };
    dispatch(getVideoCallParticipantsGuestMainApi(Data, navigate, t));
  }, []);

  // The icons start from what the iframe really starts with: its URL (the Zoom app reads isMute / isHideCamera from it on load).
  // Redux flags can change between the URL being built and this header mounting, which made icons disagree with the Zoom controls.
  useEffect(() => {
    let urlMute = null;
    let urlHide = null;
    try {
      const params = new URL(videoUrlName).searchParams;
      if (params.has("isMute")) urlMute = params.get("isMute") === "true";
      if (params.has("isHideCamera"))
        urlHide = params.get("isHideCamera") === "true";
    } catch {
      // no usable URL yet: fall back to the flags
    }
    setIsVideoOn(urlHide ?? Boolean(videoCameraGuest));
    setMicOn(urlMute ?? Boolean(voiceControle));
  }, [videoUrlName]);

  useEffect(() => {
    if (
      getAllParticipantGuest !== null &&
      getAllParticipantGuest !== undefined &&
      getAllParticipantGuest?.length > 0
    ) {
      setAllParticipantGuest(getAllParticipantGuest);
      // Drop live status of participants who left, so a rejoin shows fresh API status
      const guids = new Set(getAllParticipantGuest.map((p) => p.guid));
      setParticipantStatusMap((prev) => {
        const staleKeys = Object.keys(prev).filter((k) => !guids.has(k));
        if (staleKeys.length === 0) return prev;
        const next = { ...prev };
        staleKeys.forEach((k) => delete next[k]);
        return next;
      });
    } else {
      setAllParticipantGuest([]);
    }
  }, [getAllParticipantGuest]);

  useEffect(() => {
    if (
      guesthideunHideByHostData !== null &&
      guestUID === guesthideunHideByHostData.uid
    ) {
      const iframe = frameRef.current;
      if (isZoomEnabled) {
        if (iframe.contentWindow !== null) {
          if (guesthideunHideByHostData.isVideoHidden === true) {
            iframe.contentWindow.postMessage("VidOn", "*");
            console.log("isVideoOnisVideoOn");

            setIsVideoOn(true);
          } else {
            iframe.contentWindow.postMessage("VidOff", "*");
            console.log("isVideoOnisVideoOn");

            setIsVideoOn(false);
          }
        }
      } else {
        if (iframe.contentWindow !== null) {
          if (guesthideunHideByHostData.isVideoHidden === true) {
            iframe.contentWindow.postMessage("VidOff", "*");
            console.log("isVideoOnisVideoOn");

            setIsVideoOn(true);
          } else {
            iframe.contentWindow.postMessage("VidOn", "*");
            console.log("isVideoOnisVideoOn");

            setIsVideoOn(false);
          }
        }
      }
    }
  }, [guesthideunHideByHostData]);

  useEffect(() => {
    if (muteUnMuteParticpantorGuestByHost) {
      console.log("data formute", voiceControleForAllByHostFlag);
      if (muteUnMuteParticpantorGuest?.uid === guestUID) {
        const iframe = frameRef.current;
        if (muteUnMuteParticpantorGuest.isMuted) {
          console.log("enableVideo", muteUnMuteParticpantorGuest);
          iframe.contentWindow.postMessage("MicOn", "*");
        } else {
          iframe.contentWindow.postMessage("MicOff", "*");
        }
        setMicOn(muteUnMuteParticpantorGuest.isMuted);
        console.log("enableVideo", muteUnMuteParticpantorGuest);
        sessionStorage.setItem("MicOff", muteUnMuteParticpantorGuest.isMuted);
      }
      dispatch(muteUnMuteParticipantsorGuestbyHost(false));
    }
  }, [muteUnMuteParticpantorGuestByHost]);

  // For All Mute
  useEffect(() => {
    if (voiceControleForAllByHostFlag) {
      console.log("data formute", voiceControleForAllByHostFlag);
      // if (muteUnMuteParticpantorGuest?.uid === guestUID) {
      const iframe = frameRef.current;
      const isMuted = voiceControleForAllByHost === true;
      // "MicOn" mutes and "MicOff" unmutes in the Zoom iframe
      if (isMuted) {
        iframe.contentWindow.postMessage("MicOn", "*");
      } else {
        iframe.contentWindow.postMessage("MicOff", "*");
      }
      setMicOn(isMuted);
      sessionStorage.setItem("MicOff", isMuted);
      // }
      dispatch(setVoiceControleGuestForAllbyHost(false, false));
    }
  }, [voiceControleForAllByHostFlag]);

  const openMicStatus = (flag) => {
    const iframe = frameRef.current;
    if (flag) {
      console.log("enableVideo", flag);
      iframe.contentWindow.postMessage("MicOn", "*");
    } else {
      console.log("enableVideo", flag);
      iframe.contentWindow.postMessage("MicOff", "*");
    }
    setMicOn(flag);
    sessionStorage.setItem("MicOff", flag);
    let data = {
      RoomID: String(roomId),
      IsMuted: flag,
      UID: String(joinGuestData.guestGuid),
      MeetingID: MeetingId,
    };
    // Dispatch the API call with the structured request data
    dispatch(muteUnMuteSelfMainApi(navigate, t, data));
  };

  const openVideoStatus = (flag) => {
    const iframe = frameRef.current;

    // Send different messages depending on the state
    if (isZoomEnabled) {
      if (flag) {
        iframe.contentWindow.postMessage("VidOn", "*"); // Send "VidOff" message to turn video off
      } else {
        console.log("busyCall");
        iframe.contentWindow.postMessage("VidOff", "*"); // Send "VidOn" message to turn video on
      }
    } else {
      if (flag) {
        iframe.contentWindow.postMessage("VidOff", "*"); // Send "VidOff" message to turn video off
      } else {
        console.log("busyCall");
        iframe.contentWindow.postMessage("VidOn", "*"); // Send "VidOn" message to turn video on
      }
    }

    let data = {
      RoomID: String(roomId),
      HideVideo: flag,
      UID: String(joinGuestData.guestGuid),
      MeetingID: MeetingId,
    };
    dispatch(hideUnhideSelfMainApi(navigate, t, data));

    // Toggle the state
    setIsVideoOn(flag);

    // Persist the new video status to sessionStorage
    sessionStorage.setItem("enableVideo", flag);
  };

  // Presentation join / stop: the iframe stays loaded (like a participant's). The call component runs this only AFTER the matching API
  // (JoinGuestPresenterView, HideUnHideVideo, MuteUnMuteSelf, RaiseUnRaiseHand) answered, so an icon and the iframe change together, never earlier
  const [, setMediaTick] = useState(0);
  // This header's own latest applier, so unmounting only clears the shared ref when it still points at this header (a remount registers its own first)
  const ownApplierRef = useRef(null);
  if (mediaApplierRef) {
    mediaApplierRef.current = ownApplierRef.current = (command) => {
      const post = (message) =>
        frameRef.current?.contentWindow?.postMessage(message, "*");
      if (typeof command.mute === "boolean") {
        // "MicOn" mutes and "MicOff" unmutes in the Zoom iframe
        post(command.mute ? "MicOn" : "MicOff");
        setMicOn(command.mute);
        sessionStorage.setItem("MicOff", command.mute);
      }
      if (typeof command.hideCamera === "boolean") {
        const hide = command.hideCamera;
        if (isZoomEnabled) {
          post(hide ? "VidOn" : "VidOff");
        } else {
          post(hide ? "VidOff" : "VidOn");
        }
        setIsVideoOn(hide);
      }
      if (command.lowerHand) {
        setIsRaiseHand(false);
      }
      // Re-render so values read from sessionStorage (share-screen lock) are fresh
      setMediaTick((n) => n + 1);
    };
    // The icons are the guest's real mic/camera (toggles and host actions never update redux); true = muted / camera hidden
    mediaApplierRef.current.read = () => ({ muted: micOn, hidden: isVideoOn });
  }
  useEffect(
    () => () => {
      if (mediaApplierRef && mediaApplierRef.current === ownApplierRef.current) {
        mediaApplierRef.current = null;
      }
    },
    [],
  );

  // Someone else is sharing (VIDEO_SHARING_ENABLED): only one share at a time
  const someoneElseSharing = useSelector(
    (state) => state.videoFeatureReducer.globallyScreenShare,
  );
  const presentationPresenter = useSelector(
    (state) => state.videoFeatureReducer.presentationPresenter,
  );
  const inPresentationNow =
    String(sessionStorage.getItem("guestInPresentation")) === "true";
  // Guests in a presentation cannot share their screen; nor while another person shares (a guest's own share stays stoppable)
  const screenShareDisabled =
    sessionStorage.getItem("guestInPresentation") === "true" ||
    (Boolean(someoneElseSharing) && !isScreenShare);

  const openScreenShare = () => {
    if (screenShareDisabled) return;
    const iframe = frameRef.current;
    if (iframe) {
      iframe.contentWindow.postMessage("ScreenShare", "*");
      // With Zoom the real share state arrives from the iframe (see the
      // message listener below); only toggle locally for the legacy provider.
      if (!isZoomEnabled) {
        setIsScreenShare(!isScreenShare);
      }
    }
  };

  // Share started/stopped inside the Zoom iframe (including via the browser's
  // "Stop sharing" bar): keep the button in sync and tell the backend so other
  // participants' share buttons are locked/unlocked.
  const guestGuid = joinGuestData?.guestGuid;
  useEffect(() => {
    const handleIframeMessage = (event) => {
      if (event.origin !== process.env.REACT_APP_VIDEO_EVENTS) return;
      if (
        event.data !== "ScreenSharedMsgFromIframe" &&
        event.data !== "ScreenSharedStopMsgFromIframe"
      ) {
        return;
      }
      const isSharing = event.data === "ScreenSharedMsgFromIframe";
      setIsScreenShare(isSharing);
      if (isZoomEnabled && roomId && guestGuid) {
        dispatch(
          isSharedScreenTriggeredApi(navigate, t, {
            RoomID: String(roomId),
            ShareScreen: isSharing,
            UID: String(guestGuid),
          })
        );
      }
    };
    window.addEventListener("message", handleIframeMessage);
    return () => {
      window.removeEventListener("message", handleIframeMessage);
    };
  }, [isZoomEnabled, roomId, guestGuid, dispatch, navigate, t]);

  const openRaiseHand = (flag) => {
    setIsRaiseHand(flag);
    let data = {
      RoomID: String(roomId),
      UID: String(joinGuestData.guestGuid),
      IsHandRaised: flag,
    };

    dispatch(raiseUnRaisedHandMainApi(navigate, t, data));
  };

  const openSpeaker = () => {
    const iframe = frameRef.current;
    if (showTile) {
      iframe.contentWindow.postMessage("TileView", "*");
      setIsSpeakerView(!isSpeakerView);
      sessionStorage.setItem("TileView", !isSpeakerView);
      setShowTile(false);
    } else {
      iframe.contentWindow.postMessage("SidebarView", "*");
      setIsSpeakerView(!isSpeakerView);
      sessionStorage.setItem("SidebarView", !isSpeakerView);
      setShowTile(true);
    }
  };

  const openParticipant = () => {
    setIsParticipant(!isParticipant);
  };

  // Participants popup: close on any outside click. The header icon is skipped
  // (its own click toggles it); a click inside the call iframe doesn't bubble
  // to this document, so it's caught via the window blur.
  useEffect(() => {
    if (!isParticipant) return undefined;
    const onOutsideClick = (e) => {
      if (
        e.target?.closest?.(
          '.New-List-Participants, img[alt="Participant"], img[alt="ParticipantSelected"]'
        )
      )
        return;
      setIsParticipant(false);
    };
    const onWindowBlur = () => {
      if (document.activeElement?.tagName === "IFRAME") setIsParticipant(false);
    };
    document.addEventListener("mousedown", onOutsideClick);
    window.addEventListener("blur", onWindowBlur);
    return () => {
      document.removeEventListener("mousedown", onOutsideClick);
      window.removeEventListener("blur", onWindowBlur);
    };
  }, [isParticipant]);

  const emptySessionForGuest = useSelector(
    (state) => state.GuestVideoReducer.emptySessionForGuest
  );

  const onClickEndGuestVideo = (showEndedScreen = false) => {
    // The iframe is unmounted without sending a stop event, so release the
    // share lock for everyone else if this guest was sharing.
    if (isZoomEnabled && isScreenShare && roomId && guestGuid) {
      dispatch(
        isSharedScreenTriggeredApi(navigate, t, {
          RoomID: String(roomId),
          ShareScreen: false,
          UID: String(guestGuid),
        })
      );
      setIsScreenShare(false);
    }
    setIsVideoOn(false);
    setMicOn(false);
    // A guest inside a presentation leaves with LeavePresenterView, not GuestLeaveMeetingVideo
    if (sessionStorage.getItem("guestInPresentation") === "true") {
      dispatch(
        leavePresenterViewGuestMainApi(
          navigate,
          t,
          {
            RoomID: String(roomId),
            UserGUID: String(joinGuestData.guestGuid),
            Name: String(guestName),
          },
          // Guest who came from the meeting video also leaves it after the presentation leave
          getGuestMeetingLeaveData(),
        ),
      );
      return;
    }
    let data = {
      RoomID: String(roomId),
      UID: String(joinGuestData.guestGuid),
      Name: String(guestName),
      MeetingID: MeetingId,
    };
    dispatch(
      guestLeaveMeetingVideoApi(navigate, t, data, showEndedScreen === true),
    );
  };

  // Host left and the session is empty: leave and show "The meeting has ended"
  useEffect(() => {
    if (!emptySessionForGuest) return;
    dispatch(guestEmptySession(false));
    onClickEndGuestVideo(true);
  }, [emptySessionForGuest]);

  useEffect(() => {
    if (muteUnMuteParticpantorGuest?.uid) {
      setParticipantStatusMap((prev) => ({
        ...prev,
        [muteUnMuteParticpantorGuest.uid]: {
          ...prev[muteUnMuteParticpantorGuest.uid],
          isMuted: muteUnMuteParticpantorGuest.isMuted,
        },
      }));
    }
  }, [muteUnMuteParticpantorGuest]);

  useEffect(() => {
    if (hideUnHideParticpantorGuest?.uid) {
      setParticipantStatusMap((prev) => ({
        ...prev,
        [hideUnHideParticpantorGuest.uid]: {
          ...prev[hideUnHideParticpantorGuest.uid],
          isVideoHidden: hideUnHideParticpantorGuest.isVideoHidden,
        },
      }));
    }
  }, [hideUnHideParticpantorGuest]);

  useEffect(() => {
    if (raiseUnRaisedGuestorParticipant?.participantGuid) {
      setParticipantStatusMap((prev) => ({
        ...prev,
        [raiseUnRaisedGuestorParticipant.participantGuid]: {
          ...prev[raiseUnRaisedGuestorParticipant.participantGuid],
          isHandRaised: raiseUnRaisedGuestorParticipant.isHandRaised,
        },
      }));
    }
  }, [raiseUnRaisedGuestorParticipant]);

  return (
    <>
      <Row className="mt-4">
        <Col lg={5} md={5} sm={12}>
          <p className="title-header-name">{extractMeetingTitle}</p>
        </Col>

        <Col lg={7} md={7} sm={12} className="d-flex justify-content-end gap-2">
          <div className="Guest-Icons-state">
            {micOn ? (
              <Tooltip placement="topRight" title={t("Enable-mic")}>
                <img
                  src={MicOff}
                  onClick={() => openMicStatus(false)}
                  className="cursor-pointer"
                  alt="MicOff"
                />
              </Tooltip>
            ) : (
              <Tooltip placement="topRight" title={t("Disable-mic")}>
                <img
                  src={MicOn2}
                  onClick={() => openMicStatus(true)}
                  className="cursor-pointer"
                  alt="MicOn2"
                />
              </Tooltip>
            )}
          </div>
          <div className="Guest-Icons-state">
            {isVideoOn ? (
              <Tooltip placement="topRight" title={t("Enable-video")}>
                <img
                  src={VideoOff}
                  onClick={() => openVideoStatus(false)}
                  alt="VideoOff"
                />
              </Tooltip>
            ) : (
              <Tooltip placement="topRight" title={t("Disable-video")}>
                <img
                  src={VideoOn2}
                  onClick={() => openVideoStatus(true)}
                  alt="VideoOn2"
                />
              </Tooltip>
            )}
          </div>
          <div className="Guest-Icons-state">
            {/* <img src={ScreenShareEnabled} onClick={openScreenShare} /> */}
            <Tooltip
              placement="topRight"
              title={isScreenShare ? t("Stop-sharing") : t("Screen-share")}
            >
              <img
                src={Screenshare}
                onClick={openScreenShare}
                alt="Screenshare"
                style={
                  screenShareDisabled
                    ? { opacity: 0.4, cursor: "not-allowed" }
                    : undefined
                }
              />
            </Tooltip>
          </div>
          <div className="Guest-Icons-state">
            {isRaiseHand ? (
              <Tooltip placement="topRight" title={t("Lower-hand")}>
                <img
                  src={Raisehandselected}
                  onClick={() => openRaiseHand(false)}
                  alt="Raisehandselected"
                />
              </Tooltip>
            ) : (
              <Tooltip placement="topRight" title={t("Raise-hand")}>
                <img
                  src={RaiseHand}
                  onClick={() => openRaiseHand(true)}
                  alt="RaiseHand"
                />
              </Tooltip>
            )}
          </div>

          {/* Layout icon is hidden for now
          <div className="Guest-Icons-state">
            {isSpeakerView ? (
              <>
                <Tooltip placement="topRight" title={t("Layout")}>
                  <img
                    src={SpeakerView}
                    onClick={openSpeaker}
                    alt="SpeakerView"
                  />
                </Tooltip>
              </>
            ) : (
              <>
                <Tooltip placement="topRight" title={t("Layout")}>
                  <img src={TileView} onClick={openSpeaker} alt="TileView" />
                </Tooltip>
              </>
            )}
          </div>
          */}
          <div className="Guest-Icons-state-Participant">
            {isParticipant ? (
              <>
                <Tooltip placement="topRight" title={t("Participants")}>
                  <img
                    src={ParticipantSelected}
                    onClick={openParticipant}
                    alt="ParticipantSelected"
                  />
                </Tooltip>
                <div className="New-List-Participants">
                  {/* Title row stays at the top while the list scrolls */}
                  <div className="guest-participants-head">
                    <p className="guest-Participant-name-title">
                      {t("Participants")}
                    </p>
                    <img
                      draggable={false}
                      src={BlackCrossIcon}
                      alt=""
                      className="cursor-pointer"
                      width="8px"
                      height="8px"
                      onClick={() => setIsParticipant(false)}
                    />
                  </div>
                  <div className="guest-participants-body">
                  {allParticipantGuest.length > 0 &&
                    allParticipantGuest.map((participant) => {
                      // for raising hand show on specific participant
                      const participantStatus =
                        participantStatusMap[participant.guid] || {};

                      // Live MQTT status wins; else the GetVideoCallParticipants snapshot
                      const isHandRaisedForParticipant =
                        participantStatus.isHandRaised ?? participant.raiseHand;
                      const isVideoOff =
                        participantStatus.isVideoHidden ?? participant.hideCamera;
                      const muteParticipants =
                        participantStatus.isMuted ?? participant.mute;
                      return (
                        <div
                          key={participant.guid}
                          className="guest-participant-row"
                        >
                          <div className="guest-participant-info">
                            <p className="guest-participant-name">
                              <span
                                className="guest-participant-nameText"
                                dir="auto"
                              >
                                {participant.name}
                              </span>
                              {/* In a presentation the presenter is the host; the row's own isHost is the meeting-video host */}
                              {(inPresentationNow
                                ? isPresentationPresenter(
                                    participant,
                                    presentationPresenter,
                                  )
                                : participant.isHost) && (
                                <span className="guest-hostName">
                                  ({t("Host")})
                                </span>
                              )}
                            </p>
                          </div>
                          <div className="guest-participant-icons">
                            <img
                              src={VideoOff}
                              width="20px"
                              height="20px"
                              alt="Video Off"
                              style={{
                                visibility: isVideoOff ? "visible" : "hidden",
                              }}
                            />
                            <img
                              src={MicOff}
                              width="20px"
                              height="20px"
                              alt="Mic Mute"
                              style={{
                                visibility: muteParticipants
                                  ? "visible"
                                  : "hidden",
                              }}
                            />
                            <img
                              src={Raisehandselected}
                              width="20px"
                              height="20px"
                              alt="raise hand"
                              style={{
                                visibility: isHandRaisedForParticipant
                                  ? "visible"
                                  : "hidden",
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              <Tooltip placement="topRight" title={t("Participants")}>
                <img
                  src={Participant}
                  onClick={openParticipant}
                  alt="Participant"
                />
              </Tooltip>
            )}
          </div>
          <div className="Guest-Icons-state">
            <Tooltip placement="topRight" title={t("End-call")}>
              <img src={EndCall} onClick={onClickEndGuestVideo} alt="EndCall" />
            </Tooltip>
          </div>
        </Col>
      </Row>
      <div className="new-div">
        <iframe
          src={iframeSrc}
          ref={frameRef}
          title={t("Live-video")}
          width="100%"
          height="100%"
          allow="camera; microphone; fullscreen; display-capture; cross-origin-isolated"
        />
      </div>
    </>
  );
};

export default GuestVideoHeader;
