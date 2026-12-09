import * as actions from "../action_types";

import { meetingApi, videoApi } from "../../commen/apis/Api_ends_points";
import { RefreshToken } from "./Auth_action";
import {
  getMeetingGuestVideoURL,
  ValidateEncryptedStringGuestVideoLink,
  joinGuestVideo,
  joinPresentationGuestRequest,
  joinGuestPresenterView,
  leaveGuestPresenterView,
  admitRejectAttendee,
  raiseUnRaisedHand,
  muteUnMuteParticipant,
  transferMeetingHost,
  removeParticipantMeeting,
  joinPresentationRequest,
  admitRejectPresentationAttendee,
  removeParticipantFromPresentation,
  guestLeaveMeetingVideo,
  guestLeaveMeetingVideoWaitingRoom,
  guestLeavePresentationWaitingRoom,
  muteUnMuteSelf,
  hideUnHideVideoSelf,
  getVideoCallParticipantsForGuest,
} from "../../commen/apis/Api_config";
import copyToClipboard from "../../hooks/useClipBoard";
import { mqttConnectionGuestUser } from "../../commen/functions/mqttconnection_guest";
import {
  getVideoCallParticipantsMainApi,
  guestJoinPopup,
  guestLeaveVideoMeeting,
  joinPresenterViewMainApi,
  makeHostNow,
  maxParticipantVideoCallPanel,
  participantAcceptandReject,
  participantVideoNavigationScreen,
  participantWaitingListBox,
  presentationJoinFlowFlag,
  setAudioControlHost,
  setRaisedUnRaisedParticiant,
  setVideoControlHost,
  toggleParticipantsVisibility,
} from "./VideoFeature_actions";
import { isArray } from "lodash";
import axiosInstance from "../../commen/functions/axiosInstance";
import {
  findMissingVideoIds,
  isUsableVideoId,
} from "../../commen/functions/videoCallIds";
import { setWaitingRoomState } from "../../commen/functions/waitingRoom";

import { logVideoError } from "../../components/layout/talk/videoLog";
const guestVideoNavigationScreen = (response) => {
  return {
    type: actions.GUEST_VIDEO_SCREEN_NAVIGATION,
    response: response,
  };
};
const makeStreamStop = (response, flag) => {
  return {
    type: actions.GUEST_VIDEO_STREAM_STOP,
    response: response,
    flag: flag,
  };
};
const getMeetingGuestVideoInit = () => {
  return {
    type: actions.GET_MEETING_GUEST_URL_INIT,
  };
};

const getMeetingGuestVideoSuccess = (response, message) => {
  return {
    type: actions.GET_MEETING_GUEST_URL_SUCCESS,
    response: response,
    message: message,
  };
};

const getMeetingGuestVideoFail = (message) => {
  return {
    type: actions.GET_MEETING_GUEST_URL_FAIL,
    message: message,
  };
};

const getMeetingGuestVideoMainApi = (navigate, t, data) => {
  return (dispatch) => {
    dispatch(getMeetingGuestVideoInit());
    let form = new FormData();
    form.append("RequestMethod", getMeetingGuestVideoURL.RequestMethod);
    form.append("RequestData", JSON.stringify(data));

    axiosInstance
      .post(meetingApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(getMeetingGuestVideoMainApi(navigate, t, data));
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_GetMeetingGuestVideoURL_01".toLowerCase(),
                )
            ) {
              await dispatch(
                getMeetingGuestVideoSuccess(
                  response.data.responseResult.guestVideoURL,
                  // t("Meeting-link-copied")
                  t(""),
                ),
              );
              copyToClipboard(response.data.responseResult.guestVideoURL);
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_GetMeetingGuestVideoURL_02".toLowerCase(),
                )
            ) {
              await dispatch(getMeetingGuestVideoFail(t("Meeting-not-found")));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_GetMeetingGuestVideoURL_03".toLowerCase(),
                )
            ) {
              await dispatch(
                getMeetingGuestVideoFail(t("Something-went-wrong")),
              );
            }
          } else {
            await dispatch(getMeetingGuestVideoFail(t("Something-went-wrong")));
          }
        } else {
          await dispatch(getMeetingGuestVideoFail(t("Something-went-wrong")));
        }
      })
      .catch((response) => {
        logVideoError("getMeetingGuestVideoMainApi", "request or response handling failed", response);
        dispatch(getMeetingGuestVideoFail(t("Something-went-wrong")));
      });
  };
};

const validateEncryptGuestVideoInit = () => {
  return {
    type: actions.VALIDATE_ENCRYPT_STRING_GUEST_VIDEO_INIT,
  };
};

const validateEncryptGuestVideoSuccess = (response, message) => {
  return {
    type: actions.VALIDATE_ENCRYPT_STRING_GUEST_VIDEO_SUCCESS,
    response: response,
    message: message,
  };
};

const validateEncryptGuestVideoFail = (message) => {
  return {
    type: actions.VALIDATE_ENCRYPT_STRING_GUEST_VIDEO_FAIL,
    message: message,
  };
};

const validateEncryptGuestVideoMainApi = (navigate, t, data) => {
  return (dispatch) => {
    dispatch(validateEncryptGuestVideoInit());
    let form = new FormData();
    form.append(
      "RequestMethod",
      ValidateEncryptedStringGuestVideoLink.RequestMethod,
    );
    form.append("RequestData", JSON.stringify(data));

    axiosInstance
      .post(meetingApi, form)
      .then(async (response) => {
        console.log("Hello", response);

        if (response.data.responseCode === 417) {
          // await dispatch(RefreshToken(navigate, t));
          dispatch(validateEncryptGuestVideoMainApi(navigate, t, data));
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_ValidateEncryptedStringGuestVideoLink_01".toLowerCase(),
                )
            ) {
              console.log("Hello");
              sessionStorage.setItem("isLeftCheck", false);
              sessionStorage.setItem(
                "roomID",
                response.data.responseResult.roomID,
              );

              sessionStorage.setItem(
                "MeetingId",
                response.data.responseResult.meetingId,
              );
              // Validate runs on page load: no presentation running means a stale presentation flag must go
              if (!response.data.responseResult.isPresenterViewStarted) {
                sessionStorage.removeItem("guestInPresentation");
                sessionStorage.removeItem("removedFromPresentation");
              }
              dispatch(getValidateString(response.data.responseResult));

              // sessionStorage.setItem("viewState", 1);
              await dispatch(
                validateEncryptGuestVideoSuccess(
                  response.data.responseResult,
                  // t("Active-meeting"),
                ),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_ValidateEncryptedStringGuestVideoLink_02".toLowerCase(),
                )
            ) {
              console.log("Hello");

              await dispatch(
                validateEncryptGuestVideoFail(t("Meeting-not-active")),
              );
              dispatch(guestVideoNavigationScreen(6));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_ValidateEncryptedStringGuestVideoLink_03".toLowerCase(),
                )
            ) {
              console.log("Hello");

              await dispatch(
                validateEncryptGuestVideoFail(t("Invalid-meeting")),
              );
              dispatch(guestVideoNavigationScreen(1));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_ValidateEncryptedStringGuestVideoLink_04".toLowerCase(),
                )
            ) {
              console.log("Hello");

              await dispatch(
                validateEncryptGuestVideoFail(t("Something-went-wrong")),
              );
              dispatch(guestVideoNavigationScreen(1));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_ValidateEncryptedStringGuestVideoLink_05".toLowerCase(),
                )
            ) {
              //  Meeting-Not-started-yet"
              await dispatch(validateEncryptGuestVideoFail(""));

              dispatch(guestVideoNavigationScreen(6));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_ValidateEncryptedStringGuestVideoLink_06".toLowerCase(),
                )
            ) {
              //  Meeting-Not-Published-yet"
              await dispatch(validateEncryptGuestVideoFail(""));

              dispatch(guestVideoNavigationScreen(7));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_ValidateEncryptedStringGuestVideoLink_07".toLowerCase(),
                )
            ) {
              //  Meeting-Not-started-yet"
              await dispatch(validateEncryptGuestVideoFail(""));

              dispatch(guestVideoNavigationScreen(4));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_ValidateEncryptedStringGuestVideoLink_08".toLowerCase(),
                )
            ) {
              //  Meeting-Not-started-yet"
              await dispatch(validateEncryptGuestVideoFail(""));

              dispatch(guestVideoNavigationScreen(6));
            }
          } else {
            console.log("Hello");

            await dispatch(
              validateEncryptGuestVideoFail(t("Something-went-wrong")),
            );
            dispatch(guestVideoNavigationScreen(1));
          }
        } else {
          console.log("Hello");

          await dispatch(
            validateEncryptGuestVideoFail(t("Something-went-wrong")),
          );
          dispatch(guestVideoNavigationScreen(1));
        }
      })
      .catch((response) => {
        logVideoError("validateEncryptGuestVideoMainApi", "request or response handling failed", response);
        console.log("Hello");

        dispatch(validateEncryptGuestVideoFail(t("Something-went-wrong")));
        dispatch(guestVideoNavigationScreen(1));
      });
  };
};

