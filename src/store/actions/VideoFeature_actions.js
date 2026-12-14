import {
  getPresentationParticipants,
  getVideoCallParticipantsAndWaitingList,
  getVideoCallParticipantsForGuest,
  getVideoCallStatusToRejoinGroupCall,
  hideUnHidePaticipantVideo,
  isSharedScreenCall,
  joinMeetingVideoRequest,
  joinPresenterView,
  leavePresenterView,
  muteUnMuteParticipant,
  openPresenterView,
  participantOfGroupCall,
  startPresenterView,
  stopPresenterView,
} from "../../commen/apis/Api_config";
import {
  buildWaitingRoomLeaveRequest,
  clearWaitingRoomState,
  getWaitingRoomState,
  setWaitingRoomState,
} from "../../commen/functions/waitingRoom";
import { meetingApi, videoApi } from "../../commen/apis/Api_ends_points";
import * as actions from "../action_types";
import { RefreshToken } from "./Auth_action";
import { LeaveMeetingVideo } from "./NewMeetingActions";
import { VideoCallResponse } from "./VideoMain_actions";
import {
  hideUnhideSelfMainApi,
  muteUnMuteSelfMainApi,
  raiseUnRaisedHandMainApi,
} from "./Guest_Video";
import { takePreMediaState } from "../../commen/functions/presentationMediaState";
import { Store } from "emoji-mart";
import store from "../store";
import axiosInstance from "../../commen/functions/axiosInstance";
import { logVideoError } from "../../components/layout/talk/videoLog";
const videoChatPanel = (response) => {
  return {
    type: actions.VIDEO_CHAT_FLAG,
    response: response,
  };
};

const contactVideoFlag = (response) => {
  return {
    type: actions.CONTACT_VIDEO_FLAG,
    response: response,
  };
};

const recentVideoFlag = (response) => {
  return {
    type: actions.RECENT_VIDEO_FLAG,
    response: response,
  };
};

const videoChatSearchFlag = (response) => {
  return {
    type: actions.VIDEO_CHAT_SEARCH_FLAG,
    response: response,
  };
};

const videoCallOTOFlag = (response) => {
  return {
    type: actions.VIDEO_CALL_OTO_FLAG,
    response: response,
  };
};

const endVideoCallFlag = (response) => {
  return {
    type: actions.END_VIDEO_CALL_FLAG,
    response: response,
  };
};

const videoCallGroupFlag = (response) => {
  return {
    type: actions.VIDEO_CALL_GROUP_FLAG,
    response: response,
  };
};

const videoCallNormalScreenFlag = (response) => {
  return {
    type: actions.VIDEO_CALL_NORMAL_SCREEN_FLAG,
    response: response,
  };
};

const videoCallMinimizeScreenFlag = (response) => {
  return {
    type: actions.VIDEO_CALL_MINIMIZE_SCREEN_FLAG,
    response: response,
  };
};

const videoCallMaximizeScreenFlag = (response) => {
  return {
    type: actions.VIDEO_CALL_MAXIMIZE_SCREEN_FLAG,
    response: response,
  };
};

const videoCallNormalHeaderFlag = (response) => {
  return {
    type: actions.VIDEO_CALL_NORMAL_HEADER_FLAG,
    response: response,
  };
};

const videoCallMinimizeHeaderFlag = (response) => {
  return {
    type: actions.VIDEO_CALL_MINIMIZE_HEADER_FLAG,
    response: response,
  };
};

const videoCallMaximizeHeaderFlag = (response) => {
  return {
    type: actions.VIDEO_CALL_MAXIMIZE_HEADER_FLAG,
    response: response,
  };
};

const videoIncomingCallFlag = (response) => {
  return {
    type: actions.VIDEO_INCOMING_CALL_MAX,
    response: response,
  };
};

const chatEnableNormalFlag = (response) => {
  return {
    type: actions.CHAT_ENABLE_NORMAL_FLAG,
    response: response,
  };
};

const agendaEnableNormalFlag = (response) => {
  return {
    type: actions.AGENDA_ENABLE_NORMAL_FLAG,
    response: response,
  };
};

const minutesMeetingEnableNormalFlag = (response) => {
  return {
    type: actions.MINUTES_MEETING_ENABLE_NORMAL_FLAG,
    response: response,
  };
};

const videoOutgoingCallFlag = (response) => {
  return {
    type: actions.VIDEO_OUTGOING_CALL_MAX,
    response: response,
  };
};

const videoMultipleCallFlag = (response) => {
  return {
    type: actions.VIDEO_MULTIPLE_CALL_MAX,
    response: response,
  };
};

const videoChatOpenFlag = (response) => {
  return {
    type: actions.VIDEO_MAX_CHAT_OPEN,
    response: response,
  };
};

const videoAgendaOpenFlag = (response) => {
  return {
    type: actions.VIDEO_MAX_AGENDA_OPEN,
    response: response,
  };
};

const videoMinutesOpenFlag = (response) => {
  return {
    type: actions.VIDEO_MAX_MINUTES_OPEN,
    response: response,
  };
};

const minimizeVideoPanelFlag = (response) => {
  return {
    type: actions.MINIMIZE_VIDEO_PANEL,
    response: response,
  };
};

const normalizeVideoPanelFlag = (response) => {
  return {
    type: actions.NORMALIZE_VIDEO_PANEL,
    response: response,
  };
};

const maximizeVideoPanelFlag = (response) => {
  return {
    type: actions.MAXIMIZE_VIDEO_PANEL,
    response: response,
  };
};

const incomingVideoCallFlag = (response) => {
  return {
    type: actions.INCOMING_VIDEO_FLAG,
    response: response,
  };
};

const leaveCallModal = (response) => {
  return {
    type: actions.LEAVE_CALL_MODAL,
    response: response,
  };
};

const participantPopup = (response) => {
  return {
    type: actions.PARTICIPANT_POPUP_FLAG,
    response: response,
  };
};

const minimizeParticipantPopup = (response) => {
  return {
    type: actions.MINIMIZE_PARTICIPANT_POPUP_FLAG,
    response: response,
  };
};

const videoChatMessagesFlag = (response) => {
  return {
    type: actions.VIDEO_CHAT_MESSAGES_FLAG,
    response: response,
  };
};

//Aun Work

const guestJoinPopup = (response) => {
  return {
    type: actions.GUEST_JOIN_POPUP,
    response: response,
  };
};

const participantWaitingListBox = (response) => {
  return {
    type: actions.PARTICIPANT_LIST_USERS,
    response: response,
  };
};

const participantWaitingList = (response) => {
  return {
    type: actions.PARTICIPANT_JOINT_REQUESTS,
    response: response,
  };
};

const participantAcceptandReject = (response) => {
  return {
    type: actions.ACCEPT_AND_REMOVE_PARTICIPANTS,
    payload: response,
  };
};

const participantPresentationAcceptandReject = (
  response,
  isRejected = false,
) => {
  return {
    type: actions.PRESENTATION_ACCEPT_AND_REMOVE_PARTICIPANTS,
    payload: response,
    isRejected,
  };
};

const guestLeaveVideoMeeting = (response) => {
  return {
    type: actions.GUEST_PARTICIPANT_LEAVE_VIDEO,
    payload: response,
  };
};

const participanMuteUnMuteMeeting = (
  response,
  isforAll,
  presenterViewHostFlag,
  presenterViewFlag,
  check,
) => {
  return {
    type: actions.PARTICIPANT_MUTEUNMUTE_VIDEO,
    payload: response,
    isforAll: isforAll,
    presenterViewHostFlag: presenterViewHostFlag,
    presenterViewFlag: presenterViewFlag,
    check: check,
  };
};

const participanRaisedUnRaisedHand = (response) => {
  return {
    type: actions.PARTICIPANT_RAISEDUNRAISEDHAND_VIDEO,
    payload: response,
  };
};

const resetRaisedHandGuids = () => {
  return {
    type: actions.RESET_RAISED_HAND_GUIDS,
  };
};

const participantHideUnhideVideo = (response) => {
  return {
    type: actions.PARTICIPANT_HIDEUNHIDE_VIDEO,
    payload: response,
  };
};

const muteUnmuteInit = () => {
  return {
    type: actions.MUTE_UNMUTE_PARTICIPANT_INIT,
  };
};

const muteUnmuteSuccess = (response, message) => {
  return {
    type: actions.MUTE_UNMUTE_PARTICIPANT_SUCCESS,
    response: response,
    message: message,
  };
};

const muteUnmuteFail = (message) => {
  return {
    type: actions.MUTE_UNMUTE_PARTICIPANT_FAIL,
    message: message,
  };
};

const muteUnMuteParticipantMainApi = (navigate, t, data) => {
  return (dispatch) => {
    dispatch(muteUnmuteInit());
    let form = new FormData();
    form.append("RequestMethod", muteUnMuteParticipant.RequestMethod);
    form.append("RequestData", JSON.stringify(data));

    axiosInstance
      .post(meetingApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(muteUnMuteParticipantMainApi(navigate, t, data));
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_MuteUnMuteParticpant_01".toLowerCase(),
                )
            ) {
              await dispatch(
                muteUnmuteSuccess(response.data.responseResult, ""),
              );
              // setNewParticipants((prevState) =>
              //   prevState.map((stateData) => {
              //
              //     // Check if the current participant's UID exists in the MuteUnMuteList
              //     const findData = data.MuteUnMuteList.find(
              //       (uidData) => String(uidData.UID) === String(stateData.guid)
              //     );
              //
              //     if (findData !== undefined) {
              //       // If found, return a new object with the updated 'isMuted' property
              //       return {
              //         ...stateData,
              //         mute: flag, // flag should be a boolean indicating mute/unmute
              //       };
              //     }
              //

              //     // If not found, return the original stateData
              //     return stateData;
              //   })
              // );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_MuteUnMuteParticpant_02".toLowerCase(),
                )
            ) {
              await dispatch(muteUnmuteFail(t("Invalid-request-data-2")));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_MuteUnMuteParticpant_03".toLowerCase(),
                )
            ) {
              await dispatch(muteUnmuteFail(t("Something-went-wrong")));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_MuteUnMuteParticpant_04".toLowerCase(),
                )
            ) {
              await dispatch(muteUnmuteFail(t("UnSuccessful")));
            }
          } else {
            await dispatch(muteUnmuteFail(t("Something-went-wrong")));
          }
        } else {
          await dispatch(muteUnmuteFail(t("Something-went-wrong")));
        }
      })
      .catch((response) => {
        logVideoError(
          "muteUnMuteParticipantMainApi",
          "request or response handling failed",
          response,
        );
        dispatch(muteUnmuteFail(t("Something-went-wrong")));
      });
  };
};

const hideUnHideParticipantGuestInit = () => {
  return {
    type: actions.HIDE_UNHIDE_PARTICIPANT_GUEST_VIDEO_INIT,
  };
};

const hideUnHideParticipantGuestSuccess = (response, message) => {
  return {
    type: actions.HIDE_UNHIDE_PARTICIPANT_GUEST_VIDEO_SUCCESS,
    response: response,
    message: message,
  };
};

const hideUnHideParticipantGuestFail = (message) => {
  return {
    type: actions.HIDE_UNHIDE_PARTICIPANT_GUEST_VIDEO_FAIL,
    message: message,
  };
};

const hideUnHideParticipantGuestMainApi = (navigate, t, data) => {
  return (dispatch) => {
    let form = new FormData();
    form.append("RequestMethod", hideUnHidePaticipantVideo.RequestMethod);
    form.append("RequestData", JSON.stringify(data));
    axiosInstance
      .post(meetingApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(hideUnHideParticipantGuestMainApi(navigate, t, data));
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_HideUnHideParticpantVideo_01".toLowerCase(),
                )
            ) {
              await dispatch(
                hideUnHideParticipantGuestSuccess(
                  response.data.responseResult,
                  "",
                ),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_HideUnHideParticpantVideo_02".toLowerCase(),
                )
            ) {
              await dispatch(
                hideUnHideParticipantGuestFail(t("Invalid-request-data-2")),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_HideUnHideParticpantVideo_03".toLowerCase(),
                )
            ) {
              await dispatch(
                hideUnHideParticipantGuestFail(t("Something-went-wrong")),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_HideUnHideParticpantVideo_04".toLowerCase(),
                )
            ) {
              await dispatch(hideUnHideParticipantGuestFail(t("UnSuccessful")));
            }
          } else {
            await dispatch(
              hideUnHideParticipantGuestFail(t("Something-went-wrong")),
            );
          }
        } else {
          await dispatch(
            hideUnHideParticipantGuestFail(t("Something-went-wrong")),
          );
        }
      })
      .catch((response) => {
        logVideoError(
          "hideUnHideParticipantGuestMainApi",
          "request or response handling failed",
          response,
        );
        dispatch(hideUnHideParticipantGuestFail(t("Something-went-wrong")));
      });
  };
};
// FOR PARTICIPANT MAX PANEL
const maxParticipantVideoCallPanel = (response) => {
  return {
    type: actions.MAX_PARTICIPANT_VIDEO_CALL_PANEL,
    response: response,
  };
};

// CR(0012249) — see PRESENTATION_JOIN_FLOW_FLAG in action_types.js
const presentationJoinFlowFlag = (response) => {
  return {
    type: actions.PRESENTATION_JOIN_FLOW_FLAG,
    response: response,
  };
};

