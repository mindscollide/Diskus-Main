import * as actions from "../action_types";

/**
 * Collapse duplicate participants so the same person can never appear twice in
 * the participant list. Identity = userID for real users (the stable per-person
 * key), falling back to guid for guests (userID 0/null). Entries are merged so
 * the host flag and latest fields are preserved. This makes the list idempotent
 * against duplicate MQTT delivery, backend re-publish, and the same user joining
 * with a different guid (e.g. the host appearing twice).
 */
const dedupeParticipants = (list) => {
  const map = new Map();
  (Array.isArray(list) ? list : []).forEach((p) => {
    if (!p) return;
    const hasUserId =
      p.userID !== undefined && p.userID !== null && Number(p.userID) !== 0;
    const key = hasUserId ? `u:${Number(p.userID)}` : `g:${String(p.guid)}`;
    const existing = map.get(key);
    map.set(
      key,
      existing ? { ...existing, ...p, isHost: existing.isHost || p.isHost } : p,
    );
  });
  return Array.from(map.values());
};

// Presentation roster helpers (presentationParticipantsList is `[]` until first fill).
const getPresentationRoster = (state) =>
  Array.isArray(state.presentationParticipantsList?.participantList)
    ? state.presentationParticipantsList.participantList
    : [];

const withPresentationRoster = (state, participantList) => ({
  ...(typeof state.presentationParticipantsList === "object" &&
  !Array.isArray(state.presentationParticipantsList)
    ? state.presentationParticipantsList
    : {}),
  participantList,
});

// True when roster row `p` is the person identified by `target` (guid or userID).
const isSamePresentationUser = (p, target) =>
  (p.guid && target?.guid && String(p.guid) === String(target.guid)) ||
  (p.userID && target?.userID && Number(p.userID) === Number(target.userID));

// A guid is "<hex>_<userID>". A user gets a different guid at request time
// and at join time, so a mute/hide MQTT's uid may not equal the roster row's
// guid; match on guid first, then on the userID the uid ends with.
const rosterRowMatchesUid = (p, uid) => {
  if (!uid) return false;
  if (p.guid === uid) return true;
  const s = String(uid);
  const i = s.lastIndexOf("_");
  return i >= 0 && p.userID != null && String(p.userID) === s.slice(i + 1);
};

// Backend ids grow with each join, so the higher id is the newer row.
const rowIdOf = (p) => Number(p?.videoCallParticipantsID || 0);

const initialState = {
  VideoChatPanel: false,
  ContactVideoFlag: false,
  RecentVideoFlag: false,
  VideoChatSearchFlag: false,
  VideoCallOTOFlag: false,
  EndVideoCallFlag: false,
  VideoCallGroupFlag: false,
  VideoCallNormalScreenFlag: false,
  VideoCallMinimizeScreenFlag: false,
  VideoCallMaximizeScreenFlag: false,
  VideoCallNormalHeaderFlag: false,
  VideoCallMinimizeHeaderFlag: false,
  VideoCallMaximizeHeaderFlag: false,
  VideoIncomingCallFlag: false,
  VideoChatNormalFlag: false,
  VideoAgendaNormalFlag: false,
  VideoMinutesMeetingNormalFlag: false,
  VideoOutgoingCallFlag: false,
  VideoMultipleCallFlag: false,
  VideoChatOpenFlag: false,
  VideoAgendaOpenFlag: false,
  VideoMinutesOpenFlag: false,
  MaximizeVideoFlag: false,
  MinimizeVideoFlag: false,
  NormalizeVideoFlag: false,
  IncomingVideoCallFlag: false,
  LeaveCallModalFlag: false,
  ParticipantPopupFlag: false,
  MinimizeParticipantPopupFlag: false,
  VideoChatMessagesFlag: false,
  ShowGuestPopup: false,
  participantWaitinglistBox: false,
  participantWaitingList: [],
  guestLeaveMeetingList: [],
  participantNameDataAccept: [],
  muteUnmuteSelf: [],
  raiseUnRaisedParticipant: [],
  hideUndieParticipantList: [],
  muteUnMuteParticipant: [],
  hideUnHideParticipantorGuest: [],
  getNewParticipantsMeetingJoin: [],
  getJoinMeetingParticipantorHostrequest: null,
  MaximizeHostVideoFlag: false,
  NormalHostVideoFlag: false,
  maximizeParticipantVideoFlag: false,
  // CR(0012249) — see PRESENTATION_JOIN_FLOW_FLAG in action_types.js.
  // Kept default false so every existing meeting-video read/dispatch of
  // maximizeParticipantVideoFlag etc. is unaffected until something
  // explicitly opts into presentation mode.
  isPresentationJoinFlow: false,
  // CR(0012249) — see action_types.js ACTIVE_PRESENTATION_MEETING_ID for
  // why this is separate from presenterViewFlag.
  activePresentationMeetingID: null,
  normalParticipantVideoFlag: false,
  maxParticipantVideoDeniedFlag: false,
  maxParticipantVideoRemovedFlag: false,
  participantRemovedFromVideobyHost: false,
  participantLeaveCallForJoinNonMeetingCall: false,
  getVideoParticpantListandWaitingList: [], // Active participants list
  waitingParticipantsList: [],
  participantVideoNavigationData: 1,
  videoControlHost: false,
  audioControlHost: false,
  videoControlForParticipant: false,
  audioControlForParticipant: false,
  raisedUnRaisedParticipant: false,
  getParticipantsVideoUrl: null,
  checkHostNow: null,
  makeHostNow: null,
  isMicEnabled: true,
  isWebCamEnabled: true,
  isAudioGlobalStream: false,
  isVideoGlobalStream: false,
  allNavigatorVideoStream: 0,
  isVideoCallActive: null,
  getAllParticipantMain: [],
  participantsVisible: false,
  leaveMeetingOnLogoutResponse: false,
  leaveMeetingVideoOnLogoutResponse: false,
  makeParticipantAsHost: false,
  makeParticipantAsHostData: [],
  nonMeetingVideo: false,
  endMeetingStatusForQuickMeetingVideoFlag: false,
  endMeetingStatusForQuickMeetingModalFlag: false,
  leaveMeetingOnEndStatusMqttFlag: false,
  leaveMeetingVideoOnEndStatusMqttFlag: false,
  enableDisableVideoState: false,
  participantEnableVideoState: false,
  disableBeforeJoinZoom: true,
  presenterMeetingId: 0,
  presenterViewFlag: false,
  presenterViewHostFlag: false,
  presenterViewJoinFlag: false,
  presenterOpenView: [],
  presenterViewStart: null,
  presenterViewStop: null,
  joinPresenterView: null,
  leavePresenterView: null,
  meetingStoppedByPresenter: false,
  presenterStartedFlag: false,
  presenterStartPending: false,
  presenterParticipantAlreadyInMeetingVideo: false,
  // Who is presenting ({ guid, userID }): the "(Host)" label of a presentation list, not the meeting-video host
  presentationPresenter: null,
  newJoinPresenterParticipant: [],
  leavePresenterParticipant: [],
  closeVideoStreamForParticipant: false,
  leavePresenterOrJoinOtherCalls: false,
  accpetAccessOfHostTransfer: false,
  unansweredFlagForOneToOneCall: false,
  inCallParticipantList: [],
  pendingCallParticipantList: [],
  stopScreenShareOnPresenter: false,
  isScreenShare: null,
  globallyScreenShare: false,
  errorSeverity: null, // Added errorSeverity to initialState
  notifyParticipantHostIsTransfer: false,
  presentationParticipantsList: [],
  raisedHandGuids: {},
  // startOrStopPresenter: false,

  // CR(0012249) — Presentation waiting-room MQTT signals (raw payload
  // capture only; UI wiring comes in a later step).
  presentationWaitingParticipantsList: [],
  presentationJoinApprovedData: null,
  presentationJoinRejectedData: null,
  presentationNewParticipantsJoinedData: null,
  removedFromPresentationToWaitingRoomData: null,
  participantRemovedFromPresentationData: null,
  presentationStoppedData: null,
};