const joinGuestVideoInit = () => {
  return {
    type: actions.JOIN_GUEST_VIDEO_INIT,
  };
};

const joinGuestVideoSuccess = (response, message) => {
  return {
    type: actions.JOIN_GUEST_VIDEO_SUCCESS,
    response: response,
    message: message,
  };
};

const joinGuestVideoFail = (message) => {
  return {
    type: actions.JOIN_GUEST_VIDEO_FAIL,
    message: message,
  };
};

// isPresentation: the guest joins from the "Presentation is started" lobby, so JoinPresentationGuestRequest is sent instead of JoinGuestVideo
const joinGuestVideoMainApi = (
  navigate,
  t,
  data,
  setJoinButton,
  isPresentation = false,
  onPresentationCheck = null,
) => {
  return (dispatch) => {
    const joinMethod = isPresentation
      ? joinPresentationGuestRequest.RequestMethod
      : joinGuestVideo.RequestMethod;
    const joinCodePrefix = isPresentation
      ? "Meeting_MeetingServiceManager_JoinPresentationGuestRequest"
      : "Meeting_MeetingServiceManager_JoinGuestVideo";
    dispatch(joinGuestVideoInit());
    let form = new FormData();
    form.append("RequestMethod", joinMethod);
    form.append("RequestData", JSON.stringify(data));

    axiosInstance
      .post(meetingApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          //   await dispatch(RefreshToken(navigate, t));
          dispatch(
            joinGuestVideoMainApi(
              navigate,
              t,
              data,
              setJoinButton,
              isPresentation,
              onPresentationCheck,
            ),
          );
        } else if (
          response.data.responseCode === 200 &&
          response.data.responseResult?.responseMessage
            ?.toLowerCase()
            .includes(`${joinCodePrefix}_04`.toLowerCase())
        ) {
          // _04 (JoinGuestVideo or JoinPresentationGuestRequest) comes with isExecuted false; the lobby decides next from isPresenterViewStarted
          try {
            setJoinButton(false);
          } catch (error) {
            console.error("src/store/actions/Guest_Video.js:", error);
          }
          onPresentationCheck?.(
            Boolean(response.data.responseResult.isPresenterViewStarted),
            response.data.responseResult.isMeetingVideoStarted,
          );
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  `${joinCodePrefix}_01`.toLowerCase(),
                )
            ) {
              try {
                setJoinButton(false);
              } catch (error) {
                console.error("src/store/actions/Guest_Video.js:", error);
              }
              // The host left the meeting video while this guest sat in the lobby (a live presentation still counts as running): show "The meeting has ended"
              if (
                !isPresentation &&
                response.data.responseResult.isMeetingVideoStarted === false &&
                response.data.responseResult.isPresenterViewStarted !== true
              ) {
                dispatch(guestVideoNavigationScreen(4));
                return;
              }
              // dispatch(guestVideoNavigationScreen(true));
              mqttConnectionGuestUser(
                response.data.responseResult.guestGuid,
                dispatch,
                // response.data.responseResult.email
              );
              sessionStorage.setItem(
                "GuestEmail",
                response.data.responseResult.email,
              );
              sessionStorage.setItem(
                "GuestUserID",
                response.data.responseResult.guestGuid,
              );
              sessionStorage.setItem(
                "isZoomEnabled",
                response.data.responseResult.isZoomEnabled,
              );
              await dispatch(
                joinGuestVideoSuccess(response.data.responseResult, ""),
              );
              // Registered as a presentation guest (even while still waiting for admit) leaves through LeavePresenterView on refresh/close; a meeting-video join clears it
              if (isPresentation) {
                sessionStorage.setItem("guestInPresentation", "true");
              } else {
                sessionStorage.removeItem("guestInPresentation");
              }
              // A fresh lobby join never counts as "came from meeting video", and its approval brings the meeting URL again
              sessionStorage.removeItem("guestPresentationFromVideo");
              sessionStorage.removeItem("guestMeetingVideoUrl");
              // Meeting's VideoCallURL (if the backend sends it here), needed to leave the waiting room or join a presentation later
              {
                const joinedVideoCallUrl =
                  response.data.responseResult.videoCallUrl ??
                  response.data.responseResult.videoCallURL;
                if (joinedVideoCallUrl) {
                  sessionStorage.setItem(
                    "guestVideoCallUrl",
                    String(joinedVideoCallUrl),
                  );
                } else {
                  // Never reuse a VideoCallURL left over from an earlier meeting in this tab
                  sessionStorage.removeItem("guestVideoCallUrl");
                }
              }
              sessionStorage.setItem("hasJoined", true);
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  `${joinCodePrefix}_02`.toLowerCase(),
                )
            ) {
              try {
                setJoinButton(false);
              } catch (error) {
                console.error("src/store/actions/Guest_Video.js:", error);
              }
              await dispatch(
                joinGuestVideoFail(t("meeting-organizers-not-found")),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  `${joinCodePrefix}_03`.toLowerCase(),
                )
            ) {
              try {
                setJoinButton(false);
              } catch (error) {
                console.error("src/store/actions/Guest_Video.js:", error);
              }
              await dispatch(joinGuestVideoFail(t("Something-went-wrong")));
            }
          } else {
            try {
              setJoinButton(false);
            } catch (error) {
              console.error("src/store/actions/Guest_Video.js:", error);
            }
            await dispatch(joinGuestVideoFail(t("Something-went-wrong")));
          }
        } else {
          try {
            setJoinButton(false);
          } catch (error) {
            console.error("src/store/actions/Guest_Video.js:", error);
          }
          await dispatch(joinGuestVideoFail(t("Something-went-wrong")));
        }
      })
      .catch((response) => {
        logVideoError("joinGuestVideoMainApi", "request or response handling failed", response);
        try {
          setJoinButton(false);
        } catch (error) {
          console.error("src/store/actions/Guest_Video.js:", error);
        }
        dispatch(joinGuestVideoFail(t("Something-went-wrong")));
      });
  };
};

// Guest-only JoinGuestPresenterView, called once the presenter admits the guest (PRESENTATION_JOIN_REQUEST_APPROVED).
// It cannot reuse joinPresenterViewMainApi, which drives the logged-in user's presenter-view state.
const joinPresenterViewGuestMainApi = (data, onSuccess, onFail) => {
  return () => {
    let form = new FormData();
    form.append("RequestMethod", joinGuestPresenterView.RequestMethod);
    form.append("RequestData", JSON.stringify(data));
    axiosInstance
      .post(meetingApi, form)
      .then((response) => {
        const result = response.data?.responseResult;
        if (
          response.data?.responseCode === 200 &&
          result?.isExecuted === true &&
          String(result.responseMessage)
            .toLowerCase()
            .includes(
              "Meeting_MeetingServiceManager_JoinGuestPresenterView_01".toLowerCase(),
            )
        ) {
          onSuccess?.(result);
        } else {
          onFail?.(result);
        }
      })
      .catch((error) => {
        logVideoError(
          "joinPresenterViewGuestMainApi",
          "request or response handling failed",
          error,
        );
        onFail?.();
      });
  };
};