// CR(0012249) — see action_types.js for why this is separate from
// presenterViewFlag. response is the meeting ID a presentation is
// currently active for (or null when none is active).
const activePresentationMeetingID = (response) => {
  return {
    type: actions.ACTIVE_PRESENTATION_MEETING_ID,
    response: response,
  };
};

// For Denied Max Patrticipant Video Compnent
const maxParticipantVideoDenied = (response) => {
  return {
    type: actions.MAX_PARTICIPANT_VIDEO_DENIED,
    response: response,
  };
};

// For Removed Max Patrticipant Video Compnent
const maxParticipantVideoRemoved = (response) => {
  return {
    type: actions.MAX_PARTICIPANT_VIDEO_REMOVED,
    response: response,
  };
};

const getParticipantsNewJoin = (response) => {
  return {
    type: actions.GET_MEETING_NEW_PARTICIPANT_JOIN,
    response: response,
  };
};

const getParticipantMeetingJoinInit = () => {
  return {
    type: actions.JOIN_MEETING_VIDEO_REQUEST_INIT,
  };
};

const getParticipantMeetingJoinSuccess = (response, message) => {
  return {
    type: actions.JOIN_MEETING_VIDEO_REQUEST_SUCCESS,
    response: response,
    message: message,
  };
};

const getParticipantMeetingJoinFail = (message) => {
  return {
    type: actions.JOIN_MEETING_VIDEO_REQUEST_FAIL,
    message: message,
  };
};

const getParticipantMeetingJoinMainApi = (
  navigate,
  t,
  data,
  // Only the waiting-room component passes these; other callers don't.
  setIsWaiting = () => {},
  setGetReady = () => {},
  setJoinButton = () => {},
) => {
  return (dispatch) => {
    dispatch(getParticipantMeetingJoinInit());
    let form = new FormData();
    form.append("RequestMethod", joinMeetingVideoRequest.RequestMethod);
    form.append("RequestData", JSON.stringify(data));

    axiosInstance
      .post(meetingApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(
            getParticipantMeetingJoinMainApi(
              navigate,
              t,
              data,
              setIsWaiting,
              setGetReady,
              setJoinButton,
            ),
          );
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_JoinMeetingVideoRequest_01".toLowerCase(),
                )
            ) {
              const meetingHost = {
                isHost: false,
                isHostId: 0,
                isDashboardVideo: true,
              };
              await dispatch(makeHostNow(meetingHost));
              localStorage.setItem(
                "meetinHostInfo",
                JSON.stringify(meetingHost),
              );

              localStorage.setItem(
                "isHost",
                response.data.responseResult.isHost,
              );

              if (!response.data.responseResult.isHost) {
                localStorage.setItem(
                  "participantRoomId",
                  response.data.responseResult.roomID,
                );
                localStorage.setItem(
                  "participantUID",
                  response.data.responseResult.guid,
                );
                sessionStorage.setItem("isWaiting", true);
                // Remember the waiting room so every leave path can pick the waiting-room API
                setWaitingRoomState({
                  type: "meetingVideo",
                  meetingID: Number(
                    data?.MeetingId ?? localStorage.getItem("currentMeetingID"),
                  ),
                  guid: response.data.responseResult.guid,
                });
              }

              // await dispatch(maxHostVideoCallPanel(false));
              // dispatch(maximizeVideoPanelFlag(true));
              try {
                setIsWaiting(true);
                setGetReady(false);
                setJoinButton(false);
              } catch (error) {
                console.error(
                  "src/store/actions/VideoFeature_actions.js:",
                  error,
                );
              }
              await dispatch(
                getParticipantMeetingJoinSuccess(
                  response.data.responseResult,
                  t("Join-request-sent-to-host"),
                ),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_JoinMeetingVideoRequest_02".toLowerCase(),
                )
            ) {
              await dispatch(maxHostVideoCallPanel(false));
              sessionStorage.setItem("NonMeetingVideoCall", false);
              localStorage.setItem("CallType", 2);
              localStorage.setItem("isMeeting", true);
              sessionStorage.setItem("isMeeting", true);
              localStorage.setItem("isMeetingVideo", true);
              sessionStorage.setItem("alreadyInMeetingVideo", true);
              let Data = { RoomID: response.data.responseResult.roomID };
              await dispatch(
                participantListWaitingListMainApi(Data, navigate, t),
              );
              dispatch(maximizeVideoPanelFlag(true));
              localStorage.setItem(
                "newRoomId",
                response.data.responseResult.roomID,
              );
              localStorage.setItem(
                "isHost",
                response.data.responseResult.isHost,
              );
              const meetingHost = {
                isHost: response.data.responseResult.isHost,
                isHostId: Number(localStorage.getItem("userID")),
                isDashboardVideo: true,
              };
              dispatch(makeHostNow(meetingHost));
              localStorage.setItem(
                "meetinHostInfo",
                JSON.stringify(meetingHost),
              );
              localStorage.setItem("isGuid", response.data.responseResult.guid);
              localStorage.setItem(
                "isEmail",
                response.data.responseResult.email,
              );
              localStorage.setItem(
                "hostUrl",
                response.data.responseResult.videoURL,
              );
              await dispatch(
                getParticipantMeetingJoinSuccess(
                  t("ScheduleCall-joined-and-is-host"),
                ),
              );
              try {
                setJoinButton(false);
              } catch (error) {
                console.error(
                  "src/store/actions/VideoFeature_actions.js:",
                  error,
                );
              }
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_JoinMeetingVideoRequest_03".toLowerCase(),
                )
            ) {
              await dispatch(participantVideoButtonState(false));
              await dispatch(videoIconOrButtonState(false));
              try {
                setJoinButton(false);
              } catch (error) {
                console.error(
                  "src/store/actions/VideoFeature_actions.js:",
                  error,
                );
              }
              await dispatch(
                getParticipantMeetingJoinFail(
                  t("invalid-video-call-url-provided"),
                ),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_JoinMeetingVideoRequest_04".toLowerCase(),
                )
            ) {
              await dispatch(participantVideoButtonState(false));
              await dispatch(videoIconOrButtonState(false));
              try {
                setJoinButton(false);
              } catch (error) {
                console.error(
                  "src/store/actions/VideoFeature_actions.js:",
                  error,
                );
              }
              await dispatch(
                getParticipantMeetingJoinFail(t("Could-not-join-call")),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_JoinMeetingVideoRequest_05".toLowerCase(),
                )
            ) {
              try {
                setJoinButton(false);
                dispatch(participantVideoButtonState(false));
                dispatch(videoIconOrButtonState(false));
              } catch (error) {
                console.error(
                  "src/store/actions/VideoFeature_actions.js:",
                  error,
                );
              }
              await dispatch(
                getParticipantMeetingJoinFail(t("Something-went-wrong")),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_JoinMeetingVideoRequest_06".toLowerCase(),
                )
            ) {
              try {
                await dispatch(maxParticipantVideoCallPanel(true));
                await dispatch(normalizeVideoPanelFlag(false));
                await dispatch(maximizeVideoPanelFlag(false));
                await dispatch(minimizeVideoPanelFlag(false));
                await dispatch(videoIconOrButtonState(false));
                await dispatch(screenShareTriggeredGlobally(false));
                await dispatch(participantVideoButtonState(false));
                localStorage.removeItem("newRoomId");
                localStorage.setItem("isMeetingVideo", false);
                localStorage.removeItem("refinedVideoUrl");
                localStorage.removeItem("participantRoomId");
                localStorage.removeItem("isSharedSceenEnable");
                localStorage.setItem("refinedVideoGiven", false);
                localStorage.setItem("isWebCamEnabled", false);
                localStorage.setItem("isMicEnabled", false);
                localStorage.setItem("activeCall", false);
                sessionStorage.setItem(
                  "activeCallSessionforOtoandGroup",
                  false,
                );

                localStorage.setItem("isMeetingVideoHostCheck", false);
                await dispatch(setAudioControlHost(false));

                await dispatch(setVideoControlHost(false));
                setJoinButton(false);
                dispatch(participantVideoButtonState(false));
                dispatch(videoIconOrButtonState(false));
              } catch (error) {
                console.error(
                  "src/store/actions/VideoFeature_actions.js:",
                  error,
                );
              }
              await dispatch(getParticipantMeetingJoinFail(t("")));
            }
          } else {
            try {
              setJoinButton(false);
              dispatch(participantVideoButtonState(false));
              dispatch(videoIconOrButtonState(false));
            } catch (error) {
              console.error(
                "src/store/actions/VideoFeature_actions.js:",
                error,
              );
            }
            await dispatch(
              getParticipantMeetingJoinFail(t("Something-went-wrong")),
            );
          }
        } else {
          try {
            setJoinButton(false);
            dispatch(participantVideoButtonState(false));
            dispatch(videoIconOrButtonState(false));
          } catch (error) {
            console.error("src/store/actions/VideoFeature_actions.js:", error);
          }
          await dispatch(
            getParticipantMeetingJoinFail(t("Something-went-wrong")),
          );
        }
      })
      .catch((response) => {
        logVideoError(
          "getParticipantMeetingJoinMainApi",
          "request or response handling failed",
          response,
        );
        try {
          setJoinButton(false);
          dispatch(participantVideoButtonState(false));
          dispatch(videoIconOrButtonState(false));
        } catch (error) {
          console.error("src/store/actions/VideoFeature_actions.js:", error);
        }
        dispatch(getParticipantMeetingJoinFail(t("Something-went-wrong")));
      });
  };
};

const maxHostVideoCallPanel = (response) => {
  return {
    type: actions.MAX_HOST_VIDEO_CALL_PANEL,
    response: response,
  };
};

const normalHostVideoCallPanel = (response) => {
  return {
    type: actions.NORMAL_HOST_VIDEO_CALL_PANEL,
    response: response,
  };
};

// For Removed Max Patrticipant Video Compnent
const setParticipantRemovedFromVideobyHost = (response) => {
  return {
    type: actions.PARTICIPANT_REMOVED_FROM_VIDEO_BY_HOST,
    response: response,
  };
};

// For LeaveMeeting To join Different
const setParticipantLeaveCallForJoinNonMeetingCall = (response) => {
  return {
    type: actions.PARTICIPANT_LEAVE_CALL_FOR_JOIN_NON_MEETING_CALL,
    response: response,
  };
};
const participantListAndWaitingListInit = () => {
  return {
    type: actions.GET_VIDEO_CALL_PARTICIPANT_AND_WAITING_LIST_INIT,
  };
};

const participantListAndWaitingListSuccess = (response, message) => {
  return {
    type: actions.GET_VIDEO_CALL_PARTICIPANT_AND_WAITING_LIST_SUCCESS,
    response: response,
    message: message,
  };
};

const participantListAndWaitingListFail = (message) => {
  return {
    type: actions.GET_VIDEO_CALL_PARTICIPANT_AND_WAITING_LIST_FAIL,
    message: message,
  };
};

// GetVideoCallParticipantsAndWaitingList: RoomID must be a real value, and the
// same room is not requested twice within a short window (a repeated MQTT /
// handler run used to send it twice, the second time sometimes with "null").
// The 417 token-refresh retry passes isRetry and is never dropped.
const WAITING_LIST_DEDUPE_MS = 1500;
const recentWaitingListRequests = new Map();

const presenterRosterSeeded = (participantList) => {
  return {
    type: actions.PRESENTER_ROSTER_SEEDED,
    response: participantList,
  };
};

// seedPresenterRoster: the presenter's own start call also fills the presentation roster from this response
const participantListWaitingListMainApi = (
  Data,
  navigate,
  t,
  isRetry = false,
  seedPresenterRoster = false,
) => {
  return (dispatch) => {
    const requestRoomID = Data?.RoomID;
    if (
      requestRoomID === null ||
      requestRoomID === undefined ||
      ["", "null", "undefined", "0"].includes(String(requestRoomID).trim())
    ) {
      console.error(
        "src/store/actions/VideoFeature_actions.js: GetVideoCallParticipantsAndWaitingList not sent — RoomID missing",
        Data,
      );
      return;
    }
    // The presenter's one-shot start call must never be dropped by the dedupe window
    if (!isRetry && !seedPresenterRoster) {
      const now = Date.now();
      const last = recentWaitingListRequests.get(String(requestRoomID));
      if (last && now - last < WAITING_LIST_DEDUPE_MS) {
        return;
      }
      recentWaitingListRequests.set(String(requestRoomID), now);
    }
    dispatch(participantListAndWaitingListInit());
    let form = new FormData();
    form.append(
      "RequestMethod",
      getVideoCallParticipantsAndWaitingList.RequestMethod,
    );
    form.append("RequestData", JSON.stringify(Data));
    axiosInstance
      .post(videoApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(
            participantListWaitingListMainApi(
              Data,
              navigate,
              t,
              true,
              seedPresenterRoster,
            ),
          );
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Video_VideoServiceManager_GetVideoCallParticipantsAndWaitingList_01".toLowerCase(),
                )
            ) {
              await dispatch(
                participantListAndWaitingListSuccess(
                  response.data.responseResult,
                  t("Record-found"),
                ),
              );
              if (seedPresenterRoster) {
                dispatch(
                  presenterRosterSeeded(
                    response.data.responseResult.participantList,
                  ),
                );
              }
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Video_VideoServiceManager_GetVideoCallParticipantsAndWaitingList_02".toLowerCase(),
                )
            ) {
              await dispatch(
                participantListAndWaitingListFail(t("UnSuccessful")),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Video_VideoServiceManager_GetVideoCallParticipantsAndWaitingList_03".toLowerCase(),
                )
            ) {
              await dispatch(
                participantListAndWaitingListFail(t("Something-went-wrong")),
              );
            }
          } else {
            await dispatch(
              participantListAndWaitingListFail(t("Something-went-wrong")),
            );
          }
        } else {
          await dispatch(
            participantListAndWaitingListFail(t("Something-went-wrong")),
          );
        }
      })
      .catch((response) => {
        logVideoError(
          "participantListWaitingListMainApi",
          "request or response handling failed",
          response,
        );
        dispatch(getParticipantMeetingJoinFail(t("Something-went-wrong")));
      });
  };
};