const videoFeatureReducer = (state = initialState, action) => {
  switch (action.type) {
    case actions.ACCEPT_AND_REMOVE_PARTICIPANTS: {
      const { payload } = action;
      console.log("REDUCER - Payload received:", payload);
      // Check each participant
      state.waitingParticipantsList.forEach((participant) => {
        const shouldRemove = payload.some((p) => {
          const guidMatch = String(p.guid) === String(participant.guid);
          return guidMatch;
        });
      });

      const filteredParticipants = state.waitingParticipantsList.filter(
        (participant) =>
          !payload.some(
            (p) =>
              String(p.guid) === String(participant.guid) &&
              (!p.meetingID ||
                !participant.meetingID ||
                Number(p.meetingID) === Number(participant.meetingID)),
          ),
      );

      return {
        ...state,
        waitingParticipantsList: filteredParticipants,
      };
    }
    case actions.PRESENTATION_ACCEPT_AND_REMOVE_PARTICIPANTS: {
      const { payload } = action;
      const filteredPresentationParticipants =
        state.presentationWaitingParticipantsList.filter(
          (participant) =>
            !payload.some(
              (p) =>
                String(p.guid) === String(participant.guid) &&
                (!p.meetingID ||
                  !participant.meetingID ||
                  Number(p.meetingID) === Number(participant.meetingID)),
            ),
        );

      // A rejected requester was added to the roster on JOINED (request time);
      // drop them so they don't show as a participant after the deny.
      const roster = getPresentationRoster(state);
      return {
        ...state,
        presentationWaitingParticipantsList: filteredPresentationParticipants,
        ...(action.isRejected
          ? {
              presentationParticipantsList: withPresentationRoster(
                state,
                roster.filter((r) => !payload.some((p) => isSamePresentationUser(r, p))),
              ),
            }
          : {}),
      };
    }

    case actions.PARTICIPANT_JOINT_REQUESTS: {
      // Check if the SAME participant already exists in the waiting list.
      // Dedup on guid (primary identity), falling back to userID + meetingID.
      // (Previously this used `!==` on guid, so identical entries were never
      // blocked — causing duplicate waiting-list rows on repeated MQTT delivery.)
      const exists = state.waitingParticipantsList.some(
        (p) =>
          String(p.guid) === String(action.response.guid) ||
          // Guests all have userID 0, so the userID match only applies to real users
          (Number(action.response.userID) > 0 &&
            Number(p.userID) === Number(action.response.userID) &&
            Number(p.meetingID) === Number(action.response.meetingID)),
      );

      // Only add if not already present (idempotent against duplicate delivery)
      if (exists) {
        return state;
      }

      return {
        ...state,
        waitingParticipantsList: [
          ...state.waitingParticipantsList,
          action.response,
        ],
      };
    }

    case actions.SET_PARTICIPANT_NAME: {
      return {
        ...state,
        participantNameDataAccept: [
          ...state.participantNameDataAccept,
          ...action.response,
        ],
      };
    }

    case actions.GUEST_PARTICIPANT_LEAVE_VIDEO: {
      let copyState = [...state.getAllParticipantMain];
      let newData = copyState.filter(
        (videoParticipants, index) => videoParticipants.guid !== action.payload,
      );
      return {
        ...state,
        getAllParticipantMain: newData,
      };
    }

    case actions.VIDEO_PARTICIPANT_NON_GUEST_LEFT: {
      let copyState2 = [...state.waitingParticipantsList];
      let newData2 = copyState2.filter(
        (videoParticipants, index) => videoParticipants.guid !== action.payload,
      );
      let updatedList = state.getAllParticipantMain.filter(
        (guest) => guest.guid !== action.payload,
      );

      return {
        ...state,
        waitingParticipantsList: newData2,
        getAllParticipantMain: updatedList,
      };
    }

    case actions.VIDEO_CHAT_FLAG: {
      return {
        ...state,
        VideoChatPanel: action.response,
      };
    }

    case actions.CONTACT_VIDEO_FLAG: {
      return {
        ...state,
        ContactVideoFlag: action.response,
      };
    }

    case actions.RECENT_VIDEO_FLAG: {
      return {
        ...state,
        RecentVideoFlag: action.response,
      };
    }

    case actions.VIDEO_CHAT_SEARCH_FLAG: {
      return {
        ...state,
        VideoChatSearchFlag: action.response,
      };
    }

    case actions.VIDEO_CALL_OTO_FLAG: {
      return {
        ...state,
        VideoCallOTOFlag: action.response,
      };
    }

    case actions.END_VIDEO_CALL_FLAG: {
      return {
        ...state,
        EndVideoCallFlag: action.response,
      };
    }

    case actions.VIDEO_CALL_GROUP_FLAG: {
      return {
        ...state,
        VideoCallGroupFlag: action.response,
      };
    }

    case actions.VIDEO_CALL_NORMAL_SCREEN_FLAG: {
      return {
        ...state,
        VideoCallNormalScreenFlag: action.response,
      };
    }

    case actions.VIDEO_CALL_MINIMIZE_SCREEN_FLAG: {
      return {
        ...state,
        VideoCallMinimizeScreenFlag: action.response,
      };
    }

    case actions.VIDEO_CALL_MAXIMIZE_SCREEN_FLAG: {
      return {
        ...state,
        VideoCallMaximizeScreenFlag: action.response,
      };
    }

    case actions.VIDEO_CALL_NORMAL_HEADER_FLAG: {
      return {
        ...state,
        VideoCallNormalHeaderFlag: action.response,
      };
    }

    case actions.VIDEO_CALL_MINIMIZE_HEADER_FLAG: {
      return {
        ...state,
        VideoCallMinimizeHeaderFlag: action.response,
      };
    }

    case actions.VIDEO_CALL_MAXIMIZE_HEADER_FLAG: {
      return {
        ...state,
        VideoCallMaximizeHeaderFlag: action.response,
      };
    }

    case actions.CHAT_ENABLE_NORMAL_FLAG: {
      return {
        ...state,
        VideoChatNormalFlag: action.response,
      };
    }

    case actions.AGENDA_ENABLE_NORMAL_FLAG: {
      return {
        ...state,
        VideoAgendaNormalFlag: action.response,
      };
    }

    case actions.MINUTES_MEETING_ENABLE_NORMAL_FLAG: {
      return {
        ...state,
        VideoMinutesMeetingNormalFlag: action.response,
      };
    }

    case actions.VIDEO_INCOMING_CALL_MAX: {
      return {
        ...state,
        VideoIncomingCallFlag: action.response,
      };
    }

    case actions.VIDEO_OUTGOING_CALL_MAX: {
      return {
        ...state,
        VideoOutgoingCallFlag: action.response,
      };
    }

    case actions.VIDEO_MULTIPLE_CALL_MAX: {
      return {
        ...state,
        VideoMultipleCallFlag: action.response,
      };
    }

    case actions.VIDEO_MAX_CHAT_OPEN: {
      return {
        ...state,
        VideoChatOpenFlag: action.response,
      };
    }

    case actions.VIDEO_MAX_AGENDA_OPEN: {
      return {
        ...state,
        VideoAgendaOpenFlag: action.response,
      };
    }

    case actions.VIDEO_MAX_MINUTES_OPEN: {
      return {
        ...state,
        VideoMinutesOpenFlag: action.response,
      };
    }

    case actions.TOGGLE_PARTICIPANTS_VISIBILITY: {
      return {
        ...state,
        participantsVisible: action.payload,
      };
    }

    case actions.MINIMIZE_VIDEO_PANEL: {
      return {
        ...state,
        MinimizeVideoFlag: action.response,
      };
    }

    case actions.NORMALIZE_VIDEO_PANEL: {
      return {
        ...state,
        NormalizeVideoFlag: action.response,
      };
    }

    case actions.MAXIMIZE_VIDEO_PANEL: {
      return {
        ...state,
        MaximizeVideoFlag: action.response,
      };
    }

    case actions.INCOMING_VIDEO_FLAG: {
      return {
        ...state,
        IncomingVideoCallFlag: action.response,
      };
    }

    case actions.LEAVE_CALL_MODAL: {
      return {
        ...state,
        LeaveCallModalFlag: action.response,
      };
    }

    case actions.PARTICIPANT_POPUP_FLAG: {
      return {
        ...state,
        ParticipantPopupFlag: action.response,
      };
    }

    case actions.MINIMIZE_PARTICIPANT_POPUP_FLAG: {
      return {
        ...state,
        MinimizeParticipantPopupFlag: action.response,
      };
    }

    case actions.VIDEO_CHAT_MESSAGES_FLAG: {
      return {
        ...state,
        VideoChatMessagesFlag: action.response,
      };
    }

    case actions.GUEST_JOIN_POPUP: {
      return {
        ...state,
        ShowGuestPopup: action.response,
      };
    }

    case actions.PARTICIPANT_LIST_USERS: {
      console.log(
        action,
        "PARTICIPANT_LIST_USERSPARTICIPANT_LIST_USERSPARTICIPANT_LIST_USERS",
      );
      return {
        ...state,
        participantWaitinglistBox: action.response,
      };
    }

    case actions.MUTE_UNMUTE_PARTICIPANT_INIT: {
      return {
        ...state,
        Loading: false,
      };
    }

    case actions.MUTE_UNMUTE_PARTICIPANT_SUCCESS: {
      return {
        ...state,
        Loading: false,
        muteUnMuteParticipant: action.response,
        ResponseMessage: action.message,
        errorSeverity: "success", // Added
      };
    }

    case actions.MUTE_UNMUTE_PARTICIPANT_FAIL: {
      return {
        ...state,
        Loading: false,
        muteUnMuteParticipant: [],
        ResponseMessage: action.message,
        errorSeverity: "error", // Added
      };
    }

    case actions.HIDE_UNHIDE_PARTICIPANT_GUEST_VIDEO_INIT: {
      return {
        ...state,
        Loading: false,
      };
    }

    case actions.HIDE_UNHIDE_PARTICIPANT_GUEST_VIDEO_SUCCESS: {
      return {
        ...state,
        Loading: false,
        hideUnHideParticipantorGuest: action.response,
        ResponseMessage: action.message,
        errorSeverity: "success", // Added
      };
    }

    case actions.HIDE_UNHIDE_PARTICIPANT_GUEST_VIDEO_FAIL: {
      return {
        ...state,
        Loading: false,
        hideUnHideParticipantorGuest: [],
        ResponseMessage: action.message,
        errorSeverity: "error", // Added
      };
    }

    case actions.PARTICIPANT_MUTEUNMUTE_VIDEO: {
      const {
        payload,
        isforAll,
        presenterViewHostFlag,
        presenterViewFlag,
        check,
      } = action;

      const meetingHostformeetingHost = JSON.parse(
        localStorage.getItem("meetinHostInfo"),
      );

      // Ensure proper use of isForAll
      if (isforAll) {
        // Mute/Unmute all participants
        let updatedParticipantList = [];
        let participantUID = localStorage.getItem("participantUID");
        let isGuid = localStorage.getItem("isGuid");
        if (presenterViewFlag) {
          if (Object.keys(state.getAllParticipantMain).length > 0) {
            let uid = "";
            if (presenterViewHostFlag) {
              uid = meetingHostformeetingHost?.isHost ? isGuid : participantUID;
            }

            updatedParticipantList = state.getAllParticipantMain.map(
              (participant) => {
                if (participant.guid === uid) {
                  return check === 1
                    ? { ...participant, mute: true }
                    : participant;
                }

                return check === 1
                  ? { ...participant, mute: payload, hideCamera: payload }
                  : { ...participant, mute: payload };
              },
            );
          }
        } else {
          if (Object.keys(state.getAllParticipantMain).length > 0) {
            updatedParticipantList = state.getAllParticipantMain.map(
              (participant) =>
                participant.isHost
                  ? participant
                  : { ...participant, mute: payload }, // Update only non-host participants
            );
          }
        }
        return {
          ...state,
          getAllParticipantMain: updatedParticipantList,
        };
      } else {
        // Individual participant mute/unmute
        if (!payload.uid) {
          return state; // Return unchanged state if uid is not provided
        }
        const getMainMuteUnmuteParticipant = state.getAllParticipantMain.map(
          (participant) =>
            participant.guid === payload.uid
              ? { ...participant, mute: payload.isMuted }
              : participant,
        );

        const existingMuteList = Array.isArray(
          state.presentationParticipantsList?.participantList,
        )
          ? state.presentationParticipantsList.participantList
          : [];
        const updatedMuteList = existingMuteList.map((p) =>
          rosterRowMatchesUid(p, payload.uid)
            ? { ...p, mute: payload.isMuted }
            : p,
        );

        return {
          ...state,
          getAllParticipantMain: getMainMuteUnmuteParticipant,
          presentationParticipantsList: {
            ...(typeof state.presentationParticipantsList === "object" &&
            !Array.isArray(state.presentationParticipantsList)
              ? state.presentationParticipantsList
              : {}),
            participantList: updatedMuteList,
          },
        };
      }
    }

    // case actions.PARTICIPANT_RAISEDUNRAISEDHAND_VIDEO: {
    //   let { payload } = action;
    //   let updatedRaisedParticipant = state.getAllParticipantMain.map(
    //     (participantData) => {
    //       let handraisedPayload =
    //         payload.participantGuid === participantData.guid ? true : false;
    //       if (handraisedPayload) {
    //         return {
    //           ...participantData,
    //           raiseHand: payload.isHandRaised,
    //         };
    //       }
    //       return participantData;
    //     },
    //   );

    //   const existingRaiseList = Array.isArray(
    //     state.presentationParticipantsList?.participantList,
    //   )
    //     ? state.presentationParticipantsList.participantList
    //     : [];
    //   const updatedRaiseList = existingRaiseList.map((p) =>
    //     p.guid === payload.participantGuid
    //       ? { ...p, raiseHand: payload.isHandRaised }
    //       : p,
    //   );

    //   return {
    //     ...state,
    //     getAllParticipantMain: updatedRaisedParticipant,
    //     presentationParticipantsList: {
    //       ...(typeof state.presentationParticipantsList === "object" &&
    //       !Array.isArray(state.presentationParticipantsList)
    //         ? state.presentationParticipantsList
    //         : {}),
    //       participantList: updatedRaiseList,
    //     },
    //   };
    // }
    case actions.PARTICIPANT_RAISEDUNRAISEDHAND_VIDEO: {
      let { payload } = action;
      let updatedRaisedParticipant = state.getAllParticipantMain.map(
        (participantData) => {
          let handraisedPayload =
            payload.participantGuid === participantData.guid ? true : false;
          if (handraisedPayload) {
            return {
              ...participantData,
              raiseHand: payload.isHandRaised,
            };
          }
          return participantData;
        },
      );

      const existingRaiseList = Array.isArray(
        state.presentationParticipantsList?.participantList,
      )
        ? state.presentationParticipantsList.participantList
        : [];
      const updatedRaiseList = existingRaiseList.map((p) =>
        p.guid === payload.participantGuid
          ? { ...p, raiseHand: payload.isHandRaised }
          : p,
      );

      return {
        ...state,
        getAllParticipantMain: updatedRaisedParticipant,
        raisedHandGuids: {
          ...state.raisedHandGuids,
          [payload.participantGuid]: payload.isHandRaised,
        },
        presentationParticipantsList: {
          ...(typeof state.presentationParticipantsList === "object" &&
          !Array.isArray(state.presentationParticipantsList)
            ? state.presentationParticipantsList
            : {}),
          participantList: updatedRaiseList,
        },
      };
    }

    // raisedHandGuids only ever gets entries merged in above — nothing
    // cleared it back out when a call ended, so a hand raised in one
    // group call stayed "raised" for that participant's guid in every
    // meeting/presentation joined afterward in the same session. Dispatch
    // this on call-end/leave to start the next call clean.
    case actions.RESET_RAISED_HAND_GUIDS: {
      return {
        ...state,
        raisedHandGuids: {},
      };
    }
    case actions.PARTICIPANT_HIDEUNHIDE_VIDEO: {
      let { payload } = action;

      let updateParticipantHideUnHide = state.getAllParticipantMain.map(
        (hideUnHideParticipant) => {
          let hideUnHideVideoPayload =
            payload.uid === hideUnHideParticipant.guid ? true : false;

          if (hideUnHideVideoPayload) {
            return {
              ...hideUnHideParticipant,
              hideCamera: payload.isVideoHidden,
            };
          }
          return hideUnHideParticipant;
        },
      );

      const existingHideList = Array.isArray(
        state.presentationParticipantsList?.participantList,
      )
        ? state.presentationParticipantsList.participantList
        : [];
      const updatedHideList = existingHideList.map((p) =>
        rosterRowMatchesUid(p, payload.uid)
          ? { ...p, hideCamera: payload.isVideoHidden }
          : p,
      );

      return {
        ...state,
        getAllParticipantMain: updateParticipantHideUnHide,
        presentationParticipantsList: {
          ...(typeof state.presentationParticipantsList === "object" &&
          !Array.isArray(state.presentationParticipantsList)
            ? state.presentationParticipantsList
            : {}),
          participantList: updatedHideList,
        },
      };
    }

    case actions.GET_VIDEO_PARTICIPANTS_FOR_INIT: {
      return {
        ...state,
        Loading: false,
      };
    }

    case actions.GET_VIDEO_PARTICIPANTS_FOR_SUCCESS: {
      return {
        ...state,
        Loading: false,
        getAllParticipantMain: dedupeParticipants(
          action.response.participantList,
        ),
        ResponseMessage: action.message,
        errorSeverity: "success", // Added
      };
    }

    case actions.GET_VIDEO_PARTICIPANTS_FOR_FAIL: {
      return {
        ...state,
        Loading: false,
        getAllParticipantMain: [],
        ResponseMessage: action.message,
        errorSeverity: "error", // Added
      };
    }

    case actions.GET_MEETING_NEW_PARTICIPANT_JOIN: {
      console.log(action, "dtadtatatatatattata");
      // Idempotent: merge new joiners and collapse duplicates by stable identity
      // so the same user can never appear twice (even with a different guid).
      let getPrevState = dedupeParticipants([
        ...state.getAllParticipantMain,
        ...(action.response || []),
      ]);
      return {
        ...state,
        getAllParticipantMain: getPrevState,
      };
    }

    case actions.JOIN_MEETING_VIDEO_REQUEST_INIT: {
      return {
        ...state,
        Loading: true,
      };
    }

    case actions.JOIN_MEETING_VIDEO_REQUEST_SUCCESS: {
      return {
        ...state,
        Loading: false,
        getJoinMeetingParticipantorHostrequest: action.response,
        ResponseMessage: action.message,
        errorSeverity: "success", // Added
      };
    }

    case actions.JOIN_MEETING_VIDEO_REQUEST_FAIL: {
      return {
        ...state,
        Loading: false,
        getJoinMeetingParticipantorHostrequest: null,
        ResponseMessage: action.message,
        error: "error",
        errorSeverity: "error", // Added
      };
    }

    case actions.MAX_HOST_VIDEO_CALL_PANEL: {
      return {
        ...state,
        MaximizeHostVideoFlag: action.response,
        NormalHostVideoFlag: false,
      };
    }

    case actions.NORMAL_HOST_VIDEO_CALL_PANEL: {
      return {
        ...state,
        NormalHostVideoFlag: action.response,
        MaximizeHostVideoFlag: false,
      };
    }

    //For Normal Participant Video Call
    case actions.PARTICIPANT_VIDEO_CALL_NORMAL_PANEL: {
      return {
        ...state,

        normalParticipantVideoFlag: action.response,
        maximizeParticipantVideoFlag: false,
      };
    }

    case actions.MAX_PARTICIPANT_VIDEO_CALL_PANEL: {
      return {
        ...state,

        maximizeParticipantVideoFlag: action.response,
        normalParticipantVideoFlag: false,
        // Opening from closed: drop a stale approve/reject signal that nobody
        // consumed (panel was unmounted), else the panel's own effect would
        // see it on mount and close the panel immediately.
        ...(action.response && !state.maximizeParticipantVideoFlag
          ? { allNavigatorVideoStream: 0 }
          : {}),
      };
    }

    // CR(0012249)
    case actions.PRESENTATION_JOIN_FLOW_FLAG: {
      return {
        ...state,
        isPresentationJoinFlow: action.response,
        // Opening the waiting room: drop approved/rejected/stopped data left
        // over from an earlier presentation, else the modal's own effects see
        // it on mount and close the room immediately.
        ...(action.response
          ? {
              presentationJoinApprovedData: null,
              presentationJoinRejectedData: null,
              presentationStoppedData: null,
            }
          : {}),
      };
    }
    case actions.ACTIVE_PRESENTATION_MEETING_ID: {
      return {
        ...state,
        activePresentationMeetingID: action.response,
      };
    }

    case actions.MAX_PARTICIPANT_VIDEO_DENIED:
      return {
        ...state,
        maxParticipantVideoDeniedFlag: action.response,
        maximizeParticipantVideoFlag: false,
      };

    case actions.MAX_PARTICIPANT_VIDEO_REMOVED:
      return {
        ...state,
        maxParticipantVideoRemovedFlag: action.response,
      };

    case actions.PARTICIPANT_REMOVED_FROM_VIDEO_BY_HOST:
      return {
        ...state,
        participantRemovedFromVideobyHost: action.response,
      };

    case actions.PARTICIPANT_LEAVE_CALL_FOR_JOIN_NON_MEETING_CALL:
      return {
        ...state,
        participantLeaveCallForJoinNonMeetingCall: action.response,
      };

    case actions.GET_VIDEO_CALL_PARTICIPANT_AND_WAITING_LIST_INIT: {
      return {
        ...state,
        Loading: false,
      };
    }

    case actions.GET_VIDEO_CALL_PARTICIPANT_AND_WAITING_LIST_SUCCESS: {
      return {
        ...state,
        Loading: false,
        getAllParticipantMain: dedupeParticipants(
          action.response.participantList,
        ),
        waitingParticipantsList: action.response.waitingParticipants,
        errorSeverity: "success", // Added
      };
    }

    case actions.GET_VIDEO_CALL_PARTICIPANT_AND_WAITING_LIST_FAIL: {
      return {
        ...state,
        Loading: false,
        getVideoParticpantListandWaitingList: [],
        waitingParticipantsList: [],
        ResponseMessage: action.message,
        errorSeverity: "error", // Added
      };
    }

    case actions.PARTICIPANT_VIDEO_SCREEN_NAVIGATION: {
      // sessionStorage.setItem("viewState", action.response);

      return {
        ...state,
        MaximizeHostVideoFlag: false,
        participantVideoNavigationData: action.response,
      };
    }

    case actions.SET_MQTT_VIDEO_CONTROLE_HOST: {
      return {
        ...state,
        videoControlHost: action.response,
      };
    }

    case actions.SET_MQTT_VOICE_CONTROLE_HOST: {
      return {
        ...state,
        audioControlHost: action.response,
      };
    }

    // url for participants
    case actions.GET_VIDEOURL_PARTICIPANT: {
      return {
        ...state,
        getParticipantsVideoUrl: action.response,
      };
    }

    case actions.SET_MQTT_VIDEO_MEETING_PARTICIPANT: {
      return {
        ...state,
        videoControlForParticipant: action.response,
      };
    }

    case actions.SET_MQTT_VOICE_PARTICIPANT: {
      return {
        ...state,
        audioControlForParticipant: action.response,
      };
    }

    case actions.SET_RAISED_UNRAISED_PPARTICIPANT: {
      return {
        ...state,
        raisedUnRaisedParticipant: action.response,
      };
    }

    //Check host Now
    case actions.CHECK_HOST_HOST_NOW: {
      return {
        ...state,
        checkHostNow: action.response,
      };
    }

    //make host Now
    case actions.MAKE_HOST_HOST_NOW: {
      return {
        ...state,
        makeHostNow: action.response,
      };
    }

    case actions.MIC_ENABLE_WHEN_HOST_PANEL_MIC_ENABLE:
      return {
        ...state,
        isMicEnabled: action.payload,
      };
    case actions.VIDEO_ENABLE_WHEN_HOST_PANEL_VIDEO_ENABLE:
      return {
        ...state,
        isWebCamEnabled: action.payload,
      };

    // FOR AUDIO STREAM GLOBAL
    case actions.GLOBAL_STREAM_AUDIO:
      return {
        ...state,
        isAudioGlobalStream: action.response,
      };

    // FOR VIDEO STREAM GLOBAL
    case actions.GLOBAL_STREAM_VIDEO:
      return {
        ...state,
        isVideoGlobalStream: action.response,
      };

    // FOR ALL GLOBAL NAVIGATOR VIDEO STREAM
    case actions.GLOBAL_NAVIGATORE_VIDEO_STREAM:
      return {
        ...state,
        allNavigatorVideoStream: action.response,
      };

    // FOR MAKE A PARTICIPANT AS A HOST
    case actions.MAKE_A_PARTICIPANT_HOST:
      return {
        ...state,
        makeParticipantAsHost: action.flag,
        makeParticipantAsHostData: action.response,
      };

    //FOR NON MEETING VIDEO MODAL
    case actions.NON_MEETING_VIDEO_MODAL: {
      return {
        ...state,
        nonMeetingVideo: action.response,
      };
    }

    //For Close QuickMeeting Video Call
    case actions.CLOSE_VIDEOCALL_QUICK_MEETING: {
      return {
        ...state,
        endMeetingStatusForQuickMeetingVideoFlag: action.response,
      };
    }

    //For Close QuickMeeting Modal Call
    case actions.CLOSE_QUICK_MEETING_VIDEO_MODAL: {
      return {
        ...state,
        endMeetingStatusForQuickMeetingModalFlag: action.response,
      };
    }

    //For End Meeting Status Mqtt Response
    case actions.LEAVE_MEETING_END_STATUS_RESPONSE: {
      return {
        ...state,
        leaveMeetingOnEndStatusMqttFlag: action.response,
      };
    }

    //For End Video Status Mqtt Response
    case actions.LEAVE_MEETINGVIDEO_END_STATUS_RESPONSE: {
      return {
        ...state,
        leaveMeetingVideoOnEndStatusMqttFlag: action.response,
      };
    }

    // For videoIcon enable and disable or button
    case actions.VIDEO_BUTTON_OR_ICON_STATE: {
      return {
        ...state,
        enableDisableVideoState: action.response,
      };
    }

    //For VideoIcon Enable and Disable button From Participant Side
    case actions.PARTICIPANT_BUTTON_VIDEO_ENABLE_DISABLE: {
      return {
        ...state,
        participantEnableVideoState: action.response,
      };
    }

    case actions.LEAVE_MEETING_ON_LOGOUT:
      return {
        ...state,
        leaveMeetingOnLogoutResponse: action.response,
      };

    case actions.DISABLE_BUTTONS_ZOOM_BEFORE_JOIN_SESSION:
      return {
        ...state,
        disableBeforeJoinZoom: action.response,
      };

    // Stop Meeting Video By presenter View when Some one Already Join the meeting Video
    case actions.STOP_MEETING_VIDEO_BY_PRESENTER_VIEW:
      return {
        ...state,
        meetingStoppedByPresenter: action.response,
      };

    // For Presenter Join Started Main State
    case actions.PRESENTER_STARTED_MAIN_FLAG:
      return {
        ...state,
        presenterStartedFlag: action.response,
      };

    //State for start presenter view flag for already In participant Meeting Video
    case actions.START_PRESENTER_VIEW_FLAG_FOR_ALREADYIN_PARTICIPANT_MEETINGVIDEO:
      return {
        ...state,
        presenterParticipantAlreadyInMeetingVideo: action.response,
      };

    // global state for Presenter Participants who joined Presenter Video
    case actions.PRESENTER_JOIN_PARTICIPANT_VIDEO:
      return {
        ...state,
        newJoinPresenterParticipant: action.response,
      };

    case actions.PRESENTER_LEAVE_PARTICIPANT_VIDEO:
      return {
        ...state,
        leavePresenterParticipant: action.response,
      };

    case actions.CLEAR_PRESENTER_PARTICIPANTS:
      return {
        ...state,
        newJoinPresenterParticipant: [], // Empty the list
      };

    // state for leave Presenter View and Join one to one and other group calls

    case actions.LEAVE_PRESENTER_JOIN_ONE_TO_OR_GROUP_CALL:
      return {
        ...state,
        leavePresenterOrJoinOtherCalls: action.response,
      };

    // Close max Participant Video Stream
    case actions.CLOSE_IS_WAITING_MAXPARTICIPANT_VIDEO_STREAM:
      console.log(
        "CLOSE_IS_WAITING_MAXPARTICIPANT_VIDEO_STREAM",
        action.response,
      );
      return {
        ...state,
        closeVideoStreamForParticipant: action.response, // Add new participant
      };

    //For Presenter View Global State
    case actions.SET_MQTT_PRESENTER_RESPONSE:
      console.log(
        "presenterMeetingIdpresenterMeetingId",
        action.response,
        action.presenterMeetingId,
        action.presenterViewFlag,
      );

      return {
        ...state,
        presenterMeetingId: action.payload.presenterMeetingId,
        presenterViewFlag: action.payload.presenterViewFlag,
        presenterViewHostFlag: action.payload.presenterViewHostFlag,
        presenterViewJoinFlag: action.payload.presenterViewJoinFlag,
      };

    // For Open Presenter View Api
    case actions.OPEN_PRESENTER_VIEW_INIT: {
      return {
        ...state,
        Loading: false,
      };
    }

    case actions.OPEN_PRESENTER_VIEW_SUCCESS: {
      return {
        ...state,
        Loading: false,
        presenterOpenView: action.response,
        ResponseMessage: action.message,
        errorSeverity: "success", // Added
      };
    }

    case actions.OPEN_PRESENTER_VIEW_FAIL: {
      return {
        ...state,
        Loading: false,
        presenterOpenView: null,
        ResponseMessage: action.message,
        errorSeverity: "error", // Added
      };
    }

    // For Start Presenter View Api
    case actions.START_PRESENTER_VIEW_INIT: {
      return {
        ...state,
        Loading: false,
        // StartPresenterView is in flight: the join-request popup stays hidden until it answers
        presenterStartPending: true,
      };
    }

    case actions.START_PRESENTER_VIEW_SUCCESS: {
      return {
        ...state,
        Loading: false,
        presenterStartPending: false,
        presenterViewStart: action.response,
        ResponseMessage: action.message,
        errorSeverity: "success", // Added
      };
    }

    case actions.START_PRESENTER_VIEW_FAIL: {
      return {
        ...state,
        Loading: false,
        presenterStartPending: false,
        presenterViewStart: null,
        ResponseMessage: action.message,
        errorSeverity: "error", // Added
      };
    }

    // For Stop Presenter View Api
    case actions.STOP_PRESENTER_VIEW_INIT: {
      return {
        ...state,
        Loading: false,
      };
    }

    case actions.STOP_PRESENTER_VIEW_SUCCESS: {
      return {
        ...state,
        Loading: false,
        presenterViewStop: action.response,
        ResponseMessage: action.message,
        errorSeverity: "success", // Added
      };
    }

    case actions.STOP_PRESENTER_VIEW_FAIL: {
      return {
        ...state,
        Loading: false,
        presenterViewStop: null,
        ResponseMessage: action.message,
        errorSeverity: "error", // Added
      };
    }

    // For Join Presenter View Api
    case actions.JOIN_PRESENTER_VIEW_INIT: {
      return {
        ...state,
        Loading: false,
      };
    }

    case actions.JOIN_PRESENTER_VIEW_SUCCESS: {
      return {
        ...state,
        Loading: false,
        joinPresenterView: action.response,
        ResponseMessage: action.message,
        errorSeverity: "success", // Added
      };
    }

    case actions.JOIN_PRESENTER_VIEW_FAIL: {
      return {
        ...state,
        Loading: false,
        joinPresenterView: null,
        ResponseMessage: action.message,
        errorSeverity: "error", // Added
      };
    }

    // For leave Presenter View Api
    case actions.LEAVE_PRESENTER_VIEW_INIT: {
      return {
        ...state,
        Loading: false,
      };
    }

    case actions.LEAVE_PRESENTER_VIEW_SUCCESS: {
      return {
        ...state,
        Loading: false,
        leavePresenterView: action.response,
        ResponseMessage: action.message,
        errorSeverity: "success", // Added
      };
    }

    // accept host transfer access reducer
    case actions.ACCEPT_HOST_TRANSFER_ACCESS: {
      return {
        ...state,
        accpetAccessOfHostTransfer: action.response,
      };
    }

    // unanswered one To one call to close participant modal
    case actions.UNANSWERED_ONE_TO_ONE_CALL_FLAG: {
      return {
        ...state,
        unansweredFlagForOneToOneCall: action.response,
      };
    }

    //updated participants List For PRESENTER
    case actions.UPDATED_PARTICIPANTS_LIST_FOR_PRESENTER: {
      return {
        ...state,
        getAllParticipantMain: dedupeParticipants(action.response),
      };
    }

    //updated participants List For PRESENTER
    case actions.STOP_SCREENSHARE_ONPRESENTER_VIEWSTART: {
      return {
        ...state,
        stopScreenShareOnPresenter: action.response,
      };
    }

    case actions.GET_PARTICIPANTS_OF_GROUP_CALL_INIT: {
      return {
        ...state,
        Loading: false,
      };
    }

    case actions.GET_PARTICIPANTS_OF_GROUP_CALL_SUCCESS: {
      // GC-DEBUG: temporary
      console.log("GC-DEBUG roster API response", {
        inCall: (action.response.inCallParticipants || []).map(
          (p) => `${p.userID}:${p.name}:${p.callStatus}`,
        ),
        pending: (action.response.pendingParticipantList || []).map(
          (p) => `${p.userID}:${p.name}:${p.callStatus}`,
        ),
      });
      return {
        ...state,
        Loading: false,
        inCallParticipantList: action.response.inCallParticipants,
        pendingCallParticipantList: action.response.pendingParticipantList,
        errorSeverity: "success", // Added
      };
    }

    case actions.GET_PARTICIPANTS_OF_GROUP_CALL_FAIL: {
      return {
        ...state,
        Loading: false,
        inCallParticipantList: [],
        pendingCallParticipantList: [],
        ResponseMessage: action.message,
        errorSeverity: "error", // Added
      };
    }

    // Get Video Call Status (rejoin-group-call feasibility check)
    case actions.GROUP_VIDEOCALL_STATUS_REJOIN_CALL_INIT: {
      return {
        ...state,
        Loading: false,
      };
    }

    case actions.GROUP_VIDEOCALL_STATUS_REJOIN_CALL_SUCCESS: {
      return {
        ...state,
        Loading: false,
        isVideoCallActive: action.response.isVideoCallActive,
        errorSeverity: "success",
      };
    }

    case actions.GROUP_VIDEOCALL_STATUS_REJOIN_CALL_FAIL: {
      return {
        ...state,
        Loading: false,
        // Treat "couldn't verify" the same as "not active" — safer default
        // than leaving it null, since the Rejoin click-handler only needs
        // a clean true/false to decide whether to join or show the
        // "call has ended" message.
        isVideoCallActive: false,
        ResponseMessage: action.message,
        errorSeverity: "error",
      };
    }

    //For Screen Shared Triggered Or Not
    case actions.IS_SCREEN_SHARED_TRIGGERED_INIT: {
      return {
        ...state,
        Loading: false,
      };
    }

    case actions.IS_SCREEN_SHARED_TRIGGERED_SUCCESS: {
      return {
        ...state,
        Loading: false,
        isScreenShare: action.response,
        ResponseMessage: action.message,
        errorSeverity: "success", // Added
      };
    }

    case actions.IS_SCREEN_SHARED_TRIGGERED_FAIL: {
      return {
        ...state,
        Loading: false,
        isScreenShare: null,
        ResponseMessage: action.message,
        errorSeverity: "error", // Added
      };
    }

    //is Screen Share Triggered Globally Function
    case actions.GLOBAL_SCREEN_SHARE_TRIGGERED: {
      return {
        ...state,
        globallyScreenShare: action.response,
      };
    }

    case actions.NOTIFY_PARTICIPANTS_WHEN_HOST_IS_TRANSFERRED: {
      return {
        ...state,
        notifyParticipantHostIsTransfer: action.response,
      };
    }

    case actions.SET_MEETING_VIDEO_HOST_BY_GUID: {
      // Clear the other rows only when the new host is in this list, so a list without them is not left with no host at all
      const markHost = (list) =>
        list.some((p) => p.guid === action.payload)
          ? list.map((p) => ({ ...p, isHost: p.guid === action.payload }))
          : list;
      const presentationList = state.presentationParticipantsList;
      return {
        ...state,
        getAllParticipantMain: Array.isArray(state.getAllParticipantMain)
          ? markHost(state.getAllParticipantMain)
          : state.getAllParticipantMain,
        presentationParticipantsList: Array.isArray(
          presentationList?.participantList,
        )
          ? {
              ...presentationList,
              participantList: markHost(presentationList.participantList),
            }
          : presentationList,
      };
    }

    case actions.SET_PRESENTATION_PRESENTER: {
      const next = action.response;
      if (!next) return { ...state, presentationPresenter: null };
      const prev = state.presentationPresenter;
      // A different presenter replaces the old one; the same one only fills in the missing field
      const samePresenter =
        prev && Number(prev.userID) === Number(next.userID);
      return {
        ...state,
        presentationPresenter: samePresenter ? { ...prev, ...next } : next,
      };
    }

    case actions.GET_VIDEOCALL_PRESENTATION_PARTICIPANTS_INIT: {
      return {
        ...state,
        Loading: false,
      };
    }

    case actions.GET_VIDEOCALL_PRESENTATION_PARTICIPANTS_SUCCESS: {
      const rawList = Array.isArray(action.response?.participantList)
        ? action.response.participantList
        : [];
      // One row per user. The backend keeps a row per request/join, so a user
      // can come back twice with different guids and stale mute/hideCamera;
      // keep the newest row so the mic/camera icons reflect the current state.
      const byUser = new Map();
      rawList.forEach((p) => {
        const key = p.userID
          ? `u:${Number(p.userID)}`
          : p.guid
            ? `g:${p.guid}`
            : null;
        if (!key) return;
        const existing = byUser.get(key);
        if (!existing || rowIdOf(p) >= rowIdOf(existing)) byUser.set(key, p);
      });
      const dedupedList = Array.from(byUser.values());
      return {
        ...state,
        Loading: false,
        presentationParticipantsList: {
          ...action.response,
          participantList: dedupedList,
        },
        ResponseMessage: action.message,
        errorSeverity: "success",
      };
    }

    case actions.GET_VIDEOCALL_PRESENTATION_PARTICIPANTS_FAIL: {
      return {
        ...state,
        Loading: false,
        presentationParticipantsList: [],
        ResponseMessage: action.message,
        errorSeverity: "error", // Added
      };
    }

    // Real-time MQTT updates — patch the existing list in place instead of
    // re-fetching from the API, so join/leave never triggers an extra
    // network call. Idempotent: a repeated/duplicate JOINED delivery for the
    // same guid is ignored rather than adding a duplicate row.
    case actions.PRESENTATION_PARTICIPANT_JOINED_MQTT: {
      const newParticipant = action.response;
      const existingList = Array.isArray(
        state.presentationParticipantsList?.participantList,
      )
        ? state.presentationParticipantsList.participantList
        : [];
      const alreadyExists = existingList.some((p) =>
        isSamePresentationUser(p, newParticipant),
      );
      // Same user re-joining (new guid per request): refresh their row with the
      // latest guid/state instead of keeping the stale one, so later
      // mute/hand/left events (keyed by guid) still match.
      const updatedList = !newParticipant
        ? existingList
        : alreadyExists
          ? existingList.map((p) =>
              isSamePresentationUser(p, newParticipant) &&
              rowIdOf(newParticipant) >= rowIdOf(p)
                ? { ...p, ...newParticipant }
                : p,
            )
          : [...existingList, newParticipant];
      return {
        ...state,
        presentationParticipantsList: {
          ...(typeof state.presentationParticipantsList === "object" &&
          !Array.isArray(state.presentationParticipantsList)
            ? state.presentationParticipantsList
            : {}),
          participantList: updatedList,
        },
      };
    }

    // Presenter's starting roster from GetVideoCallParticipantsAndWaitingList; MQTT rows that arrived earlier are kept
    case actions.PRESENTER_ROSTER_SEEDED: {
      const apiList = Array.isArray(action.response) ? action.response : [];
      const existingList = getPresentationRoster(state);
      const merged = apiList.map((apiRow) => {
        const mqttRow = existingList.find((p) =>
          isSamePresentationUser(p, apiRow),
        );
        return mqttRow && rowIdOf(mqttRow) > rowIdOf(apiRow) ? mqttRow : apiRow;
      });
      existingList.forEach((p) => {
        if (!merged.some((m) => isSamePresentationUser(m, p))) merged.push(p);
      });
      return {
        ...state,
        presentationParticipantsList: withPresentationRoster(state, merged),
      };
    }

    case actions.PRESENTATION_PARTICIPANT_LEFT_MQTT: {
      // Accepts a guid string (MQTT) or a {guid, userID} object (local removal).
      const leaving =
        action.response && typeof action.response === "object"
          ? action.response
          : { guid: action.response };
      const existingList = Array.isArray(
        state.presentationParticipantsList?.participantList,
      )
        ? state.presentationParticipantsList.participantList
        : [];
      const updatedList = existingList.filter(
        (p) => !isSamePresentationUser(p, leaving),
      );
      return {
        ...state,
        // Also drop a user who left while still waiting to be admitted, so
        // the presenter's waiting list and join-request popup clear too.
        presentationWaitingParticipantsList: (
          state.presentationWaitingParticipantsList || []
        ).filter((p) => !isSamePresentationUser(p, leaving)),
        presentationParticipantsList: {
          ...(typeof state.presentationParticipantsList === "object" &&
          !Array.isArray(state.presentationParticipantsList)
            ? state.presentationParticipantsList
            : {}),
          participantList: updatedList,
        },
      };
    }

    // ─────────────────────────────────────────────────────────────────
    // CR(0012249) — Presentation waiting-room MQTT signals
    // ─────────────────────────────────────────────────────────────────
    case actions.PRESENTATION_PARTICIPANT_JOIN_REQUESTS_MQTT: {
      // Mirrors PARTICIPANT_JOINT_REQUESTS above (meeting-video's waiting
      // list): de-dupe on guid so repeated MQTT delivery doesn't create
      // duplicate rows.
      const exists = state.presentationWaitingParticipantsList.some(
        (p) => String(p.guid) === String(action.response.guid),
      );
      if (exists) {
        return state;
      }
      return {
        ...state,
        presentationWaitingParticipantsList: [
          ...state.presentationWaitingParticipantsList,
          action.response,
        ],
      };
    }

    case actions.PRESENTATION_JOIN_REQUEST_APPROVED_MQTT: {
      return {
        ...state,
        presentationJoinApprovedData: action.response,
      };
    }

    case actions.PRESENTATION_JOIN_REQUEST_REJECTED_MQTT: {
      return {
        ...state,
        presentationJoinRejectedData: action.response,
      };
    }

    case actions.PRESENTATION_NEW_PARTICIPANTS_JOINED_MQTT: {
      return {
        ...state,
        presentationNewParticipantsJoinedData: action.response,
      };
    }

    case actions.REMOVED_FROM_PRESENTATION_TO_WAITING_ROOM_MQTT: {
      return {
        ...state,
        removedFromPresentationToWaitingRoomData: action.response,
      };
    }

    case actions.PARTICIPANT_REMOVED_FROM_PRESENTATION_MQTT: {
      // Also drop the removed participant from the waiting list (if they
      // were re-added there) and the admitted roster, so the host's UI
      // doesn't keep showing someone who was just removed.
      // Backend sends the removed person's guid as removedUID
      const removedGuid =
        action.response?.removedUID ??
        action.response?.guid ??
        action.response?.UID;
      return {
        ...state,
        participantRemovedFromPresentationData: action.response,
        presentationWaitingParticipantsList:
          state.presentationWaitingParticipantsList.filter(
            (p) => String(p.guid) !== String(removedGuid),
          ),
        presentationParticipantsList: withPresentationRoster(
          state,
          getPresentationRoster(state).filter(
            (p) => !isSamePresentationUser(p, { guid: removedGuid }),
          ),
        ),
      };
    }

    case actions.MEETING_PRESENTATION_STOPPED_MQTT: {
      return {
        ...state,
        presentationStoppedData: action.response,
        // A real stop ends the presenter's "(Host)" label; a null dispatch is only a stale-data reset
        ...(action.response ? { presentationPresenter: null } : {}),
        // Clear the waiting list too — nobody should still be shown as
        // "waiting" once the presentation itself has stopped.
        presentationWaitingParticipantsList: [],
        // Real stop only (a null dispatch is just a stale-data reset): the
        // presenter's roster must not carry over into the next presentation.
        ...(action.response ? { presentationParticipantsList: [] } : {}),
      };
    }

    case actions.LEAVE_MEETING_VIDEO_ON_LOGOUT:
      return {
        ...state,
        leaveMeetingVideoOnLogoutResponse: action.response,
      };

    case actions.CLEAR_VIDEOFEATURE_MESSAGES:
      return {
        ...state,
        ResponseMessage: "",
        errorSeverity: null, // Also clear errorSeverity when clearing messages
      };

    default:
      return { ...state };
  }
};
export default videoFeatureReducer;