const setClientGuest = (response) => {
  return {
    type: actions.SET_MQTT_GUEST,
    response: response,
  };
};

const admitRejectInit = () => {
  return {
    type: actions.ADMIT_REJECT_ATTENDEE_INIT,
  };
};

const admitRejectSuccess = (response, message) => {
  return {
    type: actions.ADMIT_REJECT_ATTENDEE_SUCCESS,
    response: response,
    message: message,
  };
};

const admitRejectFail = (message) => {
  return {
    type: actions.ADMIT_REJECT_ATTENDEE_FAIL,
    message: message,
  };
};

const admitRejectAttendeeMainApi = (
  Data,
  navigate,
  t,
  flag,
  filteredParticipants,
  setLoadingAdmit,
  setLoadingDeny,
) => {
  let filterGuids = Data.AttendeeResponseList.map(
    (guidMap, index) => guidMap.UID,
  );

  return (dispatch) => {
    dispatch(admitRejectInit());
    let form = new FormData();
    form.append("RequestMethod", admitRejectAttendee.RequestMethod);
    form.append("RequestData", JSON.stringify(Data));
    axiosInstance
      .post(meetingApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(
            admitRejectAttendeeMainApi(
              Data,
              navigate,
              t,
              flag,
              filteredParticipants,
              setLoadingAdmit,
              setLoadingDeny,
            ),
          );
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_AdmitRejectAttendee_01".toLowerCase(),
                )
            ) {
              //this will neglect where setLoadingAdmit is not define i other api dispatch
              if (typeof setLoadingAdmit === "function") {
                setLoadingAdmit(false);
                setLoadingDeny(false);
              }
              await dispatch(
                admitRejectSuccess(response.data.responseResult, t("")),
              );

              // when flag is true then after click on accept all participantWaitinglistbox closed
              if (flag === true) {
                dispatch(participantWaitingListBox(false));
              } else if (flag === false) {
                // when flag is false then after click on accept singly participantWaitinglistbox close if they have length 1
                if (
                  filteredParticipants !== undefined &&
                  filteredParticipants.length === 1
                ) {
                  dispatch(participantWaitingListBox(false));
                }
              }
              if (
                Data.IsRequestAccepted &&
                Data.AttendeeResponseList.length > 0
              ) {
                let roomIds = localStorage.getItem("activeRoomID");
                let getNames = Data.AttendeeResponseList.map((userData) => {
                  return {
                    Name: userData.Name,
                    UID: userData.UID,
                    // roomIds,
                    roomID: Data.RoomId,
                    // isMute: userData.IsMuted,
                    // hideVideo: userData.HideVideo,
                    // isHandRaise: false,
                    // isGuest: userData.IsGuest,
                  };
                });

                dispatch(setAdmittedParticipant(getNames));
              }
              dispatch(guestJoinPopup(false));
              dispatch(participantAcceptandReject(filterGuids));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_AdmitRejectAttendee_02".toLowerCase(),
                )
            ) {
              await dispatch(admitRejectFail(t("Video-call-not-found")));
              dispatch(guestJoinPopup(false));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_AdmitRejectAttendee_03".toLowerCase(),
                )
            ) {
              if (typeof setLoadingAdmit === "function") {
                setLoadingAdmit(false);
                setLoadingDeny(false);
              }
              dispatch(guestJoinPopup(false));
              await dispatch(admitRejectFail(t("Something-went-wrong")));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_AdmitRejectAttendee_04".toLowerCase(),
                )
            ) {
              if (typeof setLoadingAdmit === "function") {
                setLoadingAdmit(false);
                setLoadingDeny(false);
              }
              dispatch(guestJoinPopup(false));
              await dispatch(admitRejectFail(t("Something-went-wrong")));
            }
          } else {
            if (typeof setLoadingAdmit === "function") {
              setLoadingAdmit(false);
              setLoadingDeny(false);
            }
            dispatch(guestJoinPopup(false));
            await dispatch(admitRejectFail(t("Invalid-data")));
          }
        } else {
          await dispatch(admitRejectFail(t("Something-went-wrong")));
        }
      })
      .catch((response) => {
        logVideoError("admitRejectAttendeeMainApi", "request or response handling failed", response);
        dispatch(admitRejectFail(t("Something-went-wrong")));
      });
  };
};

const ClearResponseMessageGuest = () => {
  return {
    type: actions.CLEAR_GUEST_MEETING_MESSAGES,
  };
};

const admitGuestUserRequest = (response) => {
  return {
    type: actions.ADMIT_GUEST_USER_REQUEST,
    response: response,
  };
};

const raiseUnRaisedInit = () => {
  return {
    type: actions.RAISE_UNRAISED_HAND_INIT,
  };
};

const raiseUnRaisedSuccess = (response, message) => {
  return {
    type: actions.RAISE_UNRAISED_HAND_SUCCESS,
    response: response,
    message: message,
  };
};

const raiseUnRaisedFail = (message) => {
  return {
    type: actions.RAISE_UNRAISED_HAND_FAIL,
    message: message,
  };
};

// onSuccess: called after RaiseUnRaiseHand answered _01 (callers use it to change the icon only once the API went through)
const raiseUnRaisedHandMainApi = (navigate, t, data, onSuccess = null) => {
  return (dispatch) => {
    // Refuse to send a request the server cannot match to anyone.
    //
    // Callers build RoomID / UID with String(localStorage.getItem(...)), and a
    // missing key becomes the TEXT "null" — so a lost ID used to go out as
    // {"RoomID":"null","UID":"null",...} with no error anywhere, and the hand
    // simply never raised. Failing here names the missing field instead.
    // This covers raise AND lower (IsHandRaised true / false) and every caller.
    const missingIds = findMissingVideoIds(data);
    if (missingIds.length > 0) {
      console.error(
        `src/store/actions/Guest_Video.js: RaiseUnRaiseHand not sent — missing ${missingIds.join(" and ")}`,
        data,
      );
      dispatch(raiseUnRaisedFail(t("Invalid-data")));
      return;
    }

    dispatch(raiseUnRaisedInit());
    let form = new FormData();
    form.append("RequestMethod", raiseUnRaisedHand.RequestMethod);
    form.append("RequestData", JSON.stringify(data));

    axiosInstance
      .post(meetingApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(raiseUnRaisedHandMainApi(navigate, t, data, onSuccess));
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_RaiseUnRaiseHand_01".toLowerCase(),
                )
            ) {
              localStorage.setItem("handStatus", data.IsHandRaised);
              await dispatch(setRaisedUnRaisedParticiant(data.IsHandRaised));
              await dispatch(
                raiseUnRaisedSuccess(
                  response.data.responseResult,
                  // "
                  t(""),
                ),
              );
              onSuccess?.();
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_RaiseUnRaiseHand_02".toLowerCase(),
                )
            ) {
              await dispatch(raiseUnRaisedFail(t("Video-call-not-found")));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_RaiseUnRaiseHand_03".toLowerCase(),
                )
            ) {
              await dispatch(raiseUnRaisedFail(t("Something-went-wrong")));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_RaiseUnRaiseHand_04".toLowerCase(),
                )
            ) {
              await dispatch(raiseUnRaisedFail(t("Invalid-data")));
            }
          } else {
            await dispatch(raiseUnRaisedFail(t("Something-went-wrong")));
          }
        } else {
          await dispatch(raiseUnRaisedFail(t("Something-went-wrong")));
        }
      })
      .catch((response) => {
        logVideoError("raiseUnRaisedHandMainApi", "request or response handling failed", response);
        dispatch(raiseUnRaisedFail(t("Something-went-wrong")));
      });
  };
};