//FOR NAVIGATE PARTICIPANT SCREEN
const participantVideoNavigationScreen = (response) => {
  return {
    type: actions.PARTICIPANT_VIDEO_SCREEN_NAVIGATION,
    response: response,
  };
};

// SET HOST VIDEO CAMERA
const setVideoControlHost = (response) => {
  return {
    type: actions.SET_MQTT_VIDEO_CONTROLE_HOST,
    response: response,
  };
};

// SET HOST AUDIO CONTROL
const setAudioControlHost = (response) => {
  return {
    type: actions.SET_MQTT_VOICE_CONTROLE_HOST,
    response: response,
  };
};

// Get Video Url For Partcipants
const getVideoUrlForParticipant = (response) => {
  return {
    type: actions.GET_VIDEOURL_PARTICIPANT,
    response: response,
  };
};

// SET MQTTT FOR VOICE PARTICIPANT
const setRaisedUnRaisedParticiant = (response) => {
  return {
    type: actions.SET_RAISED_UNRAISED_PPARTICIPANT,
    response: response,
  };
};

//Normal Participant Video Component
const normalParticipantVideoCallPanel = (response) => {
  return {
    type: actions.PARTICIPANT_VIDEO_CALL_NORMAL_PANEL,
    response: response,
  };
};

// CHECK WHOSE IS THE HOST NOW
const checkHostNow = (response) => {
  return {
    type: actions.CHECK_HOST_HOST_NOW,
    response: response,
  };
};

const makeHostNow = (response) => {
  return {
    type: actions.MAKE_HOST_HOST_NOW,
    response: response,
  };
};
const setMicState = (isEnabled) => ({
  type: actions.MIC_ENABLE_WHEN_HOST_PANEL_MIC_ENABLE,
  payload: isEnabled,
});
const setVideoState = (isEnabled) => ({
  type: actions.VIDEO_ENABLE_WHEN_HOST_PANEL_VIDEO_ENABLE,
  payload: isEnabled,
});

const participantLeaveVideoMeeting = (response) => {
  return {
    type: actions.VIDEO_PARTICIPANT_NON_GUEST_LEFT,
    payload: response,
  };
};

const getVideoCallParticipantInit = () => {
  return {
    type: actions.GET_VIDEO_PARTICIPANTS_FOR_INIT,
  };
};

const getVideoCallParticipantSuccess = (response, message) => {
  return {
    type: actions.GET_VIDEO_PARTICIPANTS_FOR_SUCCESS,
    response: response,
    message: message,
  };
};

const getVideoCallParticipantFail = (message) => {
  return {
    type: actions.GET_VIDEO_PARTICIPANTS_FOR_FAIL,
    message: message,
  };
};

// GetVideoCallParticipants: same protection as the waiting-list call below —
// RoomID must be real, and the same room is not requested twice within a short
// window (a host transfer triggers this from both the TransferMeetingHost
// response and the HOST_TRANSFERRED_NOTIFICATION MQTT). The 417 token-refresh
// retry passes isRetry and is never dropped.
const PARTICIPANTS_DEDUPE_MS = 1500;
const recentParticipantsRequests = new Map();

const getVideoCallParticipantsMainApi = (
  Data,
  navigate,
  t,
  isRetry = false,
) => {
  return (dispatch) => {
    const requestRoomID = Data?.RoomID;
    if (
      requestRoomID === null ||
      requestRoomID === undefined ||
      ["", "null", "undefined", "0"].includes(String(requestRoomID).trim())
    ) {
      console.error(
        "src/store/actions/VideoFeature_actions.js: GetVideoCallParticipants not sent — RoomID missing",
        Data,
      );
      return;
    }
    if (!isRetry) {
      const now = Date.now();
      const last = recentParticipantsRequests.get(String(requestRoomID));
      if (last && now - last < PARTICIPANTS_DEDUPE_MS) {
        return;
      }
      recentParticipantsRequests.set(String(requestRoomID), now);
    }
    dispatch(getVideoCallParticipantInit());
    let form = new FormData();
    form.append(
      "RequestMethod",
      getVideoCallParticipantsForGuest.RequestMethod,
    );
    form.append("RequestData", JSON.stringify(Data));
    axiosInstance
      .post(videoApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(getVideoCallParticipantsMainApi(Data, navigate, t, true));
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Video_VideoServiceManager_GetVideoCallParticipants_01".toLowerCase(),
                )
            ) {
              // function saveCurrentMeetingHost(data) {
              //   // Filter the data to get only participants where isHost is true
              //   const hosts = data
              //     .filter((participant) => participant.isHost)
              //     .map(({ guid, userID }) => ({ guid, userID }));

              //   // Save the result in session storage with the key 'currentmeetingHost'
              //   sessionStorage.setItem(
              //     "currentmeetingHost",
              //     JSON.stringify(hosts)
              //   );
              // }
              // saveCurrentMeetingHost(
              //   response.data.responseResult.participantList
              // );
              await dispatch(
                getVideoCallParticipantSuccess(
                  response.data.responseResult,
                  "",
                ),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Video_VideoServiceManager_GetVideoCallParticipants_02".toLowerCase(),
                )
            ) {
              await dispatch(getVideoCallParticipantFail(t("No-record-found")));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Video_VideoServiceManager_GetVideoCallParticipants_03".toLowerCase(),
                )
            ) {
              await dispatch(getVideoCallParticipantFail(t("UnSuccessful")));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Video_VideoServiceManager_GetVideoCallParticipants_04".toLowerCase(),
                )
            ) {
              await dispatch(
                getVideoCallParticipantFail(t("Something-went-wrong")),
              );
            }
          } else {
            await dispatch(
              getVideoCallParticipantFail(t("Something-went-wrong")),
            );
          }
        } else {
          await dispatch(
            getVideoCallParticipantFail(t("Something-went-wrong")),
          );
        }
      })
      .catch((response) => {
        logVideoError(
          "getVideoCallParticipantsMainApi",
          "request or response handling failed",
          response,
        );
        dispatch(getVideoCallParticipantFail(t("Something-went-wrong")));
      });
  };
};

const toggleParticipantsVisibility = (isVisible) => {
  return {
    type: actions.TOGGLE_PARTICIPANTS_VISIBILITY,
    payload: isVisible,
  };
};

// FOR AUDIO STREAM GLOBAL
const globalStateForAudioStream = (response) => {
  return {
    type: actions.GLOBAL_STREAM_AUDIO,
    response: response,
  };
};

//FOR VIDEO STREAM GLOBAL
const globalStateForVideoStream = (response) => {
  return {
    type: actions.GLOBAL_STREAM_VIDEO,
    response: response,
  };
};

//FOR GLOBAL NAVIGATORE VIDEO STREAM
const globalNavigatorVideoStream = (response) => {
  return {
    type: actions.GLOBAL_NAVIGATORE_VIDEO_STREAM,
    response: response,
  };
};
// For Removed Max Patrticipant Video Compnent
const leaveMeetingOnlogout = (response) => {
  return {
    type: actions.LEAVE_MEETING_ON_LOGOUT,
    response: response,
  };
};
const leaveMeetingVideoOnlogout = (response) => {
  return {
    type: actions.LEAVE_MEETING_VIDEO_ON_LOGOUT,
    response: response,
  };
};

// FOR CONVERT PARTICIPANT TO HOST
const makeParticipantHost = (response, flag) => {
  return {
    type: actions.MAKE_A_PARTICIPANT_HOST,
    flag: flag,
    response: response,
  };
};

//FOR NON-MEETING-VIDEO-MODAL
const nonMeetingVideoGlobalModal = (response) => {
  return {
    type: actions.NON_MEETING_VIDEO_MODAL,
    response: response,
  };
};

//For Close QuickMeeting Video Call
const endMeetingStatusForQuickMeetingVideo = (response) => {
  return {
    type: actions.CLOSE_VIDEOCALL_QUICK_MEETING,
    response: response,
  };
};

//For Close QuickMeeting Modal Call
const endMeetingStatusForQuickMeetingModal = (response) => {
  return {
    type: actions.CLOSE_QUICK_MEETING_VIDEO_MODAL,
    response: response,
  };
};

//For End Video Status Mqtt Response
const leaveMeetingVideoOnEndStatusMqtt = (response) => {
  return {
    type: actions.LEAVE_MEETINGVIDEO_END_STATUS_RESPONSE,
    response: response,
  };
};

//For End Meeting Status Mqtt Response
const leaveMeetingOnEndStatusMqtt = (response) => {
  return {
    type: actions.LEAVE_MEETING_END_STATUS_RESPONSE,
    response: response,
  };
};

// For videoIcon enable and disable or button
const videoIconOrButtonState = (response) => {
  return {
    type: actions.VIDEO_BUTTON_OR_ICON_STATE,
    response: response,
  };
};

//For VideoIcon Enable and Disable button From Participant Side
const participantVideoButtonState = (response) => {
  return {
    type: actions.PARTICIPANT_BUTTON_VIDEO_ENABLE_DISABLE,
    response: response,
  };
};

// For clear Message
const clearMessegesVideoFeature = (response) => {
  return {
    type: actions.CLEAR_VIDEOFEATURE_MESSAGES,
  };
};

//For VideoIcon Enable and Disable button From Participant Side
const disableZoomBeforeJoinSession = (response) => {
  return {
    type: actions.DISABLE_BUTTONS_ZOOM_BEFORE_JOIN_SESSION,
    response: response,
  };
};

//For Presenter View Global State
const presenterViewGlobalState = (
  presenterMeetingId,
  presenterViewFlag,
  presenterViewHostFlag,
  presenterViewJoinFlag,
) => {
  return {
    type: actions.SET_MQTT_PRESENTER_RESPONSE,
    payload: {
      presenterMeetingId,
      presenterViewFlag,
      presenterViewHostFlag,
      presenterViewJoinFlag,
    },
  };
};

// For Open Presenter View
const openPresenterInit = () => {
  return {
    type: actions.OPEN_PRESENTER_VIEW_INIT,
  };
};

const openPresenterSuccess = (response, message) => {
  return {
    type: actions.OPEN_PRESENTER_VIEW_SUCCESS,
    response: response,
    message: message,
  };
};

const openPresenterFail = (message) => {
  return {
    type: actions.OPEN_PRESENTER_VIEW_FAIL,
    message: message,
  };
};

const openPresenterViewMainApi = (
  t,
  navigate,
  data,
  currentMeeting,
  actiontype,
) => {
  let videoCallURL = String(localStorage.getItem("videoCallURL"));
  let newData = {
    VideoCallURL: videoCallURL,
    Guid: "",
    WasInVideo: data.WasInVideo,
  };
  return (dispatch) => {
    dispatch(openPresenterInit());
    let form = new FormData();
    form.append("RequestMethod", openPresenterView.RequestMethod);
    form.append("RequestData", JSON.stringify(newData));

    axiosInstance
      .post(meetingApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(
            openPresenterViewMainApi(
              t,
              navigate,
              data,
              currentMeeting,
              actiontype,
            ),
          );
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_OpenPresenterView_01".toLowerCase(),
                )
            ) {
              let isMeetingVideoHostCheck = JSON.parse(
                localStorage.getItem("isMeetingVideoHostCheck"),
              );
              let isZoomEnabled = JSON.parse(
                localStorage.getItem("isZoomEnabled"),
              );
              let isWaiting = JSON.parse(sessionStorage.getItem("isWaiting"));
              if (isZoomEnabled) {
                localStorage.setItem(
                  "presenterViewvideoURL",
                  response.data.responseResult.videoURL,
                );
              }

              if (actiontype === 4) {
                let isMeetingVideo = JSON.parse(
                  localStorage.getItem("isMeetingVideo"),
                );
                if (isMeetingVideo) {
                  if (isWaiting) {
                    const meetingHost = {
                      isHost: isMeetingVideoHostCheck,
                      isHostId: 0,
                      isDashboardVideo: true,
                    };
                    dispatch(makeHostNow(meetingHost));
                    localStorage.setItem(
                      "meetinHostInfo",
                      JSON.stringify(meetingHost),
                    );
                    if (isMeetingVideoHostCheck) {
                      localStorage.setItem(
                        "isGuid",
                        response.data.responseResult.guid,
                      );
                    } else {
                      localStorage.setItem(
                        "participantUID",
                        response.data.responseResult.guid,
                      );
                    }
                    localStorage.setItem(
                      "acceptedRoomID",
                      response.data.responseResult.roomID,
                    );
                    sessionStorage.removeItem("alreadyInMeetingVideo");
                  } else {
                    sessionStorage.setItem("alreadyInMeetingVideo", true);
                  }
                } else {
                  const meetingHost = {
                    isHost: isMeetingVideoHostCheck,
                    isHostId: 0,
                    isDashboardVideo: true,
                  };
                  dispatch(makeHostNow(meetingHost));
                  localStorage.setItem(
                    "meetinHostInfo",
                    JSON.stringify(meetingHost),
                  );
                  if (isMeetingVideoHostCheck) {
                    localStorage.setItem(
                      "isGuid",
                      response.data.responseResult.guid,
                    );
                  } else {
                    localStorage.setItem(
                      "participantUID",
                      response.data.responseResult.guid,
                    );
                  }
                  localStorage.setItem(
                    "acceptedRoomID",
                    response.data.responseResult.roomID,
                  );
                  sessionStorage.removeItem("alreadyInMeetingVideo");
                }
                await dispatch(
                  presenterViewGlobalState(currentMeeting, true, true, true),
                );
                // ROOT CAUSE of "stale presenterViewFlag bleeds into other
                // meetings": this is the AgendaViewer "Start Presentation"
                // path (actiontype 4) for ANY presenter, organizer or not.
                // Unlike startPresenterViewMainApi (the other start-presenter
                // action), this one never set presenterStartedFlag, so
                // onClickStopPresenter's `if (presenterStartedFlag)` check
                // always fell through to leavePresenterViewMainApi instead of
                // stopPresenterViewMainApi. Leave only fully resets
                // presenterViewFlag when alreadyInMeetingVideo happens to be
                // true; Stop always does. Without this, presenterViewFlag can
                // stay stuck at true after "leaving" your own presentation,
                // which other components (e.g. AgendaViewer's button/video
                // icon for a DIFFERENT meeting) read as "a presentation is
                // still active" since these flags are global, not
                // per-meeting.
                dispatch(presenterStartedMainFlag(true));
                await dispatch(maximizeVideoPanelFlag(true));
                await dispatch(normalizeVideoPanelFlag(false));
              }

              await dispatch(
                openPresenterSuccess(response.data.responseResult, ""),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_OpenPresenterView_02".toLowerCase(),
                )
            ) {
              await dispatch(openPresenterFail(t("UnSuccessful")));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_OpenPresenterView_03".toLowerCase(),
                )
            ) {
              await dispatch(openPresenterFail(t("Something-went-wrong")));
            }
          } else {
            await dispatch(openPresenterFail(t("Something-went-wrong")));
          }
        } else {
          await dispatch(openPresenterFail(t("Something-went-wrong")));
        }
      })
      .catch((response) => {
        logVideoError(
          "openPresenterViewMainApi",
          "request or response handling failed",
          response,
        );
        dispatch(openPresenterFail(t("Something-went-wrong")));
      });
  };
};

