import * as actions from "../action_types";
import { removeParticipantByGuid } from "../../commen/functions/regex";

const initialState = {
  Loading: false,
  ResponseMessage: "",
  guestVideoData: null,
  validateData: null,
  joinGuestData: null,
  guestClient: null,
  admitRejectData: null,
  admitGuestUserRequestData: null,
  guestVideoNavigationData: 1,
  raiseUnRaiseData: null,
  transferMeetingData: null,
  removeParticipantMeetingData: null,
  participantNameDataAccept: [],
  guestLeaveMeetingList: [],
  guestLeaveVideoMeetingData: null,
  removeGuestParticipantUser: null,
  muteUnMuteSelfData: null,
  hideUnhideSelfVideo: null,
  muteUmMuteByHost: null,
  hideunHideByHost: null,
  videoCameraGuest: false,
  voiceControle: false,
  getAllParticipantGuest: null,
  validateStringData: null,
  raiseUnRaisedParticipantorGuest: null,
  hideUnHideParticpantorGuest: null,
  muteUnMuteParticpantorGuest: null,
  setStreamStop: false,
  setStreamTypeForNavigate: 0,
  muteUnMuteParticpantorGuestByHost: false,
  voiceControleForAllByHost: false,
  voiceControleForAllByHostFlag: false,
  hostTransferFlag: false,
  // true when EMPTY_SESSION_FOR_GUEST arrives; the guest header consumes it and leaves
  emptySessionForGuest: false,
  errorSeverity: null, // Added errorSeverity to initialState

  // CR(0012249) — Presentation waiting-room / admit-reject / remove flow
  joinPresentationRequestData: null,
  // true while JoinPresentationRequest is in flight (locks the end-call icon)
  joinPresentationRequestPending: false,
  admitRejectPresentationData: null,
  removeParticipantPresentationData: null,
};