const transferMeetingHostInit = () => {
  return {
    type: actions.TRANSFER_MEETING_HOST_INIT,
  };
};

const transferMeetingHostSuccess = (response) => {
  return {
    type: actions.TRANSFER_MEETING_HOST_SUCCESS,
    response: response,
  };
};

const transferMeetingHostFail = (message) => {
  return {
    type: actions.TRANSFER_MEETING_HOST_FAIL,
    message: message,
  };
};

const transferMeetingHostMainApi = (navigate, t, data, flag) => {
  return (dispatch) => {
    dispatch(transferMeetingHostInit());
    let form = new FormData();
    form.append("RequestMethod", transferMeetingHost.RequestMethod);
    form.append("RequestData", JSON.stringify(data));
    axiosInstance
      .post(meetingApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(transferMeetingHostMainApi(navigate, t, data, flag));
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_TransferMeetingHost_01".toLowerCase(),
                )
            ) {
              const meetingHost = {
                isHost: false,
                isHostId: 0,
                isDashboardVideo: true,
              };

              let newRoomId = localStorage.getItem("newRoomId");
              let isGuid = localStorage.getItem("isGuid");
              localStorage.setItem(
                "meetinHostInfo",
                JSON.stringify(meetingHost),
              );
              let refinedVideoUrl = localStorage.getItem("refinedVideoUrl");
              localStorage.setItem("hostUrl", refinedVideoUrl);
              localStorage.setItem("participantRoomId", newRoomId);
              localStorage.setItem("participantUID", isGuid);
              localStorage.setItem("isMeetingVideoHostCheck", false);
              localStorage.setItem("isHost", false);
              // localStorage.removeItem("isGuid");
              dispatch(participantWaitingListBox(false));
              dispatch(toggleParticipantsVisibility(false));

              let Data = {
                RoomID: String(newRoomId),
              };
              await dispatch(
                getVideoCallParticipantsMainApi(Data, navigate, t),
              );

              await dispatch(transferMeetingHostSuccess(true));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_TransferMeetingHost_02".toLowerCase(),
                )
            ) {
              await dispatch(
                transferMeetingHostFail(t("Invalid-request-data-2")),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_TransferMeetingHost_03".toLowerCase(),
                )
            ) {
              await dispatch(transferMeetingHostFail(t("UnSuccessful")));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_TransferMeetingHost_04".toLowerCase(),
                )
            ) {
              await dispatch(
                transferMeetingHostFail(t("Something-went-wrong")),
              );
            }
          } else {
            await dispatch(transferMeetingHostFail(t("Something-went-wrong")));
          }
        } else {
          await dispatch(transferMeetingHostFail(t("Something-went-wrong")));
        }
      })
      .catch((response) => {
        logVideoError("transferMeetingHostMainApi", "request or response handling failed", response);
        dispatch(transferMeetingHostFail(t("Something-went-wrong")));
      });
  };
};

const removeParticipantMeetingInit = () => {
  return {
    type: actions.REMOVE_PARTICIPANT_FROM_MEETING_INIT,
  };
};

const removeParticipantMeetingSuccess = (response, message) => {
  return {
    type: actions.REMOVE_PARTICIPANT_FROM_MEETING_SUCCESS,
    response: response,
    message: message,
  };
};

const removeParticipantMeetingFail = (message) => {
  return {
    type: actions.REMOVE_PARTICIPANT_FROM_MEETING_FAIL,
    message: message,
  };
};

const removeParticipantMeetingMainApi = (navigate, t, data) => {
  return (dispatch) => {
    dispatch(removeParticipantMeetingInit());
    let form = new FormData();
    form.append("RequestMethod", removeParticipantMeeting.RequestMethod);
    form.append("RequestData", JSON.stringify(data));
    axiosInstance
      .post(meetingApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(removeParticipantMeetingMainApi(navigate, t, data));
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_RemoveParticipantFromMeeting_01".toLowerCase(),
                )
            ) {
              await dispatch(
                removeParticipantMeetingSuccess(
                  response.data.responseResult,
                  t(""),
                ),
              );
              dispatch(guestLeaveVideoMeeting(data.UID));
              dispatch(removeParticipantFromVideo(data.UID));
              dispatch(participantVideoNavigationScreen(1));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_RemoveParticipantFromMeeting_02".toLowerCase(),
                )
            ) {
              await dispatch(
                removeParticipantMeetingFail(t("Invalid-request-data-2")),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_RemoveParticipantFromMeeting_03".toLowerCase(),
                )
            ) {
              await dispatch(removeParticipantMeetingFail(t("UnSuccessful")));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_RemoveParticipantFromMeeting_04".toLowerCase(),
                )
            ) {
              await dispatch(
                removeParticipantMeetingFail(t("Something-went-wrong")),
              );
            }
          } else {
            await dispatch(
              removeParticipantMeetingFail(t("Something-went-wrong")),
            );
          }
        } else {
          await dispatch(
            removeParticipantMeetingFail(t("Something-went-wrong")),
          );
        }
      })
      .catch((response) => {
        logVideoError("removeParticipantMeetingMainApi", "request or response handling failed", response);
        dispatch(removeParticipantMeetingFail(t("Something-went-wrong")));
      });
  };
};

// ─────────────────────────────────────────────────────────────────────────
// CR(0012249) — Presentation waiting-room / admit-reject / remove flow.
// Mirrors admitRejectAttendeeMainApi / removeParticipantMeetingMainApi
// above (same file, same request/response plumbing style), kept as pure
// API-layer dispatches for now — no side effects on the meeting-video
// waitingParticipantsList/admitGuestUserRequestData state, so this can't
// affect the existing meeting-video flow. UI wiring (waiting-list state,
// popups) comes in a later step.
// ─────────────────────────────────────────────────────────────────────────

const joinPresentationRequestInit = () => {
  return {
    type: actions.JOIN_PRESENTATION_REQUEST_INIT,
  };
};

const joinPresentationRequestSuccess = (response, message) => {
  return {
    type: actions.JOIN_PRESENTATION_REQUEST_SUCCESS,
    response: response,
    message: message,
  };
};

const joinPresentationRequestFail = (message) => {
  return {
    type: actions.JOIN_PRESENTATION_REQUEST_FAIL,
    message: message,
  };
};

const isInMeetingVideo = () => {
  try {
    return Boolean(JSON.parse(localStorage.getItem("isMeetingVideo")));
  } catch {
    return false;
  }
};