//FOR START PRESENTER
const startPresenterInit = () => {
  return {
    type: actions.START_PRESENTER_VIEW_INIT,
  };
};

const startPresenterSuccess = (response, message) => {
  return {
    type: actions.START_PRESENTER_VIEW_SUCCESS,
    response: response,
    message: message,
  };
};

const startPresenterFail = (message) => {
  return {
    type: actions.START_PRESENTER_VIEW_FAIL,
    message: message,
  };
};

const startPresenterViewMainApi = (navigate, t, data, flag) => {
  return (dispatch) => {
    dispatch(startPresenterInit());
    let form = new FormData();
    form.append("RequestMethod", startPresenterView.RequestMethod);
    form.append("RequestData", JSON.stringify(data));

    axiosInstance
      .post(meetingApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(startPresenterViewMainApi(navigate, t, data, flag));
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_StartPresenterView_01".toLowerCase(),
                )
            ) {
              try {
                localStorage.setItem("isWebCamEnabled", true);
                if (flag === 1) {
                  localStorage.removeItem("CallType");
                  const meetingId =
                    store.getState().NewMeetingreducer?.currentMeetingInfo
                      ?.meetingID;
                  await dispatch(
                    presenterViewGlobalState(meetingId, true, true, true),
                  );
                  dispatch(maximizeVideoPanelFlag(true));
                  dispatch(normalizeVideoPanelFlag(false));
                  dispatch(minimizeVideoPanelFlag(false));
                }
              } catch (error) {
                console.error(
                  "src/store/actions/VideoFeature_actions.js:",
                  error,
                );
              }

              dispatch(presenterStartedMainFlag(true));
              await dispatch(
                startPresenterSuccess(response.data.responseResult, ""),
              );
              // Requests that reached the presenter before this response were held back: open the popup for them now
              if (flag === 1) {
                const pendingPresentationRequests =
                  store.getState().videoFeatureReducer
                    ?.presentationWaitingParticipantsList;
                if (pendingPresentationRequests?.length > 0) {
                  dispatch(guestJoinPopup(true));
                }
              }
              // Only the user who started the presentation loads the latest participant + waiting list
              if (flag === 1) {
                try {
                  const inMeetingVideo = Boolean(data?.WasInVideo);
                  const meetingVideoHost = JSON.parse(
                    localStorage.getItem("isMeetingVideoHostCheck"),
                  );
                  // Host: video room; participant in video: own video room; otherwise the presentation room
                  const presenterRoomID = !inMeetingVideo
                    ? data?.RoomID
                    : meetingVideoHost
                      ? localStorage.getItem("newRoomId") || data?.RoomID
                      : localStorage.getItem("participantRoomId") ||
                        data?.RoomID;
                  if (presenterRoomID) {
                    dispatch(
                      participantListWaitingListMainApi(
                        { RoomID: String(presenterRoomID) },
                        navigate,
                        t,
                        false,
                        true,
                      ),
                    );
                  }
                } catch (error) {
                  console.error(
                    "src/store/actions/VideoFeature_actions.js:",
                    error,
                  );
                }
              }
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_StartPresenterView_02".toLowerCase(),
                )
            ) {
              await dispatch(
                startPresenterFail(t("Presentation-is-already-underway")),
              );
              // CR(0012249): a presentation is already active — this no
              // longer joins directly, it opens the waiting room (same as
              // clicking "Join Presentation" or receiving
              // MEETING_PRESENTATION_STARTED). The actual join happens
              // later via joinPresenterViewMainApi, only once the host
              // admits the request.
              localStorage.setItem(
                "presentationRoomID",
                String(response.data.responseResult.roomID),
              );
              dispatch(presentationJoinFlowFlag(true));
              dispatch(maxParticipantVideoCallPanel(true));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_StartPresenterView_03".toLowerCase(),
                )
            ) {
              await dispatch(presenterViewGlobalState(0, false, false, false));
              dispatch(maximizeVideoPanelFlag(false));
              dispatch(normalizeVideoPanelFlag(false));
              dispatch(minimizeVideoPanelFlag(false));
              await dispatch(
                startPresenterFail(t("Error-while-starting-presentation")),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_StartPresenterView_04".toLowerCase(),
                )
            ) {
              await dispatch(startPresenterFail(t("Something-went-wrong")));
            }
          } else {
            await dispatch(startPresenterFail(t("Something-went-wrong")));
          }
        } else {
          await dispatch(startPresenterFail(t("Something-went-wrong")));
        }
      })
      .catch((response) => {
        logVideoError(
          "startPresenterViewMainApi",
          "request or response handling failed",
          response,
        );
        dispatch(startPresenterFail(t("Something-went-wrong")));
      });
  };
};

//FOR STop PRESENTER
const stopPresenterInit = () => {
  return {
    type: actions.STOP_PRESENTER_VIEW_INIT,
  };
};

const stopPresenterSuccess = (response, message) => {
  return {
    type: actions.STOP_PRESENTER_VIEW_SUCCESS,
    response: response,
    message: message,
  };
};

const stopPresenterFail = (message) => {
  return {
    type: actions.STOP_PRESENTER_VIEW_FAIL,
    message: message,
  };
};

const stopPresenterViewMainApi = (
  navigate,
  t,
  data,
  flag,
  setLeaveMeetingVideoForOneToOneOrGroup,
  setJoiningOneToOneAfterLeavingPresenterView,
  setLeavePresenterViewToJoinOneToOne,
  stopApiCalledRef,
  onDone,
) => {
  console.log(data, "presenterViewJoinFlag");
  let videoCallURL = Number(localStorage.getItem("videoCallURL"));
  let newdata = {
    MeetingID: data.MeetingID,
    RoomID: data.RoomID,
    VideoCallUrl: videoCallURL,
  };
  // Several callers (AgendaViewer, Header2 logout, NewEndMeetingModal) don't
  // pass the lock ref, so guard every unlock; unlock on every terminal outcome
  // so a failed stop can't block later stops until reload.
  const releaseStopLock = () => {
    if (stopApiCalledRef) {
      stopApiCalledRef.current = false; // 🔓 UNLOCK
    }
  };
  return (dispatch) => {
    // True once a 417 retry took over onDone, so it fires once, after the retry finishes
    let retryHandedOff = false;
    dispatch(stopPresenterInit());
    let form = new FormData();
    form.append("RequestMethod", stopPresenterView.RequestMethod);
    form.append("RequestData", JSON.stringify(newdata));

    axiosInstance
      .post(meetingApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          retryHandedOff = true;
          await dispatch(RefreshToken(navigate, t));
          dispatch(
            stopPresenterViewMainApi(
              navigate,
              t,
              data,
              flag,
              setLeaveMeetingVideoForOneToOneOrGroup,
              setJoiningOneToOneAfterLeavingPresenterView,
              setLeavePresenterViewToJoinOneToOne,
              stopApiCalledRef,
              onDone,
            ),
          );
        } else if (response.data.responseCode === 200) {
          try {
            if (response.data.responseResult.isExecuted === true) {
              console.log("This is Stop presentation hit");

              if (
                response.data.responseResult.responseMessage
                  .toLowerCase()
                  .includes(
                    "Meeting_MeetingServiceManager_StopPresenterView_01".toLowerCase(),
                  )
              ) {
                // Presenter who is also the meeting-video host: reload the
                // participant + waiting list now that presenting has stopped.
                // Kept above the ref line so callers that don't pass
                // stopApiCalledRef still reach it. Skipped for flag 3 (leaving
                // meeting video for a 1:1/group call).
                try {
                  const inMeetingVideo = JSON.parse(
                    localStorage.getItem("isMeetingVideo"),
                  );
                  const meetingVideoHost = JSON.parse(
                    localStorage.getItem("isMeetingVideoHostCheck"),
                  );
                  const hostRoomID =
                    localStorage.getItem("newRoomId") || data.RoomID;
                  if (inMeetingVideo && meetingVideoHost && flag !== 3) {
                    if (hostRoomID && String(hostRoomID) !== "null") {
                      dispatch(
                        participantListWaitingListMainApi(
                          { RoomID: String(hostRoomID) },
                          navigate,
                          t,
                        ),
                      );
                    }
                  } else if (
                    inMeetingVideo &&
                    !meetingVideoHost &&
                    flag !== 3
                  ) {
                    // Non-host participant who presented: reload the participant
                    // list (getAllParticipantMain) for their meeting-video room.
                    const participantRoomID =
                      localStorage.getItem("participantRoomId") || data.RoomID;
                    if (
                      participantRoomID &&
                      String(participantRoomID) !== "null"
                    ) {
                      dispatch(
                        getVideoCallParticipantsMainApi(
                          { RoomID: String(participantRoomID) },
                          navigate,
                          t,
                        ),
                      );
                    }
                  }
                } catch {}
                // Callers like NewEndMeetingModal pass no lock ref; an unguarded write threw here and skipped all the cleanup below
                releaseStopLock();
                let alreadyInMeetingVideo = JSON.parse(
                  sessionStorage.getItem("alreadyInMeetingVideo")
                    ? sessionStorage.getItem("alreadyInMeetingVideo")
                    : false,
                );
                console.log("This is Stop presentation hit");

                if (flag === 1) {
                  console.log("This is Stop presentation hit");

                  console.log("busyCall");
                  dispatch(maximizeVideoPanelFlag(false));
                  dispatch(normalizeVideoPanelFlag(true));
                  dispatch(minimizeVideoPanelFlag(false));
                } else if (flag === 3) {
                  console.log("This is Stop presentation hit");

                  await setLeavePresenterViewToJoinOneToOne(false);
                  if (alreadyInMeetingVideo) {
                    console.log("busyCall");
                    await setLeaveMeetingVideoForOneToOneOrGroup(true);
                  } else {
                    console.log("busyCall");
                    setJoiningOneToOneAfterLeavingPresenterView(true);
                  }
                }
                if (!alreadyInMeetingVideo) {
                  console.log("This is Stop presentation hit");

                  console.log("busyCall");
                  localStorage.removeItem("participantUID");
                  localStorage.removeItem("isGuid");
                  localStorage.removeItem("videoIframe");
                  localStorage.removeItem("acceptedRoomID");
                  // localStorage.removeItem("newRoomId");
                  localStorage.removeItem("acceptedRoomID");
                  localStorage.removeItem("presenterViewvideoURL");
                  localStorage.removeItem("isWebCamEnabled");
                  dispatch(setAudioControlHost(false));
                  console.log("videoHideUnHideForHost");
                  dispatch(setVideoControlHost(false));
                  await dispatch(
                    presenterViewGlobalState(0, false, false, false),
                  );
                  dispatch(maximizeVideoPanelFlag(false));
                  dispatch(normalizeVideoPanelFlag(false));
                  dispatch(minimizeVideoPanelFlag(false));
                } else if (alreadyInMeetingVideo) {
                  console.log("This is Stop presentation hit");

                  console.log("busyCall");
                  localStorage.removeItem("presenterViewvideoURL");
                  localStorage.setItem("isMeetingVideo", true);
                  // dispatch(setVideoControlHost(true));
                  dispatch(setAudioControlHost(false));
                  dispatch(leaveCallModal(false));
                  dispatch(
                    presenterFlagForAlreadyInParticipantMeetingVideo(false),
                  );
                  await dispatch(
                    presenterViewGlobalState(0, false, false, false),
                  );
                  let isMeetingVideoHostCheck = localStorage.getItem(
                    "isMeetingVideoHostCheck",
                  )
                    ? JSON.parse(
                        localStorage.getItem("isMeetingVideoHostCheck"),
                      )
                    : false;
                  console.log("Check Presenter", isMeetingVideoHostCheck);
                  let isGuid = localStorage.getItem("isGuid");
                  let participantUID = localStorage.getItem("participantUID");
                  const isNonPresenterScreenShare = JSON.parse(
                    sessionStorage.getItem("isNonPresenterScreenShare") ||
                      "false",
                  );

                  // this what I get the leavePresenterOrJoinOtherCalls from videoReature_reducer
                  let leavePresenterOrJoinOtherCallData =
                    store.getState().videoFeatureReducer
                      .leavePresenterOrJoinOtherCalls;

                  console.log(
                    leavePresenterOrJoinOtherCallData,
                    "leavePresenterOrJoinOtherCallData",
                  );

                  if (!leavePresenterOrJoinOtherCallData) {
                    // Back in meeting video: lower the presenter's hand only if one is up (raised during the presentation)
                    if (localStorage.getItem("handStatus") === "true") {
                      dispatch(
                        raiseUnRaisedHandMainApi(navigate, t, {
                          RoomID: String(data.RoomID),
                          UID: String(
                            isMeetingVideoHostCheck ? isGuid : participantUID,
                          ),
                          IsHandRaised: false,
                        }),
                      );
                    }
                    if (!isNonPresenterScreenShare) {
                      // Back to the mic/camera the presenter had before presenting (old default: mic on, camera off if nothing was saved)
                      const preMedia = takePreMediaState();
                      const restoreMuted = preMedia ? preMedia.muted : false;
                      const restoreHidden = preMedia ? preMedia.hidden : true;
                      dispatch(setAudioControlHost(restoreMuted));
                      dispatch(setVideoControlHost(restoreHidden));
                      let dataAudio = {
                        RoomID: String(data.RoomID),
                        IsMuted: restoreMuted, // Ensuring it's a boolean
                        UID: String(
                          isMeetingVideoHostCheck ? isGuid : participantUID,
                        ),
                        MeetingID: data.MeetingID,
                      };
                      // Dispatch the API request with the data
                      dispatch(
                        muteUnMuteSelfMainApi(navigate, t, dataAudio, 1),
                      );
                      let dataVideo = {
                        RoomID: String(data.RoomID),
                        HideVideo: restoreHidden, // Ensuring it's a boolean
                        UID: String(
                          isMeetingVideoHostCheck ? isGuid : participantUID,
                        ),
                        MeetingID: Number(data.MeetingID),
                      };
                      // Dispatch the API request with the data
                      dispatch(
                        hideUnhideSelfMainApi(navigate, t, dataVideo, 1),
                      );
                      console.log("videoHideUnHideForHost");
                    } else {
                      console.log(
                        "Non-presenter screen share - skipping mic/video API calls",
                      );
                      //  Clean up the flag
                      sessionStorage.removeItem("nonPresenter");
                      sessionStorage.removeItem("isNonPresenterScreenShare");
                    }
                  }
                  dispatch(maximizeVideoPanelFlag(true));
                  dispatch(normalizeVideoPanelFlag(false));
                  dispatch(minimizeVideoPanelFlag(false));
                  // sessionStorage.removeItem("alreadyInMeetingVideo");
                }
                await dispatch(
                  stopPresenterSuccess(
                    response.data.responseResult,
                    t("Successful"),
                  ),
                );
              } else if (
                response.data.responseResult.responseMessage
                  .toLowerCase()
                  .includes(
                    "Meeting_MeetingServiceManager_StopPresenterView_02".toLowerCase(),
                  )
              ) {
                releaseStopLock();
                await dispatch(stopPresenterFail(t("UnSuccessful")));
              } else if (
                response.data.responseResult.responseMessage
                  .toLowerCase()
                  .includes(
                    "Meeting_MeetingServiceManager_StopPresenterView_03".toLowerCase(),
                  )
              ) {
                releaseStopLock();
                await dispatch(
                  stopPresenterFail(t("Error-while-stop-presentation")),
                );
              } else if (
                response.data.responseResult.responseMessage
                  .toLowerCase()
                  .includes(
                    "Meeting_MeetingServiceManager_StopPresenterView_04".toLowerCase(),
                  )
              ) {
                releaseStopLock();
                await dispatch(stopPresenterFail(t("Something-went-wrong")));
              } else {
                releaseStopLock();
                await dispatch(stopPresenterFail(t("Something-went-wrong")));
              }
            } else {
              releaseStopLock();
              await dispatch(stopPresenterFail(t("Something-went-wrong")));
            }
          } catch (error) {
            releaseStopLock();
            console.error(
              "Error processing stopPresenterViewMainApi response:",
              error,
            );
          }
        } else {
          releaseStopLock();
          await dispatch(stopPresenterFail(t("Something-went-wrong")));
        }
      })
      .catch((response) => {
        logVideoError(
          "stopPresenterViewMainApi",
          "request or response handling failed",
          response,
        );
        releaseStopLock();
        dispatch(stopPresenterFail(t("Something-went-wrong")));
      })
      // Lets a caller wait until the response is fully handled (the thunk itself returns right away)
      .finally(() => {
        if (!retryHandedOff) onDone?.();
      });
  };
};