const GuestVideoReducer = (state = initialState, action) => {
  switch (action.type) {
    case actions.GET_MEETING_GUEST_URL_INIT: {
      return {
        ...state,
        Loading: false,
      };
    }

    case actions.GET_MEETING_GUEST_URL_SUCCESS: {
      return {
        ...state,
        Loading: false,
        guestVideoData: action.response,
        ResponseMessage: action.message,
        errorSeverity: "success", // Added
      };
    }

    case actions.GET_MEETING_GUEST_URL_FAIL: {
      return {
        ...state,
        Loading: false,
        guestVideoData: null,
        ResponseMessage: action.message,
        errorSeverity: "error", // Added
      };
    }

    case actions.VALIDATE_ENCRYPT_STRING_GUEST_VIDEO_INIT: {
      return {
        ...state,
        Loading: false,
      };
    }

    case actions.VALIDATE_ENCRYPT_STRING_GUEST_VIDEO_SUCCESS: {
      return {
        ...state,
        Loading: false,
        validateData: action.response,
        ResponseMessage: action.message,
        errorSeverity: "success", // Added
      };
    }

    case actions.VALIDATE_ENCRYPT_STRING_GUEST_VIDEO_FAIL: {
      return {
        ...state,
        Loading: false,
        validateData: null,
        ResponseMessage: action.message,
        errorSeverity: "error", // Added
      };
    }

    case actions.JOIN_GUEST_VIDEO_INIT: {
      return {
        ...state,
        Loading: false,
      };
    }

    case actions.JOIN_GUEST_VIDEO_SUCCESS: {
      return {
        ...state,
        Loading: false,
        joinGuestData: action.response,
        ResponseMessage: action.message,
        errorSeverity: "success", // Added
      };
    }

    case actions.JOIN_GUEST_VIDEO_FAIL: {
      return {
        ...state,
        Loading: false,
        joinGuestData: null,
        ResponseMessage: action.message,
        errorSeverity: "error", // Added
      };
    }

    case actions.SET_MQTT_GUEST: {
      return {
        ...state,
        guestClient: action.response,
      };
    }

    case actions.ADMIT_REJECT_ATTENDEE_INIT: {
      return {
        ...state,
        Loading: false,
      };
    }

    case actions.ADMIT_REJECT_ATTENDEE_SUCCESS: {
      return {
        ...state,
        Loading: false,
        admitRejectData: action.response,
        ResponseMessage: action.message,
        errorSeverity: "success", // Added
      };
    }

    case actions.ADMIT_REJECT_ATTENDEE_FAIL: {
      return {
        ...state,
        Loading: false,
        admitRejectData: null,
        ResponseMessage: action.message,
        errorSeverity: "error", // Added
      };
    }

    case actions.CLEAR_GUEST_MEETING_MESSAGES: {
      return {
        ...state,
        ResponseMessage: "",
        errorSeverity: null, // Also clear errorSeverity
      };
    }

    case actions.ADMIT_GUEST_USER_REQUEST: {
      return {
        ...state,
        admitGuestUserRequestData: action.response,
      };
    }

    case actions.GUEST_VIDEO_SCREEN_NAVIGATION: {
      // sessionStorage.setItem("viewState", action.response);
      return {
        ...state,
        guestVideoNavigationData: action.response,
      };
    }

    case actions.GUEST_VIDEO_STREAM_STOP: {
      // sessionStorage.setItem("viewState", action.response);
      return {
        ...state,
        setStreamTypeForNavigate: action.flag,
        setStreamStop: action.response,
      };
    }

    case actions.RAISE_UNRAISED_HAND_INIT: {
      return {
        ...state,
        Loading: false,
      };
    }

    case actions.RAISE_UNRAISED_HAND_SUCCESS: {
      return {
        ...state,
        Loading: false,
        raiseUnRaiseData: action.response,
        ResponseMessage: action.message,
        errorSeverity: "success", // Added
      };
    }

    case actions.RAISE_UNRAISED_HAND_FAIL: {
      return {
        ...state,
        Loading: false,
        raiseUnRaiseData: null,
        ResponseMessage: action.message,
        errorSeverity: "error", // Added
      };
    }

    case actions.REMOVE_PARTICIPANT_FROM_MEETING_INIT: {
      return {
        ...state,
        Loading: false,
      };
    }
    // A new host was assigned: later JoinGuestVideo requests must carry that host's email
    case actions.GUEST_HOST_EMAIL_UPDATED: {
      if (!state.validateStringData || !action.response) return state;
      return {
        ...state,
        validateStringData: {
          ...state.validateStringData,
          hostEmail: action.response,
        },
      };
    }

    case actions.GUEST_EMPTY_SESSION: {
      return {
        ...state,
        emptySessionForGuest: action.response,
      };
    }
    case actions.TRANSFER_MEETING_HOST_SUCCESS: {
      return {
        ...state,
        hostTransferFlag: action.response,
        errorSeverity: "success",
      };
    }

    case actions.REMOVE_PARTICIPANT_FROM_MEETING_SUCCESS: {
      return {
        ...state,
        Loading: false,
        removeParticipantMeetingData: action.response,
        ResponseMessage: action.message,
        errorSeverity: "success", // Added
      };
    }

    case actions.REMOVE_PARTICIPANT_FROM_MEETING_FAIL: {
      return {
        ...state,
        Loading: false,
        removeParticipantMeetingData: null,
        ResponseMessage: action.message,
        errorSeverity: "error", // Added
      };
    }

    // CR(0012249) — Presentation waiting-room / admit-reject / remove flow
    case actions.JOIN_PRESENTATION_REQUEST_INIT: {
      return {
        ...state,
        Loading: false,
        joinPresentationRequestPending: true,
      };
    }

    case actions.JOIN_PRESENTATION_REQUEST_SUCCESS: {
      return {
        ...state,
        Loading: false,
        joinPresentationRequestPending: false,
        joinPresentationRequestData: action.response,
        ResponseMessage: action.message,
        errorSeverity: "success",
      };
    }

    case actions.JOIN_PRESENTATION_REQUEST_FAIL: {
      return {
        ...state,
        Loading: false,
        joinPresentationRequestPending: false,
        joinPresentationRequestData: null,
        ResponseMessage: action.message,
        errorSeverity: "error",
      };
    }

    case actions.ADMIT_REJECT_PRESENTATION_ATTENDEE_INIT: {
      return {
        ...state,
        Loading: false,
      };
    }

    case actions.ADMIT_REJECT_PRESENTATION_ATTENDEE_SUCCESS: {
      return {
        ...state,
        Loading: false,
        admitRejectPresentationData: action.response,
        ResponseMessage: action.message,
        errorSeverity: "success",
      };
    }

    case actions.ADMIT_REJECT_PRESENTATION_ATTENDEE_FAIL: {
      return {
        ...state,
        Loading: false,
        admitRejectPresentationData: null,
        ResponseMessage: action.message,
        errorSeverity: "error",
      };
    }

    case actions.REMOVE_PARTICIPANT_FROM_PRESENTATION_INIT: {
      return {
        ...state,
        Loading: false,
      };
    }

    case actions.REMOVE_PARTICIPANT_FROM_PRESENTATION_SUCCESS: {
      return {
        ...state,
        Loading: false,
        removeParticipantPresentationData: action.response,
        ResponseMessage: action.message,
        errorSeverity: "success",
      };
    }

    case actions.REMOVE_PARTICIPANT_FROM_PRESENTATION_FAIL: {
      return {
        ...state,
        Loading: false,
        removeParticipantPresentationData: null,
        ResponseMessage: action.message,
        errorSeverity: "error",
      };
    }

    case actions.GUEST_VIDEO_LEAVE_MEETING_INIT: {
      return {
        ...state,
        Loading: false,
      };
    }

    case actions.GUEST_VIDEO_LEAVE_MEETING_SUCCESS: {
      return {
        ...state,
        Loading: false,
        guestLeaveVideoMeetingData: action.response,
        ResponseMessage: action.message,
        errorSeverity: "success", // Added
      };
    }

    case actions.GUEST_VIDEO_LEAVE_MEETING_FAIL: {
      return {
        ...state,
        Loading: false,
        guestLeaveVideoMeetingData: null,
        ResponseMessage: action.message,
        errorSeverity: "error", // Added
      };
    }

    case actions.MUTE_UNMUTE_SELF_INIT: {
      return {
        ...state,
        Loading: false,
      };
    }

    case actions.MUTE_UNMUTE_SELF_SUCCESS: {
      return {
        ...state,
        Loading: false,
        muteUnMuteSelfData: action.response,
        ResponseMessage: action.message,
        errorSeverity: "success", // Added
      };
    }

    case actions.MUTE_UNMUTE_SELF_FAIL: {
      return {
        ...state,
        Loading: false,
        muteUnMuteSelfData: null,
        ResponseMessage: action.message,
        errorSeverity: "error", // Added
      };
    }

    case actions.REMOVE_PARTICIPANTS_FROM_VIDEO: {
      // Filter out participants whose UID is included in the payload array

      const participantsFilterization = state.participantNameDataAccept.filter(
        (participant) => participant.UID !== action.response,
      );

      return {
        ...state,
        participantNameDataAccept: participantsFilterization,
      };
    }

    case actions.MUTE_UNMUTE_PARTICIPANT_OR_GUEST: {
      return {
        ...state,
        muteUmMuteByHost: action.response,
      };
    }

    case actions.HIDE_UNHIDE_VIDEO_BY_HOST: {
      return {
        ...state,
        hideunHideByHost: action.response,
      };
    }

    case actions.HIDE_UNHIDE_SELF_VIDEO_INIT: {
      return {
        ...state,
        Loading: false,
      };
    }

    case actions.HIDE_UNHIDE_SELF_VIDEO_SUCCESS: {
      return {
        ...state,
        Loading: false,
        hideUnhideSelfVideo: action.response,
        ResponseMessage: action.message,
        errorSeverity: "success", // Added
      };
    }

    case actions.HIDE_UNHIDE_SELF_VIDEO_FAIL: {
      return {
        ...state,
        Loading: false,
        hideUnhideSelfVideo: null,
        ResponseMessage: action.message,
        errorSeverity: "error", // Added
      };
    }

    case actions.GET_VIDEO_PARTICIPANTS_FOR_GUEST_INIT: {
      return {
        ...state,
        Loading: false,
      };
    }

    case actions.GET_VIDEO_PARTICIPANTS_FOR_GUEST_SUCCESS: {
      let data = [];
      // The list is null after a failed fetch, so guard before spreading
      const existingParticipants = Array.isArray(state.getAllParticipantGuest)
        ? state.getAllParticipantGuest
        : [];
      if (action.flag === 2) {
        // Accepts one participant or an array; replaces entries with the same guid
        const incoming = (
          Array.isArray(action.response) ? action.response : [action.response]
        ).filter(Boolean);
        const incomingGuids = new Set(incoming.map((p) => p.guid));
        data = [
          ...existingParticipants.filter((p) => !incomingGuids.has(p.guid)),
          ...incoming,
        ];
      } else if (action.flag === 3) {
        data = removeParticipantByGuid(
          [...existingParticipants],
          action.response,
        );
      } else {
        data = action.response;
      }

      return {
        ...state,
        Loading: false,
        getAllParticipantGuest: data,
        ResponseMessage: action.message,
        errorSeverity: "success", // Added
      };
    }

    case actions.SET_GUEST_VIDEO_HOST_BY_GUID: {
      // Only the new host keeps isHost; everyone else loses it
      if (!Array.isArray(state.getAllParticipantGuest)) return state;
      return {
        ...state,
        getAllParticipantGuest: state.getAllParticipantGuest.map((p) => ({
          ...p,
          isHost: p.guid === action.payload,
        })),
      };
    }

    case actions.SET_GUEST_VIDEO_HOST_BY_USERID: {
      // Guests have userID 0 and cannot be transferred to; leave the list alone when the new host is not in it
      const newHostID = Number(action.payload);
      if (
        !Array.isArray(state.getAllParticipantGuest) ||
        !(newHostID > 0) ||
        !state.getAllParticipantGuest.some(
          (p) => Number(p.userID) === newHostID,
        )
      ) {
        return state;
      }
      return {
        ...state,
        getAllParticipantGuest: state.getAllParticipantGuest.map((p) => ({
          ...p,
          isHost: Number(p.userID) === newHostID,
        })),
      };
    }

    case actions.GET_VIDEO_PARTICIPANTS_FOR_GUEST_FAIL: {
      return {
        ...state,
        Loading: false,
        getAllParticipantGuest: null,
        ResponseMessage: action.message,
        errorSeverity: "error", // Added
      };
    }

    case actions.PARTICIPANT_HIDEUNHIDE_VIDEO: {
      // Safely handle null `getAllParticipantGuest`
      const updatedParticipants =
        state.getAllParticipantGuest?.participantList?.map((participant) =>
          participant.guid === action.payload.uid
            ? { ...participant, isVideoHidden: action.payload.isVideoHidden }
            : participant,
        ) || [];

      return {
        ...state,
        getAllParticipantGuest: state.getAllParticipantGuest
          ? {
              ...state.getAllParticipantGuest,
              participantList: updatedParticipants,
            }
          : {
              participantList: updatedParticipants,
            },
      };
    }

    case actions.SET_MQTT_VIDEO_CAMERA_GUEST: {
      return {
        ...state,
        videoCameraGuest: action.response,
      };
    }
    case actions.SET_MQTT_VOICE_CONTROLE_GUEST: {
      return {
        ...state,
        voiceControle: action.response,
      };
    }
    case actions.SET_MQTT_VOICE_CONTROLE_GUEST_FOR_ALL_BY_HOST: {
      return {
        ...state,
        voiceControleForAllByHost: action.response,
        voiceControleForAllByHostFlag: action.flag,
      };
    }

    // to get validate room Id from Validate String
    case actions.GET_VALIDATE_STRING_DATA: {
      return {
        ...state,
        validateStringData: action.response,
      };
    }

    case actions.RAISE_UNRAISED_PARTICIPANTS_GUEST: {
      return {
        ...state,
        raiseUnRaisedParticipantorGuest: action.response,
      };
    }

    case actions.HIDE_UNHIDE_VIDEO_PARTICIPANTS_GUEST: {
      return {
        ...state,
        hideUnHideParticpantorGuest: action.response,
      };
    }

    case actions.MUTE_UNMUTE_PARTICIPANTS_GUEST: {
      return {
        ...state,
        muteUnMuteParticpantorGuest: action.response,
      };
    }
    case actions.MUTE_UNMUTE_PARTICIPANTS_GUEST_BY_HOST: {
      return {
        ...state,
        muteUnMuteParticpantorGuestByHost: action.response,
      };
    }
    case actions.CLEAR_RESPONSEMESSAGE_GUESTREDUCER:
      return {
        ...state,
        ResponseMessage: "",
        errorSeverity: null, // Also clear errorSeverity
      };
    default:
      return { ...state };
  }
};

export default GuestVideoReducer;