const joinPresentationRequestMainApi = (navigate, t, data) => {
  return (dispatch) => {
    dispatch(joinPresentationRequestInit());
    let form = new FormData();
    form.append("RequestMethod", joinPresentationRequest.RequestMethod);
    form.append("RequestData", JSON.stringify(data));
    axiosInstance
      .post(meetingApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(joinPresentationRequestMainApi(navigate, t, data));
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_JoinPresentationRequest_01".toLowerCase(),
                )
            ) {
              // Remember the waiting room so every leave path can pick the waiting-room API
              setWaitingRoomState({
                type: "presentation",
                meetingID: Number(data?.MeetingID),
                roomID: [data?.RoomID, response.data.responseResult.roomID].find(
                  isUsableVideoId,
                ),
                guid:
                  response.data.responseResult.guid ??
                  response.data.responseResult.uid,
              });
              await dispatch(
                joinPresentationRequestSuccess(
                  response.data.responseResult,
                  "",
                ),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_JoinPresentationRequest_02".toLowerCase(),
                )
            ) {
              await dispatch(
                joinPresentationRequestFail(t("Something-went-wrong")),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_JoinPresentationRequest_03".toLowerCase(),
                )
            ) {
              await dispatch(
                joinPresentationRequestFail(t("Invalid-request-data-2")),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_JoinPresentationRequest_04".toLowerCase(),
                )
            ) {
              await dispatch(
                joinPresentationRequestFail(t("Something-went-wrong")),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_JoinPresentationRequest_05".toLowerCase(),
                )
            ) {
              await dispatch(
                joinPresentationRequestFail(t("Something-went-wrong")),
              );
            } else {
              // Unknown message: release the pending flag.
              await dispatch(
                joinPresentationRequestFail(t("Something-went-wrong")),
              );
            }
          } else {
            await dispatch(
              joinPresentationRequestFail(t("Something-went-wrong")),
            );
          }
        } else {
          await dispatch(
            joinPresentationRequestFail(t("Something-went-wrong")),
          );
        }
      })
      .catch((response) => {
        logVideoError("joinPresentationRequestMainApi", "request or response handling failed", response);
        dispatch(joinPresentationRequestFail(t("Something-went-wrong")));
      });
  };
};

// "Join Presentation" entry point.
// In meeting video  -> no waiting room and no JoinPresentationRequest: call
//                      JoinPresenterView directly.
// Not in video      -> open maxParticipantVideoCallComponent (waiting room).
const isValidRoomID = (id) =>
  Boolean(id) && !["null", "undefined", "0"].includes(String(id));

const joinPresentationOrOpenWaitingRoom = (navigate, t, roomID) => {
  return (dispatch) => {
    // Room saved from MEETING_PRESENTATION_STARTED / JoinMeeting (kept until
    // the presentation stops); the caller's roomID is only a fallback.
    const presentationRoomID = [
      localStorage.getItem("presentationRoomID"),
      roomID,
    ].find(isValidRoomID);

    if (isInMeetingVideo()) {
      localStorage.removeItem("callTypeID");
      // this user's meeting-video guid (host: isGuid, else participantUID)
      let isHostCheck = false;
      try {
        isHostCheck = Boolean(
          JSON.parse(localStorage.getItem("isMeetingVideoHostCheck")),
        );
      } catch {}
      const guid = isHostCheck
        ? localStorage.getItem("isGuid")
        : localStorage.getItem("participantUID");
      dispatch(
        joinPresenterViewMainApi(navigate, t, {
          VideoCallURL: String(localStorage.getItem("videoCallURL")),
          WasInVideo: true,
          RoomID: String(presentationRoomID),
          IsMuted: true,
          HideVideo: true,
          UID: String(guid),
        }),
      );
    } else {
      // Never overwrite a good room with null/"null".
      if (presentationRoomID) {
        localStorage.setItem("presentationRoomID", String(presentationRoomID));
      }
      dispatch(presentationJoinFlowFlag(true));
      dispatch(maxParticipantVideoCallPanel(true));
    }
  };
};

const admitRejectPresentationInit = () => {
  return {
    type: actions.ADMIT_REJECT_PRESENTATION_ATTENDEE_INIT,
  };
};

const admitRejectPresentationSuccess = (response, message) => {
  return {
    type: actions.ADMIT_REJECT_PRESENTATION_ATTENDEE_SUCCESS,
    response: response,
    message: message,
  };
};

const admitRejectPresentationFail = (message) => {
  return {
    type: actions.ADMIT_REJECT_PRESENTATION_ATTENDEE_FAIL,
    message: message,
  };
};

const admitRejectPresentationAttendeeMainApi = (navigate, t, data) => {
  return (dispatch) => {
    dispatch(admitRejectPresentationInit());
    let form = new FormData();
    form.append("RequestMethod", admitRejectPresentationAttendee.RequestMethod);
    form.append("RequestData", JSON.stringify(data));
    axiosInstance
      .post(meetingApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(admitRejectPresentationAttendeeMainApi(navigate, t, data));
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_AdmitRejectPresentationAttendee_01".toLowerCase(),
                )
            ) {
              await dispatch(
                admitRejectPresentationSuccess(
                  response.data.responseResult,
                  "",
                ),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_AdmitRejectPresentationAttendee_02".toLowerCase(),
                )
            ) {
              await dispatch(
                admitRejectPresentationFail(t("Something-went-wrong")),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_AdmitRejectPresentationAttendee_03".toLowerCase(),
                )
            ) {
              await dispatch(
                admitRejectPresentationFail(t("Something-went-wrong")),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_AdmitRejectPresentationAttendee_04".toLowerCase(),
                )
            ) {
              await dispatch(
                admitRejectPresentationFail(t("Invalid-request-data-2")),
              );
            }
          } else {
            await dispatch(
              admitRejectPresentationFail(t("Something-went-wrong")),
            );
          }
        } else {
          await dispatch(
            admitRejectPresentationFail(t("Something-went-wrong")),
          );
        }
      })
      .catch((response) => {
        logVideoError("admitRejectPresentationAttendeeMainApi", "request or response handling failed", response);
        dispatch(admitRejectPresentationFail(t("Something-went-wrong")));
      });
  };
};

const removeParticipantPresentationInit = () => {
  return {
    type: actions.REMOVE_PARTICIPANT_FROM_PRESENTATION_INIT,
  };
};

const removeParticipantPresentationSuccess = (response, message) => {
  return {
    type: actions.REMOVE_PARTICIPANT_FROM_PRESENTATION_SUCCESS,
    response: response,
    message: message,
  };
};

const removeParticipantPresentationFail = (message) => {
  return {
    type: actions.REMOVE_PARTICIPANT_FROM_PRESENTATION_FAIL,
    message: message,
  };
};

// Note: the backend doc gives these response codes WITHOUT the leading
// "Meeting_" that the other three presentation APIs use (it's literally
// "MeetingServiceManager_RemoveParticipantFromPresentation_01", not
// "Meeting_MeetingServiceManager_..._01") — matched exactly as documented.
const removeParticipantFromPresentationMainApi = (navigate, t, data) => {
  return (dispatch) => {
    dispatch(removeParticipantPresentationInit());
    let form = new FormData();
    form.append(
      "RequestMethod",
      removeParticipantFromPresentation.RequestMethod,
    );
    form.append("RequestData", JSON.stringify(data));
    axiosInstance
      .post(meetingApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(removeParticipantFromPresentationMainApi(navigate, t, data));
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "MeetingServiceManager_RemoveParticipantFromPresentation_01".toLowerCase(),
                )
            ) {
              await dispatch(
                removeParticipantPresentationSuccess(
                  response.data.responseResult,
                  "",
                ),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "MeetingServiceManager_RemoveParticipantFromPresentation_02".toLowerCase(),
                )
            ) {
              await dispatch(
                removeParticipantPresentationFail(t("Invalid-request-data-2")),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "MeetingServiceManager_RemoveParticipantFromPresentation_03".toLowerCase(),
                )
            ) {
              await dispatch(
                removeParticipantPresentationFail(t("Something-went-wrong")),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "MeetingServiceManager_RemoveParticipantFromPresentation_04".toLowerCase(),
                )
            ) {
              await dispatch(
                removeParticipantPresentationFail(t("Something-went-wrong")),
              );
            }
          } else {
            await dispatch(
              removeParticipantPresentationFail(t("Something-went-wrong")),
            );
          }
        } else {
          await dispatch(
            removeParticipantPresentationFail(t("Something-went-wrong")),
          );
        }
      })
      .catch((response) => {
        logVideoError("removeParticipantFromPresentationMainApi", "request or response handling failed", response);
        dispatch(removeParticipantPresentationFail(t("Something-went-wrong")));
      });
  };
};

const setAdmittedParticipant = (response) => {
  return {
    type: actions.SET_PARTICIPANT_NAME,
    response: response,
  };
};