const stopPresenterViewMainApiTest = (
  navigate,
  t,
  data,
  flag,
  setLeaveMeetingVideoForOneToOneOrGroup,
  setJoiningOneToOneAfterLeavingPresenterView,
  setLeavePresenterViewToJoinOneToOne,
) => {
  return async (dispatch) => {
    return new Promise(async (resolve, reject) => {
      try {
        const token = JSON.parse(localStorage.getItem("token"));
        const videoCallURL = Number(localStorage.getItem("videoCallURL"));
        const newdata = {
          MeetingID: data.MeetingID,
          RoomID: data.RoomID,
          VideoCallUrl: videoCallURL,
        };

        dispatch(stopPresenterInit());

        const form = new FormData();
        form.append("RequestMethod", stopPresenterView.RequestMethod);
        form.append("RequestData", JSON.stringify(newdata));

        const response = await axiosInstance.post(meetingApi, form);

        const res = response.data;

        if (res.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));

          await dispatch(
            stopPresenterViewMainApi(
              navigate,
              t,
              data,
              flag,
              setLeaveMeetingVideoForOneToOneOrGroup,
              setJoiningOneToOneAfterLeavingPresenterView,
              setLeavePresenterViewToJoinOneToOne,
            ),
          );
          return resolve(); // resolve after retry
        }

        if (res.responseCode === 200 && res.responseResult.isExecuted) {
          const msg = res.responseResult.responseMessage.toLowerCase();
          console.log("This is Stop presentation hit");

          if (
            msg.includes("meeting_meetingservicemanager_stoppresenterview_01")
          ) {
            console.log("This is Stop presentation hit");
            let alreadyInMeetingVideo = JSON.parse(
              sessionStorage.getItem("alreadyInMeetingVideo") || false,
            );

            if (flag === 1) {
              console.log("This is Stop presentation hit");
              dispatch(maximizeVideoPanelFlag(false));
              dispatch(normalizeVideoPanelFlag(true));
              dispatch(minimizeVideoPanelFlag(false));
            } else if (flag === 3) {
              console.log("This is Stop presentation hit");
              await setLeavePresenterViewToJoinOneToOne(false);
              if (alreadyInMeetingVideo) {
                await setLeaveMeetingVideoForOneToOneOrGroup(true);
              } else {
                setJoiningOneToOneAfterLeavingPresenterView(true);
              }
            }

            if (!alreadyInMeetingVideo) {
              console.log("This is Stop presentation hit");
              localStorage.removeItem("participantUID");
              localStorage.removeItem("isGuid");
              localStorage.removeItem("videoIframe");
              localStorage.removeItem("acceptedRoomID");
              localStorage.removeItem("presenterViewvideoURL");

              dispatch(setAudioControlHost(false));

              dispatch(setVideoControlHost(false));
              await dispatch(presenterViewGlobalState(0, false, false, false));
              dispatch(maximizeVideoPanelFlag(false));
              dispatch(normalizeVideoPanelFlag(false));
              dispatch(minimizeVideoPanelFlag(false));
            } else {
              console.log("This is Stop presentation hit");
              localStorage.removeItem("presenterViewvideoURL");
              localStorage.setItem("isMeetingVideo", true);
              dispatch(leaveCallModal(false));
              dispatch(presenterFlagForAlreadyInParticipantMeetingVideo(false));
              await dispatch(presenterViewGlobalState(0, false, false, false));

              const isMeetingVideoHostCheck = JSON.parse(
                localStorage.getItem("isMeetingVideoHostCheck") || false,
              );
              const isGuid = localStorage.getItem("isGuid");
              const participantUID = localStorage.getItem("participantUID");

              // Back to the mic/camera the presenter had before presenting (old default: mic on, camera off if nothing was saved)
              const preMedia = takePreMediaState();
              const restoreMuted = preMedia ? preMedia.muted : false;
              const restoreHidden = preMedia ? preMedia.hidden : true;

              const dataAudio = {
                RoomID: String(data.RoomID),
                IsMuted: restoreMuted,
                UID: String(isMeetingVideoHostCheck ? isGuid : participantUID),
                MeetingID: data.MeetingID,
              };

              const dataVideo = {
                RoomID: String(data.RoomID),
                HideVideo: restoreHidden,
                UID: String(isMeetingVideoHostCheck ? isGuid : participantUID),
                MeetingID: Number(data.MeetingID),
              };

              dispatch(muteUnMuteSelfMainApi(navigate, t, dataAudio, 1));
              dispatch(hideUnhideSelfMainApi(navigate, t, dataVideo, 1));

              dispatch(setVideoControlHost(restoreHidden));
              dispatch(setAudioControlHost(restoreMuted));
              dispatch(maximizeVideoPanelFlag(true));
              dispatch(normalizeVideoPanelFlag(false));
              dispatch(minimizeVideoPanelFlag(false));
              sessionStorage.removeItem("alreadyInMeetingVideo");
            }

            await dispatch(stopPresenterSuccess(res.responseResult, ""));
            return resolve(); // 🎯 Everything done, resolve the promise
          } else if (msg.includes("stoppresenterview_02")) {
            await dispatch(stopPresenterFail(t("UnSuccessful")));
          } else if (msg.includes("stoppresenterview_03")) {
            await dispatch(
              stopPresenterFail(t("Error-while-stop-presentation")),
            );
          } else if (msg.includes("stoppresenterview_04")) {
            await dispatch(stopPresenterFail(t("Something-went-wrong")));
          }

          return resolve(); // Resolve even if some fail case occurred
        }

        await dispatch(stopPresenterFail(t("Something-went-wrong")));
        return resolve();
      } catch (error) {
        dispatch(stopPresenterFail(t("Something-went-wrong")));
        return reject(error);
      }
    });
  };
};

//FOR JOIN PRESENTER
const joinPresenterInit = () => {
  return {
    type: actions.JOIN_PRESENTER_VIEW_INIT,
  };
};

const joinPresenterSuccess = (response, message) => {
  return {
    type: actions.JOIN_PRESENTER_VIEW_SUCCESS,
    response: response,
    message: message,
  };
};

const joinPresenterFail = (message) => {
  return {
    type: actions.JOIN_PRESENTER_VIEW_FAIL,
    message: message,
  };
};

const joinPresenterViewMainApi = (navigate, t, data) => {
  return (dispatch) => {
    dispatch(joinPresenterInit());

    let form = new FormData();
    form.append("RequestMethod", joinPresenterView.RequestMethod);
    form.append("RequestData", JSON.stringify(data));

    axiosInstance
      .post(meetingApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(joinPresenterViewMainApi(navigate, t, data));
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_JoinPresenterView_01".toLowerCase(),
                )
            ) {
              let currentMeetingID = Number(
                localStorage.getItem("currentMeetingID"),
              );

              let isMeetingVideo = JSON.parse(
                localStorage.getItem("isMeetingVideo"),
              );

              let isMeetingVideoHostCheck = JSON.parse(
                localStorage.getItem("isMeetingVideoHostCheck"),
              );

              let currentUserID = Number(localStorage.getItem("userID"));

              let isOriginalPresenterRejoining =
                Number(response.data.responseResult.presenterID) ===
                currentUserID;

              localStorage.setItem(
                "isRejoiningOwnPresentation",
                JSON.stringify(isOriginalPresenterRejoining),
              );

              // A joiner who missed the start MQTT (late join, refresh) learns the presenter here
              if (response.data.responseResult.presenterID) {
                dispatch(
                  setPresentationPresenter({
                    guid: response.data.responseResult.presenterGuid,
                    userID: response.data.responseResult.presenterID,
                  }),
                );
              }

              if (isMeetingVideo) {
                sessionStorage.setItem("alreadyInMeetingVideo", true);
              } else {
                const meetingHost = {
                  isHost: isMeetingVideoHostCheck,
                  isHostId: 0,
                  isDashboardVideo: true,
                };

                dispatch(makeHostNow(meetingHost));

                localStorage.setItem(
                  "meetinHostInfo",
                  JSON.stringify(meetingHost),
                );

                if (isOriginalPresenterRejoining) {
                  localStorage.setItem(
                    "isGuid",
                    response.data.responseResult.guid,
                  );
                } else {
                  localStorage.setItem(
                    "participantUID",
                    response.data.responseResult.guid,
                  );
                }

                localStorage.setItem(
                  "acceptedRoomID",
                  response.data.responseResult.roomID,
                );

                localStorage.setItem(
                  "presenterViewvideoURL",
                  response.data.responseResult.videoURL,
                );
              }

              localStorage.removeItem("activeCall");

              await dispatch(
                presenterViewGlobalState(
                  currentMeetingID,
                  true,
                  isOriginalPresenterRejoining,
                  !isOriginalPresenterRejoining,
                ),
              );

              dispatch(presenterStartedMainFlag(isOriginalPresenterRejoining));

              dispatch(maximizeVideoPanelFlag(true));
              dispatch(normalizeVideoPanelFlag(false));
              dispatch(minimizeVideoPanelFlag(false));

              await dispatch(
                joinPresenterSuccess(response.data.responseResult, ""),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_JoinPresenterView_02".toLowerCase(),
                )
            ) {
              await dispatch(
                joinPresenterFail(t("could-not-join-schedule-call")),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_JoinPresenterView_03".toLowerCase(),
                )
            ) {
              await dispatch(
                joinPresenterFail(t("invalid-video-call-url-provided")),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_JoinPresenterView_04".toLowerCase(),
                )
            ) {
              await dispatch(
                joinPresenterFail(t("Could-not-join-presentation")),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_JoinPresenterView_05".toLowerCase(),
                )
            ) {
              await dispatch(joinPresenterFail(t("Something-went-wrong")));
            }
          } else {
            await dispatch(joinPresenterFail(t("Something-went-wrong")));
          }
        } else {
          await dispatch(joinPresenterFail(t("Something-went-wrong")));
        }
      })
      .catch(() => {
        logVideoError(
          "joinPresenterViewMainApi",
          "request or response handling failed",
          undefined,
        );
        dispatch(joinPresenterFail(t("Something-went-wrong")));
      });
  };
};

//FOR LEAVE PRESENTER
const leavePresenterInit = () => {
  return {
    type: actions.LEAVE_PRESENTER_VIEW_INIT,
  };
};

const leavePresenterSuccess = (response, message) => {
  return {
    type: actions.LEAVE_PRESENTER_VIEW_SUCCESS,
    response: response,
    message: message,
  };
};

const leavePresenterFail = (message) => {
  return {
    type: actions.LEAVE_PRESENTER_VIEW_FAIL,
    message: message,
  };
};

const leavePresenterViewMainApi = (
  navigate,
  t,
  data,
  flag,
  setLeaveMeetingVideoForOneToOneOrGroup,
  setJoiningOneToOneAfterLeavingPresenterView,
  setLeavePresenterViewToJoinOneToOne,
  onDone,
) => {
  return (dispatch) => {
    // True once a 417 retry took over onDone, so it fires once, after the retry finishes
    let retryHandedOff = false;
    dispatch(leavePresenterInit());
    let form = new FormData();
    form.append("RequestMethod", leavePresenterView.RequestMethod);
    form.append("RequestData", JSON.stringify(data));

    axiosInstance
      .post(meetingApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          retryHandedOff = true;
          await dispatch(RefreshToken(navigate, t));
          dispatch(
            leavePresenterViewMainApi(
              navigate,
              t,
              data,
              flag,
              setLeaveMeetingVideoForOneToOneOrGroup,
              setJoiningOneToOneAfterLeavingPresenterView,
              setLeavePresenterViewToJoinOneToOne,
              onDone,
            ),
          );
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_LeavePresenterView_01".toLowerCase(),
                )
            ) {
              let alreadyInMeetingVideo = JSON.parse(
                sessionStorage.getItem("alreadyInMeetingVideo"),
              );
              dispatch(setRaisedUnRaisedParticiant(false));

              await dispatch(presenterStartedMainFlag(false));

              let currentMeetingID = localStorage.getItem("currentMeetingID");

              if (flag === 1) {
                dispatch(
                  presenterViewGlobalState(
                    currentMeetingID,
                    true,
                    false,
                    false,
                  ),
                );
                if (!alreadyInMeetingVideo) {
                  localStorage.removeItem("participantUID");
                  localStorage.removeItem("isGuid");
                  localStorage.removeItem("videoIframe");
                  localStorage.removeItem("acceptedRoomID");
                  localStorage.removeItem("newRoomId");
                  localStorage.removeItem("presenterViewvideoURL");
                }
                dispatch(maximizeVideoPanelFlag(false));
                dispatch(normalizeVideoPanelFlag(false));
                dispatch(minimizeVideoPanelFlag(false));
                dispatch(setAudioControlHost(false));

                dispatch(setVideoControlHost(false));
              } else if (flag === 2) {
                dispatch(participantVideoButtonState(false));

                dispatch(
                  presenterViewGlobalState(
                    currentMeetingID,
                    true,
                    false,
                    false,
                  ),
                );
                if (alreadyInMeetingVideo) {
                  // dispatch(participantVideoButtonState(true));
                  // dispatch(presenterViewGlobalState(0, false, false, false));
                  //
                  // sessionStorage.removeItem("alreadyInMeetingVideo");
                  //  await dispatch(presenterStartedMainFlag(true));
                  // dispatch(maximizeVideoPanelFlag(true));
                  // dispatch(normalizeVideoPanelFlag(false));
                  // dispatch(minimizeVideoPanelFlag(false));
                  // localStorage.setItem("isMeetingVideo", true);

                  // Ye jb participant video Meeting ma ho aur presenter view ma join hojae tou jab wo presenter View ma ajaye toh leavePresenter
                  // krna par wo meetingVideo ma b Join nahi hoga

                  localStorage.removeItem("participantUID");
                  localStorage.removeItem("participantRoomId");
                  localStorage.removeItem("isGuid");
                  localStorage.removeItem("videoIframe");
                  localStorage.removeItem("acceptedRoomID");
                  localStorage.removeItem("newRoomId");
                  localStorage.removeItem("isMeetingVideo");
                  localStorage.removeItem("alreadyInMeetingVideo");
                  localStorage.removeItem("presenterViewvideoURL");
                  dispatch(maximizeVideoPanelFlag(false));
                  dispatch(normalizeVideoPanelFlag(false));
                  dispatch(minimizeVideoPanelFlag(false));
                  dispatch(setAudioControlHost(false));

                  dispatch(setVideoControlHost(false));
                } else {
                  localStorage.removeItem("participantUID");
                  localStorage.removeItem("isGuid");
                  localStorage.removeItem("videoIframe");
                  localStorage.removeItem("acceptedRoomID");
                  localStorage.removeItem("newRoomId");
                  localStorage.removeItem("presenterViewvideoURL");
                  dispatch(maximizeVideoPanelFlag(false));
                  dispatch(normalizeVideoPanelFlag(false));
                  dispatch(minimizeVideoPanelFlag(false));
                  dispatch(setAudioControlHost(false));

                  dispatch(setVideoControlHost(false));
                }
              } else if (flag === 3) {
                if (!alreadyInMeetingVideo) {
                  // localStorage.removeItem("participantUID");
                  localStorage.removeItem("isGuid");
                  localStorage.removeItem("videoIframe");
                  localStorage.removeItem("acceptedRoomID");
                  localStorage.removeItem("newRoomId");
                  localStorage.removeItem("presenterViewvideoURL");
                } else if (alreadyInMeetingVideo) {
                  let newName = localStorage.getItem("name");
                  let participantRoomId =
                    localStorage.getItem("participantRoomId");
                  let participantUID = localStorage.getItem("participantUID");
                  let isGuid = localStorage.getItem("isGuid");
                  let currentMeetingID = Number(
                    localStorage.getItem("currentMeetingID"),
                  );
                  const meetHostFlag = JSON.parse(
                    localStorage.getItem("meetinHostInfo"),
                  );
                  let isMeetingVideoHostCheck = JSON.parse(
                    localStorage.getItem("isMeetingVideoHostCheck"),
                  );
                  let UID = isMeetingVideoHostCheck ? isGuid : participantUID;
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
                await dispatch(
                  leavePresenterSuccess(response.data.responseResult, ""),
                );
                await setLeavePresenterViewToJoinOneToOne(false);
                dispatch(maximizeVideoPanelFlag(false));
                dispatch(normalizeVideoPanelFlag(false));
                dispatch(minimizeVideoPanelFlag(false));
                dispatch(setAudioControlHost(false));

                dispatch(setVideoControlHost(false));
                dispatch(presenterViewGlobalState(0, true, false, false));
                sessionStorage.removeItem("alreadyInMeetingVideo");
                // if (alreadyInMeetingVideo) {
                //
                //   await setLeaveMeetingVideoForOneToOneOrGroup(true);
                // } else {

                await setJoiningOneToOneAfterLeavingPresenterView(true);
                // }
              } else if (flag === 4) {
                dispatch(participantVideoButtonState(false));

                dispatch(presenterViewGlobalState(0, false, false, false));
                if (alreadyInMeetingVideo) {
                  sessionStorage.removeItem("alreadyInMeetingVideo");
                  dispatch(maximizeVideoPanelFlag(true));
                  dispatch(normalizeVideoPanelFlag(false));
                  dispatch(minimizeVideoPanelFlag(false));
                } else {
                  localStorage.removeItem("participantUID");
                  localStorage.removeItem("isGuid");
                  localStorage.removeItem("videoIframe");
                  localStorage.removeItem("acceptedRoomID");
                  localStorage.removeItem("newRoomId");
                  localStorage.removeItem("presenterViewvideoURL");
                  dispatch(maximizeVideoPanelFlag(false));
                  dispatch(normalizeVideoPanelFlag(false));
                  dispatch(minimizeVideoPanelFlag(false));
                }
              }
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_LeavePresenterView_02".toLowerCase(),
                )
            ) {
              await dispatch(leavePresenterFail(t("UnSuccessful")));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_LeavePresenterView_03".toLowerCase(),
                )
            ) {
              await dispatch(leavePresenterFail(t("Something-went-wrong")));
            }
          } else {
            await dispatch(leavePresenterFail(t("Something-went-wrong")));
          }
        } else {
          await dispatch(leavePresenterFail(t("Something-went-wrong")));
        }
      })
      .catch((response) => {
        logVideoError(
          "leavePresenterViewMainApi",
          "request or response handling failed",
          response,
        );
        dispatch(leavePresenterFail(t("Something-went-wrong")));
      })
      // Lets a caller wait until the response is fully handled (the thunk itself returns right away)
      .finally(() => {
        if (!retryHandedOff) onDone?.();
      });
  };
};
let presentationWaitingLeaveInFlight = false;

// LeavePresentationWaitingRoom: only does something while this tab is in the presentation waiting room
const leavePresentationWaitingRoomMainApi = (navigate, t) => {
  return async (dispatch) => {
    const request = buildWaitingRoomLeaveRequest(
      getWaitingRoomState("presentation"),
    );
    if (!request || presentationWaitingLeaveInFlight) return;
    presentationWaitingLeaveInFlight = true;
    const send = () => {
      const form = new FormData();
      form.append("RequestMethod", request.requestMethod);
      form.append("RequestData", JSON.stringify(request.data));
      return axiosInstance.post(meetingApi, form);
    };
    try {
      let response = await send();
      if (response.data.responseCode === 417) {
        await dispatch(RefreshToken(navigate, t));
        response = await send();
      }
      const message = String(
        response?.data?.responseResult?.responseMessage || "",
      ).toLowerCase();
      // _01 success and _04 already removed both mean the user is out of the waiting room
      if (
        response?.data?.responseCode === 200 &&
        (message.includes("leavepresentationwaitingroom_01") ||
          message.includes("leavepresentationwaitingroom_04"))
      ) {
        clearWaitingRoomState();
        dispatch(presentationJoinFlowFlag(false));
        dispatch(maxParticipantVideoCallPanel(false));
      }
    } catch (error) {
      logVideoError(
        "leavePresentationWaitingRoomMainApi",
        "request or response handling failed",
        error,
      );
    } finally {
      presentationWaitingLeaveInFlight = false;
    }
  };
};