const guestLeaveMeetingVideoInit = () => {
  return {
    type: actions.GUEST_VIDEO_LEAVE_MEETING_INIT,
  };
};

const guestLeaveMeetingVideoSuccess = (response, message) => {
  return {
    type: actions.GUEST_VIDEO_LEAVE_MEETING_SUCCESS,
    response: response,
    message: message,
  };
};

const guestLeaveMeetingVideoFail = (message) => {
  return {
    type: actions.GUEST_VIDEO_LEAVE_MEETING_FAIL,
    message: message,
  };
};

const guestHostEmailUpdated = (hostEmail) => {
  return {
    type: actions.GUEST_HOST_EMAIL_UPDATED,
    response: hostEmail,
  };
};

const guestEmptySession = (response) => {
  return {
    type: actions.GUEST_EMPTY_SESSION,
    response: response,
  };
};

// showEndedScreen: land on "The meeting has ended" (screen 4) instead of the join lobby
// skipNavigation: only leave the meeting video, the current screen (presentation left/ended) stays
// onLeft: called after a skipNavigation leave succeeded
const guestLeaveMeetingVideoApi = (
  navigate,
  t,
  data,
  showEndedScreen = false,
  skipNavigation = false,
  onLeft = null,
) => {
  return (dispatch) => {
    dispatch(guestLeaveMeetingVideoInit());
    let form = new FormData();
    form.append("RequestMethod", guestLeaveMeetingVideo.RequestMethod);
    form.append("RequestData", JSON.stringify(data));
    axiosInstance
      .post(meetingApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(
            guestLeaveMeetingVideoApi(
              navigate,
              t,
              data,
              showEndedScreen,
              skipNavigation,
              onLeft,
            ),
          );
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_GuestLeaveMeetingVideo_01".toLowerCase(),
                )
            ) {
              await dispatch(
                guestLeaveMeetingVideoSuccess(response.data.responseResult, ""),
              );
              if (skipNavigation) {
                sessionStorage.removeItem("isZoomEnabled");
                sessionStorage.setItem("hasJoined", false);
                onLeft?.();
                return;
              }
              if (showEndedScreen) {
                sessionStorage.removeItem("isRejoining");
                sessionStorage.setItem("isLeftCheck", true);
              } else {
                sessionStorage.setItem("isRejoining", "true");
              }
              sessionStorage.removeItem("isZoomEnabled");
              let leftCheck = JSON.parse(sessionStorage.getItem("isLeftCheck"));
              if (leftCheck) {
                dispatch(guestVideoNavigationScreen(4));
              } else {
                dispatch(guestVideoNavigationScreen(1));
              }
              dispatch(setVideoCameraGuest(false));
              dispatch(setVoiceControleGuest(false));
              sessionStorage.setItem("hasJoined", false);
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_GuestLeaveMeetingVideo_02".toLowerCase(),
                )
            ) {
              sessionStorage.setItem("hasJoined", false);
              await dispatch(
                guestLeaveMeetingVideoFail(t("Invalid-request-data-2")),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_GuestLeaveMeetingVideo_03".toLowerCase(),
                )
            ) {
              await dispatch(guestLeaveMeetingVideoFail(t("UnSuccessful")));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_GuestLeaveMeetingVideo_04".toLowerCase(),
                )
            ) {
              await dispatch(
                guestLeaveMeetingVideoFail(t("Something-went-wrong")),
              );
            }
          } else {
            await dispatch(
              guestLeaveMeetingVideoFail(t("Something-went-wrong")),
            );
          }
        } else {
          await dispatch(guestLeaveMeetingVideoFail(t("Something-went-wrong")));
        }
      })
      .catch((response) => {
        logVideoError("guestLeaveMeetingVideoApi", "request or response handling failed", response);
        dispatch(guestLeaveMeetingVideoFail(t("Something-went-wrong")));
      });
  };
};

// Guest leaving the meeting-video waiting room (a presentation started meanwhile); data: {VideoCallURL, MeetingID, UserGUID}
const leaveMeetingVideoWaitingRoomGuestMainApi = (
  navigate,
  t,
  data,
  onSuccess,
  onFail,
) => {
  return (dispatch) => {
    let form = new FormData();
    form.append("RequestMethod", guestLeaveMeetingVideoWaitingRoom.RequestMethod);
    form.append("RequestData", JSON.stringify(data));
    axiosInstance
      .post(meetingApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(
            leaveMeetingVideoWaitingRoomGuestMainApi(
              navigate,
              t,
              data,
              onSuccess,
              onFail,
            ),
          );
        } else if (
          response.data.responseCode === 200 &&
          response.data.responseResult?.isExecuted === true &&
          String(response.data.responseResult.responseMessage)
            .toLowerCase()
            .includes("LeaveMeetingVideoWaitingRoom_01".toLowerCase())
        ) {
          onSuccess?.(response.data.responseResult);
        } else {
          logVideoError(
            "leaveMeetingVideoWaitingRoomGuestMainApi",
            "GuestLeaveMeetingVideoWaitingRoom was not successful",
            response.data,
          );
          onFail?.();
        }
      })
      .catch((response) => {
        logVideoError(
          "leaveMeetingVideoWaitingRoomGuestMainApi",
          "request or response handling failed",
          response,
        );
        onFail?.();
      });
  };
};

// Guest leaving the presentation waiting room (request sent, not admitted yet); data: {RoomID, MeetingID, UserGUID}
const leavePresentationWaitingRoomGuestMainApi = (
  navigate,
  t,
  data,
  onSuccess,
  onFail,
) => {
  return (dispatch) => {
    let form = new FormData();
    form.append(
      "RequestMethod",
      guestLeavePresentationWaitingRoom.RequestMethod,
    );
    form.append("RequestData", JSON.stringify(data));
    axiosInstance
      .post(meetingApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(
            leavePresentationWaitingRoomGuestMainApi(
              navigate,
              t,
              data,
              onSuccess,
              onFail,
            ),
          );
        } else if (
          response.data.responseCode === 200 &&
          response.data.responseResult?.isExecuted === true &&
          String(response.data.responseResult.responseMessage)
            .toLowerCase()
            .includes("LeavePresentationWaitingRoom_01".toLowerCase())
        ) {
          onSuccess?.(response.data.responseResult);
        } else {
          logVideoError(
            "leavePresentationWaitingRoomGuestMainApi",
            "GuestLeavePresentationWaitingRoom was not successful",
            response.data,
          );
          onFail?.();
        }
      })
      .catch((response) => {
        logVideoError(
          "leavePresentationWaitingRoomGuestMainApi",
          "request or response handling failed",
          response,
        );
        onFail?.();
      });
  };
};

// GuestLeavePresentationWaitingRoom payload for a guest waiting for the presenter; null if the room is unknown
const getGuestPresentationWaitingLeaveData = () => {
  // The room the presentation request was sent for (from the validate API)
  const roomId = sessionStorage.getItem("roomID");
  if (!roomId) return null;
  return {
    RoomID: String(roomId),
    MeetingID: Number(sessionStorage.getItem("MeetingId")),
    UserGUID: String(sessionStorage.getItem("GuestUserID")),
  };
};

// Meeting-video leave payload, only for a guest who moved from the meeting video into the presentation (else null)
const getGuestMeetingLeaveData = () => {
  if (sessionStorage.getItem("guestPresentationFromVideo") !== "true") {
    return null;
  }
  return {
    RoomID: String(
      sessionStorage.getItem("guestMeetingRoomId") ||
        sessionStorage.getItem("roomID") ||
        sessionStorage.getItem("roomId"),
    ),
    UID: String(sessionStorage.getItem("GuestUserID")),
    Name: String(sessionStorage.getItem("guestName")),
    MeetingID: Number(sessionStorage.getItem("MeetingId")),
  };
};