const leavePresenterViewMainApiTest = (
  navigate,
  t,
  data,
  flag,
  setLeaveMeetingVideoForOneToOneOrGroup,
  setJoiningOneToOneAfterLeavingPresenterView,
  setLeavePresenterViewToJoinOneToOne,
) => {
  return async (dispatch) => {
    return new Promise(async (resolve, reject) => {
      dispatch(leavePresenterInit());
      let form = new FormData();
      form.append("RequestMethod", leavePresenterView.RequestMethod);
      form.append("RequestData", JSON.stringify(data));

      try {
        const response = await axiosInstance.post(meetingApi, form);

        const resData = response.data;

        if (resData.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          await dispatch(
            leavePresenterViewMainApi(
              navigate,
              t,
              data,
              flag,
              setLeaveMeetingVideoForOneToOneOrGroup,
              setJoiningOneToOneAfterLeavingPresenterView,
              setLeavePresenterViewToJoinOneToOne,
            ),
          );
          return resolve(); // Resolve after retry
        }

        if (resData.responseCode === 200 && resData.responseResult.isExecuted) {
          const msg = resData.responseResult.responseMessage.toLowerCase();

          let alreadyInMeetingVideo = JSON.parse(
            sessionStorage.getItem("alreadyInMeetingVideo"),
          );
          await dispatch(setRaisedUnRaisedParticiant(false));
          await dispatch(presenterStartedMainFlag(false));
          let currentMeetingID = localStorage.getItem("currentMeetingID");

          const cleanUpLocalStorage = () => {
            localStorage.removeItem("participantUID");
            localStorage.removeItem("isGuid");
            localStorage.removeItem("videoIframe");
            localStorage.removeItem("acceptedRoomID");
            localStorage.removeItem("newRoomId");
            localStorage.removeItem("presenterViewvideoURL");
          };

          if (msg.includes("leavepresenterview_01")) {
            if (flag === 1) {
              dispatch(
                presenterViewGlobalState(currentMeetingID, true, false, false),
              );
              if (!alreadyInMeetingVideo) cleanUpLocalStorage();
              dispatch(maximizeVideoPanelFlag(false));
              dispatch(normalizeVideoPanelFlag(false));
              dispatch(minimizeVideoPanelFlag(false));
              dispatch(setAudioControlHost(false));

              dispatch(setVideoControlHost(false));
            } else if (flag === 2) {
              dispatch(participantVideoButtonState(false));
              dispatch(
                presenterViewGlobalState(currentMeetingID, true, false, false),
              );
              if (alreadyInMeetingVideo) {
                dispatch(participantVideoButtonState(true));
                dispatch(presenterViewGlobalState(0, false, false, false));
                sessionStorage.removeItem("alreadyInMeetingVideo");
                dispatch(maximizeVideoPanelFlag(true));
                dispatch(normalizeVideoPanelFlag(false));
                dispatch(minimizeVideoPanelFlag(false));
                localStorage.setItem("isMeetingVideo", true);
              } else {
                cleanUpLocalStorage();
                dispatch(maximizeVideoPanelFlag(false));
                dispatch(normalizeVideoPanelFlag(false));
                dispatch(minimizeVideoPanelFlag(false));
                dispatch(setAudioControlHost(false));

                dispatch(setVideoControlHost(false));
              }
            } else if (flag === 3) {
              if (!alreadyInMeetingVideo) cleanUpLocalStorage();
              await dispatch(leavePresenterSuccess(resData.responseResult, ""));
              await setLeavePresenterViewToJoinOneToOne(false);
              dispatch(maximizeVideoPanelFlag(false));
              dispatch(normalizeVideoPanelFlag(false));
              dispatch(minimizeVideoPanelFlag(false));
              dispatch(setAudioControlHost(false));

              dispatch(setVideoControlHost(false));
              dispatch(presenterViewGlobalState(0, true, false, false));
              sessionStorage.removeItem("alreadyInMeetingVideo");
              await setJoiningOneToOneAfterLeavingPresenterView(true);
            } else if (flag === 4) {
              dispatch(participantVideoButtonState(false));
              dispatch(presenterViewGlobalState(0, false, false, false));
              if (alreadyInMeetingVideo) {
                sessionStorage.removeItem("alreadyInMeetingVideo");
                dispatch(maximizeVideoPanelFlag(true));
                dispatch(normalizeVideoPanelFlag(false));
                dispatch(minimizeVideoPanelFlag(false));
              } else {
                cleanUpLocalStorage();
                dispatch(maximizeVideoPanelFlag(false));
                dispatch(normalizeVideoPanelFlag(false));
                dispatch(minimizeVideoPanelFlag(false));
              }
            }

            return resolve(); // All state handled successfully
          } else if (msg.includes("leavepresenterview_02")) {
            await dispatch(leavePresenterFail(t("UnSuccessful")));
            return reject();
          } else if (msg.includes("leavepresenterview_03")) {
            await dispatch(leavePresenterFail(t("Something-went-wrong")));
            return reject();
          } else {
            await dispatch(leavePresenterFail(t("Something-went-wrong")));
            return reject();
          }
        } else {
          await dispatch(leavePresenterFail(t("Something-went-wrong")));
          return reject();
        }
      } catch (error) {
        dispatch(leavePresenterFail(t("Something-went-wrong")));
        return reject(error);
      }
    });
  };
};

// Stop Meeting Video By presenter View when Some one Already Join the meeting Video
const stopMeetingVideoByPresenter = (response) => {
  return {
    type: actions.STOP_MEETING_VIDEO_BY_PRESENTER_VIEW,
    response: response,
  };
};

// For Presenter Join Started Main State
const presenterStartedMainFlag = (response) => {
  return {
    type: actions.PRESENTER_STARTED_MAIN_FLAG,
    response: response,
  };
};

//Global State for start presenter view flag for already In participant Meeting Video
const presenterFlagForAlreadyInParticipantMeetingVideo = (response) => {
  return {
    type: actions.START_PRESENTER_VIEW_FLAG_FOR_ALREADYIN_PARTICIPANT_MEETINGVIDEO,
    response: response,
  };
};

// global state for Presenter Participants who joined Presenter Video
const presenterNewParticipantJoin = (response) => {
  return {
    type: actions.PRESENTER_JOIN_PARTICIPANT_VIDEO,
    response: response,
  };
};

const presenterLeaveParticipant = (response) => {
  return {
    type: actions.PRESENTER_LEAVE_PARTICIPANT_VIDEO,
    response: response, // Pass UID to reducer
  };
};

const clearPresenterParticipants = () => {
  return {
    type: actions.CLEAR_PRESENTER_PARTICIPANTS,
  };
};

// Close max Participant Video Stream
const closeWaitingParticipantVideoStream = (response) => {
  return {
    type: actions.CLOSE_IS_WAITING_MAXPARTICIPANT_VIDEO_STREAM,
    response: response,
  };
};

// state for leave Presenter View and Join one to one and other group calls
const leavePresenterJoinOneToOneOrOtherCall = (response) => {
  return {
    type: actions.LEAVE_PRESENTER_JOIN_ONE_TO_OR_GROUP_CALL,
    response: response,
  };
};

// state for ACCEPT HOST TRANSFER ACCESS
const acceptHostTransferAccessGlobalFunc = (response) => {
  return {
    type: actions.ACCEPT_HOST_TRANSFER_ACCESS,
    response: response,
  };
};

// unanswered one To one call to close participant modal
const unansweredOneToOneCall = (response) => {
  return {
    type: actions.UNANSWERED_ONE_TO_ONE_CALL_FLAG,
    response: response,
  };
};

// Get Participants of Video Group Call
const getGroupCallParticipantsInit = () => {
  return {
    type: actions.GET_PARTICIPANTS_OF_GROUP_CALL_INIT,
  };
};

const getGroupCallParticipantsSuccess = (response, message) => {
  return {
    type: actions.GET_PARTICIPANTS_OF_GROUP_CALL_SUCCESS,
    response: response,
    message: message,
  };
};

const getGroupCallParticipantsFail = (message) => {
  return {
    type: actions.GET_PARTICIPANTS_OF_GROUP_CALL_FAIL,
    message: message,
  };
};

const getGroupCallParticipantsMainApi = (navigate, t, data) => {
  return (dispatch) => {
    dispatch(getGroupCallParticipantsInit());
    let form = new FormData();
    form.append("RequestMethod", participantOfGroupCall.RequestMethod);
    form.append("RequestData", JSON.stringify(data));
    axiosInstance
      .post(videoApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(getGroupCallParticipantsMainApi(navigate, t, data));
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Video_VideoServiceManager_GetGroupCallParticipants_01".toLowerCase(),
                )
            ) {
              await dispatch(
                getGroupCallParticipantsSuccess(
                  response.data.responseResult,
                  t("Record-found"),
                ),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Video_VideoServiceManager_GetGroupCallParticipants_02".toLowerCase(),
                )
            ) {
              await dispatch(getGroupCallParticipantsFail(t("UnSuccessful")));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Video_VideoServiceManager_GetGroupCallParticipants_03".toLowerCase(),
                )
            ) {
              await dispatch(
                getGroupCallParticipantsFail(t("Something-went-wrong")),
              );
            }
          } else {
            await dispatch(
              getGroupCallParticipantsFail(t("Something-went-wrong")),
            );
          }
        } else {
          await dispatch(
            getGroupCallParticipantsFail(t("Something-went-wrong")),
          );
        }
      })
      .catch((response) => {
        logVideoError(
          "getGroupCallParticipantsMainApi",
          "request or response handling failed",
          response,
        );
        dispatch(getGroupCallParticipantsFail(t("Something-went-wrong")));
      });
  };
};

// Get Video Call Status (used to check if a group call is still active
// before showing a "Rejoin" option, or "Call has ended by the host")
const getVideoCallStatusToRejoinGroupCallInit = () => {
  return {
    type: actions.GROUP_VIDEOCALL_STATUS_REJOIN_CALL_INIT,
  };
};

const getVideoCallStatusToRejoinGroupCallSuccess = (response, message) => {
  return {
    type: actions.GROUP_VIDEOCALL_STATUS_REJOIN_CALL_SUCCESS,
    response: response,
    message: message,
  };
};

const getVideoCallStatusToRejoinGroupCallFail = (message) => {
  return {
    type: actions.GROUP_VIDEOCALL_STATUS_REJOIN_CALL_FAIL,
    message: message,
  };
};

const getVideoCallStatusToRejoinGroupCallMainApi = (navigate, t, data) => {
  return async (dispatch) => {
    dispatch(getVideoCallStatusToRejoinGroupCallInit());
    let form = new FormData();
    form.append(
      "RequestMethod",
      getVideoCallStatusToRejoinGroupCall.RequestMethod,
    );
    form.append("RequestData", JSON.stringify(data));
    await axiosInstance
      .post(videoApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(
            getVideoCallStatusToRejoinGroupCallMainApi(navigate, t, data),
          );
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Video_VideoServiceManager_GetVideoCallStatus_01".toLowerCase(),
                )
            ) {
              await dispatch(
                getVideoCallStatusToRejoinGroupCallSuccess(
                  response.data.responseResult,
                  t("Record-found"),
                ),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Video_VideoServiceManager_GetVideoCallStatus_02".toLowerCase(),
                )
            ) {
              await dispatch(
                getVideoCallStatusToRejoinGroupCallFail(t("UnSuccessful")),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Video_VideoServiceManager_GetVideoCallStatus_03".toLowerCase(),
                )
            ) {
              await dispatch(
                getVideoCallStatusToRejoinGroupCallFail(
                  t("Something-went-wrong"),
                ),
              );
            }
          } else {
            await dispatch(
              getVideoCallStatusToRejoinGroupCallFail(
                t("Something-went-wrong"),
              ),
            );
          }
        } else {
          await dispatch(
            getVideoCallStatusToRejoinGroupCallFail(t("Something-went-wrong")),
          );
        }
      })
      .catch((response) => {
        logVideoError(
          "getVideoCallStatusToRejoinGroupCallMainApi",
          "request or response handling failed",
          response,
        );
        dispatch(
          getVideoCallStatusToRejoinGroupCallFail(t("Something-went-wrong")),
        );
      });
  };
};

// For Start and Stop Presenter View
// const startOrStopPresenterGlobal = (response) => {
//   return {
//     type: actions.START_OR_STOP_PRESENTER_STATE,
//     response: response,
//   };
// };

//updated participants List For PRESENTER
const updatedParticipantListForPresenter = (response) => {
  return {
    type: actions.UPDATED_PARTICIPANTS_LIST_FOR_PRESENTER,
    response: response,
  };
};

// Global state for stop screen share on presenter view start
const stopScreenShareOnPresenterStarting = (response) => {
  return {
    type: actions.STOP_SCREENSHARE_ONPRESENTER_VIEWSTART,
    response: response,
  };
};

// For Screen Share for triggered when some share screen Init
const isSharedScreenInit = () => {
  return {
    type: actions.IS_SCREEN_SHARED_TRIGGERED_INIT,
  };
};

const isSharedScreenSuccess = (response, message) => {
  return {
    type: actions.IS_SCREEN_SHARED_TRIGGERED_SUCCESS,
    response: response,
    message: message,
  };
};

const isSharedScreenFail = (message) => {
  return {
    type: actions.IS_SCREEN_SHARED_TRIGGERED_FAIL,
    message: message,
  };
};

// IsSharedScreen needs both RoomID and UID. Callers read them straight from
// localStorage, where they can occasionally be missing / "null" / "0" (e.g.
// acceptedRoomID is not set for a one-to-one call), which made the API answer
// "UnSuccessful". Keep a usable value as is; only replace a missing one from
// the current call's other stored ids.
const isUsableShareId = (screenShare) =>
  screenShare !== null &&
  screenShare !== undefined &&
  screenShare !== "" &&
  !["null", "undefined", "0"].includes(String(screenShare));