// Guest leaving a presentation: LeaveGuestPresenterView instead of GuestLeaveMeetingVideo, then back to the lobby's "left" view
// meetingLeaveData: guest came from meeting video, so GuestLeaveMeetingVideo follows once the presentation leave succeeds
const leavePresenterViewGuestMainApi = (
  navigate,
  t,
  data,
  meetingLeaveData = null,
) => {
  return (dispatch, getState) => {
    let form = new FormData();
    form.append("RequestMethod", leaveGuestPresenterView.RequestMethod);
    form.append("RequestData", JSON.stringify(data));
    axiosInstance
      .post(meetingApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(
            leavePresenterViewGuestMainApi(navigate, t, data, meetingLeaveData),
          );
        } else if (
          response.data.responseCode === 200 &&
          response.data.responseResult.isExecuted === true &&
          response.data.responseResult.responseMessage
            .toLowerCase()
            .includes(
              "Meeting_MeetingServiceManager_LeaveGuestPresenterView_01".toLowerCase(),
            )
        ) {
          // guestInPresentation stays so the Rejoin button sends JoinPresentationGuestRequest
          sessionStorage.removeItem("isZoomEnabled");
          sessionStorage.setItem("hasJoined", false);
          if (meetingLeaveData) {
            // Then leave the meeting video too, without changing the screen
            sessionStorage.removeItem("guestPresentationFromVideo");
            dispatch(
              guestLeaveMeetingVideoApi(
                navigate,
                t,
                meetingLeaveData,
                false,
                true,
              ),
            );
          }
          // A presentation-ended screen shown meanwhile (MEETING_PRESENTATION_STOPPED) must not be replaced by the lobby
          if (getState().GuestVideoReducer.guestVideoNavigationData === 8) {
            return;
          }
          sessionStorage.setItem("isRejoining", "true");
          dispatch(guestVideoNavigationScreen(1));
          dispatch(setVideoCameraGuest(false));
          dispatch(setVoiceControleGuest(false));
        } else {
          logVideoError(
            "leavePresenterViewGuestMainApi",
            "LeaveGuestPresenterView was not successful",
            response.data,
          );
        }
      })
      .catch((response) => {
        logVideoError(
          "leavePresenterViewGuestMainApi",
          "request or response handling failed",
          response,
        );
      });
  };
};

const removeParticipantFromVideo = (response) => {
  return {
    type: actions.REMOVE_PARTICIPANTS_FROM_VIDEO,
    response: response,
  };
};

const muteUnmuteSelfInit = () => {
  return {
    type: actions.MUTE_UNMUTE_SELF_INIT,
  };
};

const muteUnmuteSelfSuccess = (response, message) => {
  return {
    type: actions.MUTE_UNMUTE_SELF_SUCCESS,
    response: response,
    message: message,
  };
};

const muteUnmuteSelfFail = (message) => {
  return {
    type: actions.MUTE_UNMUTE_SELF_FAIL,
    message: message,
  };
};

// onSuccess: called after MuteUnMuteSelf answered _01
const muteUnMuteSelfMainApi = (navigate, t, data, check, onSuccess = null) => {
  return (dispatch) => {
    dispatch(muteUnmuteSelfInit());
    let form = new FormData();
    form.append("RequestMethod", muteUnMuteSelf.RequestMethod);
    form.append("RequestData", JSON.stringify(data));
    axiosInstance
      .post(meetingApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(muteUnMuteSelfMainApi(navigate, t, data, check, onSuccess));
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_MuteUnMuteSelf_01".toLowerCase(),
                )
            ) {
              // await dispatch(setAudioControlHost(data.IsMuted));

              localStorage.setItem("isMicEnabled", data.IsMuted);
              await dispatch(
                muteUnmuteSelfSuccess(
                  response.data.responseResult,
                  // "
                  t(""),
                ),
              );
              onSuccess?.();
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_MuteUnMuteSelf_02".toLowerCase(),
                )
            ) {
              await dispatch(muteUnmuteSelfFail(t("Invalid-request-data-2")));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_MuteUnMuteSelf_03".toLowerCase(),
                )
            ) {
              await dispatch(muteUnmuteSelfFail(t("Something-went-wrong")));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_MuteUnMuteSelf_04".toLowerCase(),
                )
            ) {
              await dispatch(muteUnmuteSelfFail(t("")));
            }
          } else {
            await dispatch(muteUnmuteSelfFail(t("Something-went-wrong")));
          }
        } else {
          await dispatch(muteUnmuteSelfFail(t("Something-went-wrong")));
        }
      })
      .catch((response) => {
        logVideoError("muteUnMuteSelfMainApi", "request or response handling failed", response);
        dispatch(muteUnmuteSelfFail(t("Something-went-wrong")));
      });
  };
};

const hideUnhideSelfInit = () => {
  return {
    type: actions.HIDE_UNHIDE_SELF_VIDEO_INIT,
  };
};

const hideUnhideSelfSuccess = (response, message) => {
  return {
    type: actions.HIDE_UNHIDE_SELF_VIDEO_SUCCESS,
    response: response,
    message: message,
  };
};

const hideUnhideSelfFail = (message) => {
  return {
    type: actions.HIDE_UNHIDE_SELF_VIDEO_FAIL,
    message: message,
  };
};

// onSuccess: called after HideUnHideVideo answered _01
const hideUnhideSelfMainApi = (navigate, t, data, check, onSuccess = null) => {
  return (dispatch) => {
    dispatch(hideUnhideSelfInit());
    let form = new FormData();
    form.append("RequestMethod", hideUnHideVideoSelf.RequestMethod);
    form.append("RequestData", JSON.stringify(data));
    axiosInstance
      .post(meetingApi, form)
      .then(async (response) => {
        if (response.data.responseCode === 417) {
          await dispatch(RefreshToken(navigate, t));
          dispatch(hideUnhideSelfMainApi(navigate, t, data, check, onSuccess));
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_HideUnHideVideo_01".toLowerCase(),
                )
            ) {
              localStorage.setItem("isWebCamEnabled", data.HideVideo);

              // await dispatch(setVideoControlHost(data.HideVideo));

              await dispatch(
                hideUnhideSelfSuccess(
                  response.data.responseResult,
                  // "
                  t(""),
                ),
              );
              onSuccess?.();
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_HideUnHideVideo_02".toLowerCase(),
                )
            ) {
              await dispatch(hideUnhideSelfFail(t("Invalid-request-data-2")));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_HideUnHideVideo_03".toLowerCase(),
                )
            ) {
              localStorage.setItem("isWebCamEnabled", false);
              await dispatch(setVideoControlHost(false));

              await dispatch(hideUnhideSelfFail(t("Something-went-wrong")));
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Meeting_MeetingServiceManager_HideUnHideVideo_04".toLowerCase(),
                )
            ) {
              await dispatch(setVideoControlHost(false));
              localStorage.setItem("isWebCamEnabled", false);
              await dispatch(hideUnhideSelfFail(t("UnSuccessful")));
            }
          } else {
            await dispatch(hideUnhideSelfFail(t("Something-went-wrong")));
          }
        } else {
          await dispatch(hideUnhideSelfFail(t("Something-went-wrong")));
        }
      })
      .catch((response) => {
        logVideoError("hideUnhideSelfMainApi", "request or response handling failed", response);
        dispatch(hideUnhideSelfFail(t("Something-went-wrong")));
      });
  };
};

const muteUnMuteByHost = (response) => {
  return {
    type: actions.MUTE_UNMUTE_PARTICIPANT_OR_GUEST,
    response: response,
  };
};

const hideUnHideVideoByHost = (response) => {
  return {
    type: actions.HIDE_UNHIDE_VIDEO_BY_HOST,
    response: response,
  };
};
const setVideoCameraGuest = (response) => {
  return {
    type: actions.SET_MQTT_VIDEO_CAMERA_GUEST,
    response: response,
  };
};
const setVoiceControleGuest = (response) => {
  return {
    type: actions.SET_MQTT_VOICE_CONTROLE_GUEST,
    response: response,
  };
};
const setVoiceControleGuestForAllbyHost = (flag, response) => {
  return {
    type: actions.SET_MQTT_VOICE_CONTROLE_GUEST_FOR_ALL_BY_HOST,
    flag: flag,
    response: response,
  };
};
const getVideoCallParticipantGuestInit = () => {
  return {
    type: actions.GET_VIDEO_PARTICIPANTS_FOR_GUEST_INIT,
  };
};

const getVideoCallParticipantGuestSuccess = (response, message, flag) => {
  return {
    type: actions.GET_VIDEO_PARTICIPANTS_FOR_GUEST_SUCCESS,
    response: response,
    message: message,
    flag: flag,
  };
};

// AUTO_TRANSFER_HOST_TO_PARTICIPANT_NOTIFY: mark the new host in the guest's list
const setGuestVideoHostByGuid = (guid) => {
  return {
    type: actions.SET_GUEST_VIDEO_HOST_BY_GUID,
    payload: guid,
  };
};

// HOST_TRANSFERRED_NOTIFICATION carries only the new host's userID: mark that row in the guest's list
const setGuestVideoHostByUserID = (userID) => {
  return {
    type: actions.SET_GUEST_VIDEO_HOST_BY_USERID,
    payload: userID,
  };
};

const getVideoCallParticipantGuestFail = (message) => {
  return {
    type: actions.GET_VIDEO_PARTICIPANTS_FOR_GUEST_FAIL,
    message: message,
  };
};

// Last GetVideoCallParticipants request per room: the same room is not requested again within this window
// (a double MQTT, a re-mount or two triggers for one event must still hit the API once)
const GUEST_PARTICIPANTS_DEDUPE_MS = 2000;
const recentGuestParticipantsRequests = new Map();

const getVideoCallParticipantsGuestMainApi = (
  Data,
  navigate,
  t,
  isRetry = false,
) => {
  return (dispatch) => {
    if (!isRetry) {
      const roomKey = String(Data?.RoomID);
      const now = Date.now();
      const last = recentGuestParticipantsRequests.get(roomKey);
      if (last && now - last < GUEST_PARTICIPANTS_DEDUPE_MS) {
        return;
      }
      recentGuestParticipantsRequests.set(roomKey, now);
    }
    dispatch(getVideoCallParticipantGuestInit());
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
          dispatch(getVideoCallParticipantsGuestMainApi(Data, navigate, t, true));
        } else if (response.data.responseCode === 200) {
          if (response.data.responseResult.isExecuted === true) {
            if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Video_VideoServiceManager_GetVideoCallParticipants_01".toLowerCase(),
                )
            ) {
              function saveCurrentMeetingHost(data) {
                // Filter the data to get only participants where isHost is true
                const hosts = data
                  .filter((participant) => participant.isHost)
                  .map(({ guid, userID }) => ({ guid, userID }));

                // Save the result in session storage with the key 'currentmeetingHost'
                sessionStorage.setItem(
                  "currentmeetingHost",
                  JSON.stringify(hosts),
                );
              }
              saveCurrentMeetingHost(
                response.data.responseResult.participantList,
              );
              await dispatch(
                getVideoCallParticipantGuestSuccess(
                  response.data.responseResult.participantList,
                  "",
                  1,
                ),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Video_VideoServiceManager_GetVideoCallParticipants_02".toLowerCase(),
                )
            ) {
              await dispatch(
                getVideoCallParticipantGuestFail(t("No-record-found")),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Video_VideoServiceManager_GetVideoCallParticipants_03".toLowerCase(),
                )
            ) {
              await dispatch(
                getVideoCallParticipantGuestFail(t("UnSuccessful")),
              );
            } else if (
              response.data.responseResult.responseMessage
                .toLowerCase()
                .includes(
                  "Video_VideoServiceManager_GetVideoCallParticipants_04".toLowerCase(),
                )
            ) {
              await dispatch(
                getVideoCallParticipantGuestFail(t("Something-went-wrong")),
              );
            }
          } else {
            await dispatch(
              getVideoCallParticipantGuestFail(t("Something-went-wrong")),
            );
          }
        } else {
          await dispatch(
            getVideoCallParticipantGuestFail(t("Something-went-wrong")),
          );
        }
      })
      .catch((response) => {
        logVideoError("getVideoCallParticipantsGuestMainApi", "request or response handling failed", response);
        dispatch(getVideoCallParticipantGuestFail(t("Something-went-wrong")));
      });
  };
};

const getValidateString = (response) => {
  return {
    type: actions.GET_VALIDATE_STRING_DATA,
    response: response,
  };
};

const raisedUnRaisedParticipantsGuest = (response) => {
  return {
    type: actions.RAISE_UNRAISED_PARTICIPANTS_GUEST,
    response: response,
  };
};

const hideUnHideVideoParticipantsorGuest = (response) => {
  return {
    type: actions.HIDE_UNHIDE_VIDEO_PARTICIPANTS_GUEST,
    response: response,
  };
};

const muteUnMuteParticipantsorGuest = (response) => {
  return {
    type: actions.MUTE_UNMUTE_PARTICIPANTS_GUEST,
    response: response,
  };
};
const muteUnMuteParticipantsorGuestbyHost = (response) => {
  return {
    type: actions.MUTE_UNMUTE_PARTICIPANTS_GUEST_BY_HOST,
    response: response,
  };
};

const participantHideUnhideVideo = (response) => {
  return {
    type: actions.PARTICIPANT_HIDEUNHIDE_VIDEO,
    payload: response,
  };
};

const clearGuestVideoReducerResponseMessage = () => {
  return {
    type: actions.CLEAR_RESPONSEMESSAGE_GUESTREDUCER,
  };
};
export {
  clearGuestVideoReducerResponseMessage,
  getMeetingGuestVideoMainApi,
  validateEncryptGuestVideoMainApi,
  joinGuestVideoMainApi,
  setClientGuest,
  ClearResponseMessageGuest,
  admitGuestUserRequest,
  admitRejectAttendeeMainApi,
  guestVideoNavigationScreen,
  raiseUnRaisedHandMainApi,
  transferMeetingHostMainApi,
  removeParticipantMeetingMainApi,
  joinPresentationRequestMainApi,
  joinPresentationOrOpenWaitingRoom,
  admitRejectPresentationAttendeeMainApi,
  removeParticipantFromPresentationMainApi,
  setAdmittedParticipant,
  guestLeaveMeetingVideoApi,
  leavePresenterViewGuestMainApi,
  getGuestMeetingLeaveData,
  getGuestPresentationWaitingLeaveData,
  leaveMeetingVideoWaitingRoomGuestMainApi,
  leavePresentationWaitingRoomGuestMainApi,
  removeParticipantFromVideo,
  muteUnMuteSelfMainApi,
  hideUnhideSelfMainApi,
  muteUnMuteByHost,
  hideUnHideVideoByHost,
  setVideoCameraGuest,
  setVoiceControleGuest,
  getVideoCallParticipantsGuestMainApi,
  getValidateString,
  raisedUnRaisedParticipantsGuest,
  hideUnHideVideoParticipantsorGuest,
  muteUnMuteParticipantsorGuest,
  participantHideUnhideVideo,
  getVideoCallParticipantGuestSuccess,
  makeStreamStop,
  muteUnMuteParticipantsorGuestbyHost,
  setVoiceControleGuestForAllbyHost,
  transferMeetingHostSuccess,
  setGuestVideoHostByGuid,
  setGuestVideoHostByUserID,
  guestEmptySession,
  guestHostEmailUpdated,
  joinPresenterViewGuestMainApi,
};