const resolveSharedScreenData = (data) => {
  const get = (key) => localStorage.getItem(key);
  const first = (...values) => values.find(isUsableShareId);
  const parse = (key) => {
    try {
      return JSON.parse(get(key));
    } catch {
      return null;
    }
  };
  const isMeetingVideo = parse("isMeetingVideo");
  const hostCheck = parse("isMeetingVideoHostCheck");

  let roomID = data?.RoomID;
  let uid = data?.UID;

  if (!isUsableShareId(roomID)) {
    roomID = isMeetingVideo
      ? hostCheck
        ? first(get("newRoomId"), get("participantRoomId"))
        : first(get("participantRoomId"), get("newRoomId"))
      : first(
          get("activeRoomID"),
          get("initiateCallRoomID"),
          get("acceptedRoomID"),
          get("groupCallRoomId"),
          get("NewRoomID"),
        );
  }

  if (!isUsableShareId(uid)) {
    if (isMeetingVideo) {
      uid = hostCheck
        ? first(get("isGuid"), get("participantUID"))
        : first(get("participantUID"), get("isGuid"));
    } else if (Number(get("CallType")) === 2) {
      uid = parse("isCaller")
        ? first(get("callerGuid"), get("receipentGuid"))
        : first(get("receipentGuid"), get("callerGuid"));
    } else {
      uid = first(get("userID"));
    }
  }

  if (!isUsableShareId(roomID) || !isUsableShareId(uid)) return null;
  return { ...data, RoomID: String(roomID), UID: String(uid) };
};

const isSharedScreenTriggeredApi = (navigate, t, originalData) => {
  return (dispatch) => {
    const data = resolveSharedScreenData(originalData);
    if (!data) {
      // Nothing valid to send; the server would only answer with an error toast.
      console.error(
        "src/store/actions/VideoFeature_actions.js: IsSharedScreen not sent — RoomID or UID missing",
        originalData,
      );
      return;
    }
    dispatch(isSharedScreenInit());
    let form = new FormData();
    form.append("RequestMethod", isSharedScreenCall.RequestMethod);
    form.append("RequestData", JSON.stringify(data));

    axiosInstance
      .post(meetingApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(isSharedScreenTriggeredApi(navigate, t, originalData));
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_IsSharedScreen_01".toLowerCase(),
                )
            ) {
              if (data.ShareScreen === true) {
                localStorage.setItem("isSharedSceenEnable", true);
                // Mark that THIS user is the active screen sharer. Used by the
                // tab-close handler to stop the share if the sharer leaves.
                localStorage.setItem("isScreenShareEnabled", true);
              } else {
                localStorage.removeItem("isSharedSceenEnable");
                localStorage.removeItem("isScreenShareEnabled");
              }
              await dispatch(
                isSharedScreenSuccess(response.data.responseResult, ""),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_IsSharedScreen_02".toLowerCase(),
                )
            ) {
              await dispatch(isSharedScreenFail(t("Invalid-request-data-2")));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_IsSharedScreen_03".toLowerCase(),
                )
            ) {
              await dispatch(isSharedScreenFail(t("Something-went-wrong")));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_IsSharedScreen_04".toLowerCase(),
                )
            ) {
              await dispatch(isSharedScreenFail(t("UnSuccessful")));
            }
          } else {
            await dispatch(isSharedScreenFail(t("Something-went-wrong")));
          }
        } else {
          await dispatch(isSharedScreenFail(t("Something-went-wrong")));
        }
      })
      .catch((response) => {
        logVideoError(
          "isSharedScreenTriggeredApi",
          "request or response handling failed",
          response,
        );
        dispatch(isSharedScreenFail(t("Something-went-wrong")));
      });
  };
};

// Global state for Screen Shared triggered
const screenShareTriggeredGlobally = (response) => {
  return {
    type: actions.GLOBAL_SCREEN_SHARE_TRIGGERED,
    response: response,
  };
};

// Notify Participants when Host is Transferred
const notifyParticipantsWhenHostIsTransferred = (response) => {
  return {
    type: actions.NOTIFY_PARTICIPANTS_WHEN_HOST_IS_TRANSFERRED,
    response: response,
  };
};

// AUTO_TRANSFER_HOST_TO_PARTICIPANT_NOTIFY: mark the new host in the stored
// participant lists straight from the MQTT payload (no API round trip).
const setMeetingVideoHostByGuid = (guid) => {
  return {
    type: actions.SET_MEETING_VIDEO_HOST_BY_GUID,
    payload: guid,
  };
};

// Who is presenting right now ({ guid, userID }); null once the presentation stops
const setPresentationPresenter = (presenter) => {
  return {
    type: actions.SET_PRESENTATION_PRESENTER,
    response: presenter,
  };
};

const getVideoPresentationParticipantInit = () => {
  return {
    type: actions.GET_VIDEOCALL_PRESENTATION_PARTICIPANTS_INIT,
  };
};

const getVideoPresentationParticipantSuccess = (response, message) => {
  return {
    type: actions.GET_VIDEOCALL_PRESENTATION_PARTICIPANTS_SUCCESS,
    response: response,
    message: message,
  };
};

const getVideoPresentationParticipantFail = (message) => {
  return {
    type: actions.GET_VIDEOCALL_PRESENTATION_PARTICIPANTS_FAIL,
    message: message,
  };
};

// Real-time MQTT-driven incremental updates (no API call) — see
// PRESENTATION_PARTICIPANT_JOINED / PRESENTATION_PARTICIPANT_LEFT handling
// in Dashboard.js.
const presentationParticipantJoinedMqtt = (newParticipant) => {
  return {
    type: actions.PRESENTATION_PARTICIPANT_JOINED_MQTT,
    response: newParticipant,
  };
};

const presentationParticipantLeftMqtt = (uid) => {
  return {
    type: actions.PRESENTATION_PARTICIPANT_LEFT_MQTT,
    response: uid,
  };
};

// ─────────────────────────────────────────────────────────────────────────
// CR(0012249) — Presentation waiting-room MQTT signals. Same
// {type, response} pass-through shape as presentationParticipantJoinedMqtt
// above — each just captures the latest raw MQTT payload into its own new
// reducer field. No side effects on the existing meeting-video waiting-list
// or presenter-view state; UI wiring (which screen to show, roster
// patching) is deferred to a later step.
// ─────────────────────────────────────────────────────────────────────────

const presentationParticipantJoinRequestMqtt = (response) => {
  return {
    type: actions.PRESENTATION_PARTICIPANT_JOIN_REQUESTS_MQTT,
    response: response,
  };
};

const presentationJoinRequestApprovedMqtt = (response) => {
  return {
    type: actions.PRESENTATION_JOIN_REQUEST_APPROVED_MQTT,
    response: response,
  };
};

const presentationJoinRequestRejectedMqtt = (response) => {
  return {
    type: actions.PRESENTATION_JOIN_REQUEST_REJECTED_MQTT,
    response: response,
  };
};

const presentationNewParticipantsJoinedMqtt = (response) => {
  return {
    type: actions.PRESENTATION_NEW_PARTICIPANTS_JOINED_MQTT,
    response: response,
  };
};

const removedFromPresentationToWaitingRoomMqtt = (response) => {
  return {
    type: actions.REMOVED_FROM_PRESENTATION_TO_WAITING_ROOM_MQTT,
    response: response,
  };
};

const participantRemovedFromPresentationMqtt = (response) => {
  return {
    type: actions.PARTICIPANT_REMOVED_FROM_PRESENTATION_MQTT,
    response: response,
  };
};

const presentationStoppedMqtt = (response) => {
  return {
    type: actions.MEETING_PRESENTATION_STOPPED_MQTT,
    response: response,
  };
};

const getVideoPresentationParticipantsMainApi = (Data, navigate, t) => {
  return (dispatch) => {
    dispatch(getVideoPresentationParticipantInit());
    let form = new FormData();
    form.append("RequestMethod", getPresentationParticipants.RequestMethod);
    form.append("RequestData", JSON.stringify(Data));
    axiosInstance
      .post(videoApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(getVideoPresentationParticipantsMainApi(Data, navigate, t));
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Video_VideoServiceManager_GetPresentationParticipants_01".toLowerCase(),
                )
            ) {
              await dispatch(
                getVideoPresentationParticipantSuccess(
                  response.data.responseResult,
                  t("Successful"),
                ),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Video_VideoServiceManager_GetPresentationParticipants_02".toLowerCase(),
                )
            ) {
              await dispatch(
                getVideoPresentationParticipantFail(t("No-record-found")),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Video_VideoServiceManager_GetPresentationParticipants_03".toLowerCase(),
                )
            ) {
              await dispatch(
                getVideoPresentationParticipantFail(t("UnSuccessful")),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Video_VideoServiceManager_GetPresentationParticipants_04".toLowerCase(),
                )
            ) {
              await dispatch(
                getVideoPresentationParticipantFail(t("Something-went-wrong")),
              );
            }
          } else {
            await dispatch(
              getVideoPresentationParticipantFail(t("Something-went-wrong")),
            );
          }
        } else {
          await dispatch(
            getVideoPresentationParticipantFail(t("Something-went-wrong")),
          );
        }
      })
      .catch((response) => {
        logVideoError(
          "getVideoPresentationParticipantsMainApi",
          "request or response handling failed",
          response,
        );
        dispatch(
          getVideoPresentationParticipantFail(t("Something-went-wrong")),
        );
      });
  };
};

export {
  participantAcceptandReject,
  participantPresentationAcceptandReject,
  participantWaitingList,
  participantWaitingListBox,
  videoChatPanel,
  contactVideoFlag,
  recentVideoFlag,
  videoChatSearchFlag,
  videoCallOTOFlag,
  endVideoCallFlag,
  videoCallGroupFlag,
  videoCallNormalScreenFlag,
  videoCallMinimizeScreenFlag,
  videoCallMaximizeScreenFlag,
  videoCallNormalHeaderFlag,
  videoCallMinimizeHeaderFlag,
  videoCallMaximizeHeaderFlag,
  videoIncomingCallFlag,
  chatEnableNormalFlag,
  agendaEnableNormalFlag,
  minutesMeetingEnableNormalFlag,
  videoOutgoingCallFlag,
  videoMultipleCallFlag,
  videoChatOpenFlag,
  videoAgendaOpenFlag,
  videoMinutesOpenFlag,
  minimizeVideoPanelFlag,
  normalizeVideoPanelFlag,
  maximizeVideoPanelFlag,
  incomingVideoCallFlag,
  leaveCallModal,
  participantPopup,
  minimizeParticipantPopup,
  videoChatMessagesFlag,
  guestJoinPopup,
  guestLeaveVideoMeeting,
  participanMuteUnMuteMeeting,
  participanRaisedUnRaisedHand,
  resetRaisedHandGuids,
  participantHideUnhideVideo,
  muteUnMuteParticipantMainApi,
  hideUnHideParticipantGuestMainApi,
  getParticipantsNewJoin,
  getParticipantMeetingJoinMainApi,
  maxHostVideoCallPanel,
  normalHostVideoCallPanel,
  maxParticipantVideoCallPanel,
  presentationJoinFlowFlag,
  activePresentationMeetingID,
  maxParticipantVideoDenied,
  maxParticipantVideoRemoved,
  participantListWaitingListMainApi,
  participantVideoNavigationScreen,
  setVideoControlHost,
  setAudioControlHost,
  getVideoUrlForParticipant,
  setRaisedUnRaisedParticiant,
  normalParticipantVideoCallPanel,
  checkHostNow,
  makeHostNow,
  setMicState,
  setVideoState,
  participantLeaveVideoMeeting,
  getVideoCallParticipantsMainApi,
  toggleParticipantsVisibility,
  globalStateForAudioStream,
  globalStateForVideoStream,
  globalNavigatorVideoStream,
  leaveMeetingOnlogout,
  leaveMeetingVideoOnlogout,
  makeParticipantHost,
  nonMeetingVideoGlobalModal,
  endMeetingStatusForQuickMeetingVideo,
  endMeetingStatusForQuickMeetingModal,
  leaveMeetingVideoOnEndStatusMqtt,
  leaveMeetingOnEndStatusMqtt,
  videoIconOrButtonState,
  participantVideoButtonState,
  clearMessegesVideoFeature,
  // startOrStopPresenterGlobal,
  disableZoomBeforeJoinSession,
  setParticipantRemovedFromVideobyHost,
  setParticipantLeaveCallForJoinNonMeetingCall,
  presenterViewGlobalState,
  openPresenterViewMainApi,
  startPresenterViewMainApi,
  stopPresenterViewMainApi,
  stopPresenterViewMainApiTest,
  joinPresenterViewMainApi,
  leavePresenterViewMainApi,
  leavePresentationWaitingRoomMainApi,
  leavePresenterViewMainApiTest,
  stopMeetingVideoByPresenter,
  presenterStartedMainFlag,
  presenterFlagForAlreadyInParticipantMeetingVideo,
  presenterNewParticipantJoin,
  closeWaitingParticipantVideoStream,
  presenterLeaveParticipant,
  clearPresenterParticipants,
  leavePresenterJoinOneToOneOrOtherCall,
  acceptHostTransferAccessGlobalFunc,
  unansweredOneToOneCall,
  getGroupCallParticipantsMainApi,
  getVideoCallStatusToRejoinGroupCallMainApi,
  updatedParticipantListForPresenter,
  stopScreenShareOnPresenterStarting,
  isSharedScreenTriggeredApi,
  screenShareTriggeredGlobally,
  notifyParticipantsWhenHostIsTransferred,
  setMeetingVideoHostByGuid,
  setPresentationPresenter,
  getVideoPresentationParticipantsMainApi,
  presentationParticipantJoinedMqtt,
  presentationParticipantLeftMqtt,
  presentationParticipantJoinRequestMqtt,
  presentationJoinRequestApprovedMqtt,
  presentationJoinRequestRejectedMqtt,
  presentationNewParticipantsJoinedMqtt,
  removedFromPresentationToWaitingRoomMqtt,
  participantRemovedFromPresentationMqtt,
  presentationStoppedMqtt,
};
