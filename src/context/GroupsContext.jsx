import React, { createContext, useContext, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
  toggleIsOrganizerProposedMeetingDates,
  toggleIsParticipantProposedMeetingDates,
} from "../store/actions/ModalStates_actions";
import {
  meetingNotConductedMQTT,
  meetingStatusProposedMqtt,
  validateStringParticipantProposedApi,
  validateStringUserMeetingProposedDatesPollsApi,
  meetingAgendaContributorAdded,
  meetingAgendaContributorRemoved,
  meetingOrganizerAdded,
  meetingOrganizerRemoved,
  removeProposedMeeting,
} from "../store/actions/NewMeetingActions";
import { createGroupMeeting } from "../store/actions/GetMeetingUserId";
import {
  getAllUnpublishedMeetingData,
  mqttMeetingData,
} from "../hooks/meetingResponse/response";

/**
 * @context GroupContext
 * @description Provides UI state for the Groups module.
 */
export const GroupContext = createContext();

export const GroupsProvider = ({ children }) => {
  const dispatch = useDispatch();

  // ─── UI State ───
  const [ViewGroupPage, setViewGroupPage] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [viewVotes, setviewVotes] = useState(false);

  // ─── Redux Selectors ───
  const {
    GroupMeetingMQTT,
    allMeetingsSocketData,
    MeetingStatusEnded,
    MeetingStatusSocket,
  } = useSelector((state) => state.meetingIdReducer);

  const meetingReminderNotification = useSelector(
    (state) => state.NewMeetingreducer.meetingReminderNotification,
  );
  const meetingStatusNotConductedMqttData = useSelector(
    (state) => state.NewMeetingreducer.meetingStatusNotConductedMqttData,
  );
  const groupInfo = useSelector(
    (state) => state.GroupsReducer?.viewGroupDetails,
  );
  const mqttMeetingAcAdded = useSelector(
    (state) => state.NewMeetingreducer.mqttMeetingAcAdded,
  );
  const mqttMeetingAcRemoved = useSelector(
    (state) => state.NewMeetingreducer.mqttMeetingAcRemoved,
  );
  const mqttMeetingOrgAdded = useSelector(
    (state) => state.NewMeetingreducer.mqttMeetingOrgAdded,
  );
  const mqttMeetingOrgRemoved = useSelector(
    (state) => state.NewMeetingreducer.mqttMeetingOrgRemoved,
  );
  const groupProposedMeetingStatusProposedMqttData = useSelector(
    (state) => state.GroupsReducer.groupProposedMeeting,
  );
  const getMeetingbyGroupID = useSelector(
    (state) => state.NewMeetingreducer.getMeetingbyGroupID,
  );

  const mqttMeetingDeleted = useSelector(
    (state) => state.NewMeetingreducer.mqttMeetingDeleted,
  );

  const meetingStatusProposedMqttData = useSelector(
    (state) => state.NewMeetingreducer.meetingStatusProposedMqttData,
  );

  const removeProposedMeetingState = useSelector(
    (state) => state.NewMeetingreducer.removeProposedMeetingFromList,
  );

  // ─── Tab State ───
  const [currentGroupMeetingTabActive, setCurrentGroupMeetingTabActive] =
    useState(1);
  const [currentGroupMeetingPage, setCurrentGroupMeetingPage] = useState(1);
  const [currentGroupMeetingLength, setCurrentGroupMeetingLength] =
    useState(30);
  const [minutesAgo, setMinutesAgo] = useState(0);

  // ─── Meeting Lists ───
  const [groupPublishedMeetingData, setGroupPublishedMeetingData] = useState(
    [],
  );
  const [groupPublishedMeetingDataRecord, setGroupPublishedMeetingDataRecord] =
    useState(0);

  const [currentPagePublishGroupMeeting, setCurrentPagePublishGroupMeeting] =
    useState(1);
  const [
    currentLengthPublishGroupMeeting,
    setCurrentLengthPublishGroupMeeting,
  ] = useState(30);

  const [groupProposedMeetingData, setGroupProposedMeetingData] = useState([]);
  const [groupProposedMeetingDataRecord, setGroupProposedMeetingDataRecord] =
    useState(0);
  const [currentPageProposedGroupMeeting, setCurrentPageProposedGroupMeeting] =
    useState(1);
  const [
    currentLengthProposedGroupMeeting,
    setCurrentLengthProposedGroupMeeting,
  ] = useState(30);

  const [groupDraftMeetingData, setGroupDraftMeetingData] = useState([]);
  const [groupDraftMeetingDataRecord, setGroupDraftMeetingDataRecord] =
    useState(0);

  const [currentPageDraftGroupMeeting, setCurrentPageDraftGroupMeeting] =
    useState(1);
  const [currentLengthDraftGroupMeeting, setCurrentLengthDraftGroupMeeting] =
    useState(30);

  const [startMeetingButton, setStartMeetingButton] = useState([]);
  const ViewGroupID = localStorage.getItem("ViewGroupID");

  const [currentViewGroupTabs, setCurrentViewGroupTabs] = useState(1);

  const [groupParticipantProposedMeetingEmailRouteData, setGroupParticipantProposedMeetingEmailRouteData] = useState(null);

  const [groupOrganizerProposedMeetingEmailRouteData, setGroupOrganizerProposedMeetingEmailRouteData] = useState(null)

  // =========================
  // HELPERS
  // =========================
  const updateMeetingInAllLists = (meetingID, updateFn) => {
    const mapper = (item) =>
      Number(item.pK_MDID) === Number(meetingID) ? updateFn(item) : item;

    setGroupPublishedMeetingData((prev) => prev.map(mapper));
    setGroupProposedMeetingData((prev) => prev.map(mapper));
    setGroupDraftMeetingData((prev) => prev.map(mapper));
  };

  const removeMeetingFromAllLists = (meetingID) => {
    const filterFn = (item) => Number(item.pK_MDID) !== Number(meetingID);

    setGroupPublishedMeetingData((prev) => prev.filter(filterFn));
    setGroupProposedMeetingData((prev) => prev.filter(filterFn));
    setGroupDraftMeetingData((prev) => prev.filter(filterFn));
  };

  // =========================
  // EFFECT: MAIN DATA SYNC (from API)
  // =========================
  useEffect(() => {
    try {
      if (!getMeetingbyGroupID) {
        setGroupPublishedMeetingData([]);
        setGroupProposedMeetingData([]);
        setGroupDraftMeetingData([]);
        return;
      }
      console.log(
        { getMeetingbyGroupID, currentGroupMeetingTabActive },
        "getMeetingbyGroupIDgetMeetingbyGroupID",
      );
      if (
        getMeetingbyGroupID.requestedTab !== undefined &&
        getMeetingbyGroupID.requestedTab !== currentGroupMeetingTabActive
      ) {
        return;
      }
      const meetings = getMeetingbyGroupID.meetings || [];
      setMinutesAgo(getMeetingbyGroupID.meetingStartedMinuteAgo || 0);

      switch (currentGroupMeetingTabActive) {
        case 1:
          setGroupPublishedMeetingData(meetings);
          setGroupPublishedMeetingDataRecord(
            getMeetingbyGroupID.totalRecords || 0,
          );
          break;
        case 2:
          setGroupProposedMeetingData(meetings);
          setGroupProposedMeetingDataRecord(
            getMeetingbyGroupID.totalRecords || 0,
          );
          break;
        case 3:
          setGroupDraftMeetingData(meetings);
          setGroupDraftMeetingDataRecord(getMeetingbyGroupID.totalRecords || 0);
          break;
        default:
          break;
      }
    } catch (error) {
      console.log(error);
    }
  }, [getMeetingbyGroupID, currentGroupMeetingTabActive]);

  // =========================
  // EFFECT: GroupMeetingMQTT — handles new / updated meeting via MQTT
  // (Replaces the two duplicate effects from the original code)
  // =========================
  useEffect(() => {
    try {
      if (!GroupMeetingMQTT) return;

      const callAddAndUpdateGroupMeeting = async () => {
        const { groupID, meeting, talkGroupID } = GroupMeetingMQTT;
        const incomingGroupID = Number(groupID);
        const currentGroupID = Number(groupInfo?.groupID ?? ViewGroupID);

        if (incomingGroupID !== currentGroupID) return;

        let newUpdatedData = {
          ...meeting,
          talkGroupID: talkGroupID
        }

        const meetingData = GroupMeetingMQTT.meeting;
        if (!meetingData?.pK_MDID) return;

        // A published meeting always belongs on the Published tab — not
        // whichever tab happens to be active when the MQTT arrives (that
        // previously let a publish event add the meeting to the Proposed
        // or Draft tab if the user was viewing it at the time).
        const newMeetingData = await mqttMeetingData(newUpdatedData, 1);

        setGroupPublishedMeetingData((prev) => {
          const existingIndex = prev.findIndex(
            (item) => Number(item.pK_MDID) === Number(meetingData.pK_MDID),
          );

          if (existingIndex !== -1) {
            return prev.map((item, index) =>
              index === existingIndex ? newMeetingData : item,
            );
          }

          return [newMeetingData, ...prev];
        });

        // A meeting that just got published can no longer be a draft or a
        // proposed meeting — drop it from those tabs regardless of which
        // tab is currently active, so it doesn't linger there. Only
        // decrement each tab's record count when the meeting actually was
        // in that tab.
        const publishedMeetingID = Number(meetingData.pK_MDID);
        if (
          groupDraftMeetingData.some(
            (item) => Number(item.pK_MDID) === publishedMeetingID,
          )
        ) {
          setGroupDraftMeetingData((prev) =>
            prev.filter((item) => Number(item.pK_MDID) !== publishedMeetingID),
          );
          setGroupDraftMeetingDataRecord((prev) => Math.max(0, prev - 1));
        }
        if (
          groupProposedMeetingData.some(
            (item) => Number(item.pK_MDID) === publishedMeetingID,
          )
        ) {
          setGroupProposedMeetingData((prev) =>
            prev.filter((item) => Number(item.pK_MDID) !== publishedMeetingID),
          );
          setGroupProposedMeetingDataRecord((prev) => Math.max(0, prev - 1));
        }

        dispatch(createGroupMeeting(null));
      };
      callAddAndUpdateGroupMeeting();
    } catch (error) {
      console.error("src/context/GroupsContext.js:", error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [GroupMeetingMQTT]);

  // =========================
  // EFFECT: MeetingStatusEnded
  // =========================
  useEffect(() => {
    if (!MeetingStatusEnded) return;

    try {
      if (
        MeetingStatusEnded.message?.toLowerCase() ===
        "meeting_status_edited_end"
      ) {
        const meetingID = MeetingStatusEnded.meeting?.pK_MDID;
        if (!meetingID) return;

        updateMeetingInAllLists(meetingID, (item) => ({
          ...item,
          status: "9",
        }));
      }
    } catch (error) {
      console.error("src/context/GroupsContext.js:", error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [MeetingStatusEnded]);

  useEffect(() => {
    try {
      if (removeProposedMeetingState !== null) {
        setGroupProposedMeetingData((records) => {
          return records.filter(
            (data, index) =>
              data.pK_MDID !== removeProposedMeetingState.meeting.pK_MDID,
          );
        });
        setGroupProposedMeetingDataRecord((prevRecord) =>
          Math.max(0, prevRecord - 1),
        );
        dispatch(removeProposedMeeting(null));
      }
    } catch (error) {
      console.log(error);
    }
  }, [removeProposedMeetingState]);

  useEffect(() => {
    if (mqttMeetingDeleted !== null) {
      const { meetingID } = mqttMeetingDeleted;

      removeMeetingFromAllLists(meetingID);
    }
  }, [mqttMeetingDeleted]);

  // =========================
  // EFFECT: allMeetingsSocketData — update meeting in any list
  // =========================

  useEffect(() => {
    if (!allMeetingsSocketData) return;

    try {
      const updateMeetingSocket = async () => {
        const meetingID = allMeetingsSocketData.pK_MDID;
        const newMeetingData = await mqttMeetingData(allMeetingsSocketData, 1);

        if (!meetingID) return;
        updateMeetingInAllLists(meetingID, () => newMeetingData);
      };
      updateMeetingSocket();
    } catch (error) {
      console.log(error);
    }
  }, [allMeetingsSocketData]);

  // =========================
  // EFFECT: meetingStatusNotConductedMqttData
  // =========================
  useEffect(() => {
    if (!meetingStatusNotConductedMqttData) return;

    try {
      const meetingDetails = meetingStatusNotConductedMqttData.meetingDetails;
      if (!meetingDetails?.pK_MDID) return;

      // Filter by group
      const incomingGroupID = Number(meetingStatusNotConductedMqttData.groupID);
      const currentGroupID = Number(groupInfo?.groupID ?? ViewGroupID);

      if (
        incomingGroupID &&
        currentGroupID &&
        incomingGroupID !== currentGroupID
      ) {
        return;
      }

      const meetingID = meetingDetails.pK_MDID;
      const statusID = meetingDetails.statusID;

      updateMeetingInAllLists(meetingID, (item) => ({
        ...item,
        status: String(statusID),
      }));

      // Handle "Start Meeting" button state
      setStartMeetingButton((prev) => {
        const exists = prev.some(
          (b) => Number(b.meetingID) === Number(meetingID),
        );

        if (statusID === 1) {
          if (exists) return prev;
          return [...prev, { meetingID: Number(meetingID), showButton: true }];
        }

        return prev.filter((b) => Number(b.meetingID) !== Number(meetingID));
      });

      dispatch(meetingNotConductedMQTT(null));
    } catch (error) {
      console.error("src/context/GroupsContext.js:", error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meetingStatusNotConductedMqttData]);

  // =========================
  // EFFECT: MQTT — Agenda Contributor Added
  // =========================
  useEffect(() => {
    if (!mqttMeetingAcAdded) return;

    const callAddAgendaContributor = async () => {
      try {
        if (
          mqttMeetingAcAdded.standardMeetingType === 4 &&
          mqttMeetingAcAdded.committeeGroupMeetingID === groupInfo?.groupID
        ) {
          const getData = await mqttMeetingData(mqttMeetingAcAdded, 2);
          setGroupDraftMeetingData((prev) => [getData, ...prev]);
          setGroupDraftMeetingDataRecord((prev) => prev + 1);
        }
      } catch (error) {
        console.log(error);
      } finally {
        dispatch(meetingAgendaContributorAdded(null));
        dispatch(meetingAgendaContributorRemoved(null));
        dispatch(meetingOrganizerAdded(null));
        dispatch(meetingOrganizerRemoved(null));
      }
    };

    callAddAgendaContributor();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mqttMeetingAcAdded]);

  // =========================
  // EFFECT: MQTT — Agenda Contributor Removed
  // =========================
  useEffect(() => {
    if (!mqttMeetingAcRemoved?.pK_MDID) return;

    try {
      removeMeetingFromAllLists(mqttMeetingAcRemoved.pK_MDID);
      setGroupDraftMeetingDataRecord((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error("src/context/GroupsContext.js:", error);
    } finally {
      dispatch(meetingAgendaContributorAdded(null));
      dispatch(meetingAgendaContributorRemoved(null));
      dispatch(meetingOrganizerAdded(null));
      dispatch(meetingOrganizerRemoved(null));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mqttMeetingAcRemoved]);

  // =========================
  // EFFECT: MQTT — Organizer Added
  // =========================
  useEffect(() => {
    if (!mqttMeetingOrgAdded) return;

    const callAddOrganizer = async () => {
      try {
        if (
          mqttMeetingAcAdded.standardMeetingType === 4 &&
          mqttMeetingAcAdded.committeeGroupMeetingID === groupInfo?.groupID
        ) {
          const getData = await mqttMeetingData(mqttMeetingOrgAdded, 2);

          setGroupDraftMeetingData((prev) => [getData, ...prev]);
          setGroupDraftMeetingDataRecord((prev) => prev + 1);
        }
      } catch (error) {
        console.error("src/context/GroupsContext.js:", error);
      } finally {
        dispatch(meetingAgendaContributorAdded(null));
        dispatch(meetingAgendaContributorRemoved(null));
        dispatch(meetingOrganizerAdded(null));
        dispatch(meetingOrganizerRemoved(null));
      }
    };

    callAddOrganizer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mqttMeetingOrgAdded]);

  // =========================
  // EFFECT: MQTT — Organizer Removed
  // =========================
  useEffect(() => {
    if (!mqttMeetingOrgRemoved?.pK_MDID) return;

    try {
      removeMeetingFromAllLists(mqttMeetingOrgRemoved.pK_MDID);
      setGroupDraftMeetingDataRecord((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error("src/context/GroupsContext.js:", error);
    } finally {
      dispatch(meetingAgendaContributorAdded(null));
      dispatch(meetingAgendaContributorRemoved(null));
      dispatch(meetingOrganizerAdded(null));
      dispatch(meetingOrganizerRemoved(null));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mqttMeetingOrgRemoved]);

  // =========================
  // EFFECT: meetingStatusProposedMqttData
  // =========================
  useEffect(() => {
    if (!groupProposedMeetingStatusProposedMqttData) return;

    const updateMeetingData = async () => {
      try {
        const { groupID, meeting } = groupProposedMeetingStatusProposedMqttData;
        if (groupID === groupInfo.groupID) {
          const getMeetingDataArray = await getAllUnpublishedMeetingData(
            [meeting],
            1,
          );
          const getMeetingData = getMeetingDataArray?.[0];
          if (!getMeetingData) return;

          setGroupProposedMeetingData((prev) => {
            const indexToUpdate = prev.findIndex(
              (obj) => Number(obj.pK_MDID) === Number(meeting.pK_MDID),
            );

            if (indexToUpdate !== -1) {
              const updated = [...prev];
              updated[indexToUpdate] = getMeetingData;
              return updated;
            }
            return [getMeetingData, ...prev];
          });
        }

        // Only increment record count if it's a new entry
        // setGroupProposedMeetingData((prev) => {
        //   // (record updated separately below — guarded against duplicates)
        //   return prev;
        // });
      } catch (error) {
        console.error("src/context/GroupsContext.js:", error);
      } finally {
        dispatch(meetingStatusProposedMqtt(null));
      }
    };

    updateMeetingData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupProposedMeetingStatusProposedMqttData]);

  useEffect(() => {
    if (MeetingStatusSocket == null) return;

    try {
      const messageLower = (MeetingStatusSocket.message || "").toLowerCase();
      const isStartedEdit = messageLower.includes(
        "meeting_status_edited_started",
      );
      const isCancelledEdit = messageLower.includes(
        "meeting_status_edited_cancelled",
      );

      if (!isStartedEdit && !isCancelledEdit) return;

      // Resolve status + ID — schema differs by event variant
      let meetingStatusID;
      let meetingID;

      if (
        Object.prototype.hasOwnProperty.call(MeetingStatusSocket, "meeting")
      ) {
        meetingStatusID = MeetingStatusSocket.meeting.status;
        meetingID = MeetingStatusSocket.meeting.pK_MDID;
      } else {
        meetingStatusID = MeetingStatusSocket.meetingStatusID;
        meetingID = MeetingStatusSocket.meetingID;
      }

      if (meetingID == null) return;

      updateMeetingInAllLists(meetingID, (item) => ({
        ...item,
        status: String(meetingStatusID),
      }));

      setStartMeetingButton((prev) =>
        prev.filter((btn) => Number(btn.meetingID) !== Number(meetingID)),
      );
    } catch (error) {
      console.error("src/context/GroupsContext.js:", error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [MeetingStatusSocket]);

  useEffect(() => {
    if (
      meetingStatusProposedMqttData !== null &&
      meetingStatusProposedMqttData !== undefined
    ) {
      try {
        const updateMeetingData = async () => {
          let meetingData = meetingStatusProposedMqttData;

          const indexToUpdate = groupProposedMeetingData.findIndex(
            (obj) => obj.pK_MDID === meetingData.pK_MDID,
          );

          // This shared event is broadcast for every proposed meeting
          // (Main/Committee/Group). New Group meetings are added only by
          // groupProposedMeetingAction above; here we only refresh a meeting
          // that is already in this group's list (e.g. poll votes).
          if (indexToUpdate === -1) return;

          // Fetching unpublished meeting data
          let getMeetingDataArray = await getAllUnpublishedMeetingData(
            [meetingData],
            1,
          );

          // Assuming getMeetingDataArray is an array with a single object
          const getMeetingData = getMeetingDataArray[0];
          // Check if the meeting exists in the current meetingsRecords

          if (indexToUpdate !== -1) {
            let updatedRows = [...groupProposedMeetingData];

            // This poll-response event is broadcast to every connected
            // user, not just the one who voted. The vote count in
            // getMeetingData is correct for everyone, but its isVoted flag
            // reflects the sender's vote — applying it as-is would flip
            // other users' Vote button to Voted too. Only trust isVoted
            // when the logged-in user is the one who actually voted.
            let currentUserID = Number(localStorage.getItem("userID"));
            let mergedMeetingData =
              Number(meetingData.senderID) !== currentUserID
                ? {
                  ...getMeetingData,
                  meetingPoll: {
                    ...getMeetingData.meetingPoll,
                    isVoted: updatedRows[indexToUpdate]?.meetingPoll?.isVoted,
                  },
                }
                : getMeetingData;

            updatedRows[indexToUpdate] = mergedMeetingData;

            setGroupProposedMeetingData(updatedRows);
          } else {
            let updatedRows = [getMeetingData, ...groupProposedMeetingData];

            setGroupProposedMeetingData(updatedRows);
            setGroupProposedMeetingDataRecord((prev) => prev + 1);
          }
        };
        updateMeetingData();
        dispatch(meetingStatusProposedMqtt(null));
      } catch (error) {
        console.error("src/context/GroupsContext.js:", error);
      }
    }
  }, [meetingStatusProposedMqttData]);
  // =========================
  // EFFECT: MeetingProp — participant proposed dates validation
  // =========================
  // useEffect(() => {
  //   if (!MeetingProp) return;

  //   const callApi = async () => {
  //     try {
  //       const getApiResponse = await validateStringParticipantProposedApi(
  //         MeetingProp,
  //         navigate,
  //         t,
  //       )(dispatch);

  //       if (getApiResponse) {
  //         localStorage.setItem(
  //           "viewProposeDatePollMeetingID",
  //           getApiResponse.meetingID,
  //         );
  //         localStorage.removeItem("meetingprop");
  //         dispatch(toggleIsParticipantProposedMeetingDates(true));
  //       }
  //     } catch (error) {
  //
  //       localStorage.removeItem("meetingprop");
  //     }
  //   };

  //   callApi();
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [MeetingProp]);

  // =========================
  // EFFECT: UserMeetPropoDatPoll — organizer proposed dates validation
  // =========================
  // useEffect(() => {
  //   if (!UserMeetPropoDatPoll) return;

  //   const callApi1 = async () => {
  //     try {
  //       const getApiResponse =
  //         await validateStringUserMeetingProposedDatesPollsApi(
  //           UserMeetPropoDatPoll,
  //           navigate,
  //           t,
  //         )(dispatch);

  //       if (getApiResponse) {
  //         localStorage.setItem(
  //           "viewProposeDatePollMeetingID",
  //           getApiResponse.meetingID,
  //         );
  //         localStorage.removeItem("UserMeetPropoDatPoll");
  //         dispatch(toggleIsOrganizerProposedMeetingDates(true));
  //       }
  //     } catch (error) {
  //
  //       localStorage.removeItem("UserMeetPropoDatPoll");
  //     }
  //   };

  //   callApi1();
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [UserMeetPropoDatPoll]);


  /**
   * MeetingReminderNotification MQTT (sent when a meeting's start window opens):
   * mark the meeting as upcoming and let its organizer's "Edit meeting" button
   * turn into "Start meeting" right away. Meetings are matched by ID, so only the
   * ones in this group's lists are touched.
   */
  useEffect(() => {
    if (meetingReminderNotification == null) return;

    try {
      const meetingData = meetingReminderNotification.meetingDetails;
      if (!meetingData?.pK_MDID) return;

      updateMeetingInAllLists(meetingData.pK_MDID, (item) => ({
        ...item,
        status: String(meetingData.statusID),
      }));

      if (Number(meetingData.statusID) === 1) {
        setStartMeetingButton((prev) => {
          const exists = prev.some(
            (b) => Number(b.meetingID) === Number(meetingData.pK_MDID),
          );
          if (exists) return prev;
          return [
            ...prev,
            { meetingID: Number(meetingData.pK_MDID), showButton: true },
          ];
        });
      }
    } catch (error) {
      console.error("src/context/GroupsContext.js:", error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meetingReminderNotification]);

  return (
    <GroupContext.Provider
      value={{
        // UI
        ViewGroupPage,
        setViewGroupPage,
        showModal,
        setShowModal,
        viewVotes,
        setviewVotes,

        // Tabs
        currentGroupMeetingTabActive,
        setCurrentGroupMeetingTabActive,
        minutesAgo,

        // Lists
        groupPublishedMeetingData,
        setGroupPublishedMeetingData,
        groupPublishedMeetingDataRecord,
        setGroupPublishedMeetingDataRecord,

        groupProposedMeetingData,
        setGroupProposedMeetingData,
        groupProposedMeetingDataRecord,
        setGroupProposedMeetingDataRecord,

        groupDraftMeetingData,
        setGroupDraftMeetingData,
        groupDraftMeetingDataRecord,
        setGroupDraftMeetingDataRecord,

        // Buttons
        startMeetingButton,
        setStartMeetingButton,

        // Pagination
        currentGroupMeetingPage,
        setCurrentGroupMeetingPage,
        currentGroupMeetingLength,
        setCurrentGroupMeetingLength,
        currentViewGroupTabs,
        setCurrentViewGroupTabs,

        currentPagePublishGroupMeeting,
        setCurrentPagePublishGroupMeeting,
        currentLengthPublishGroupMeeting,
        setCurrentLengthPublishGroupMeeting,
        //
        currentPageProposedGroupMeeting,
        setCurrentPageProposedGroupMeeting,
        currentLengthProposedGroupMeeting,
        setCurrentLengthProposedGroupMeeting,
        //
        currentPageDraftGroupMeeting,
        setCurrentPageDraftGroupMeeting,
        currentLengthDraftGroupMeeting,
        setCurrentLengthDraftGroupMeeting,

        groupParticipantProposedMeetingEmailRouteData, setGroupParticipantProposedMeetingEmailRouteData,
        groupOrganizerProposedMeetingEmailRouteData,
        setGroupOrganizerProposedMeetingEmailRouteData
      }}>
      {children}
    </GroupContext.Provider>
  );
};

/**
 * @hook useGroupsContext
 */
export const useGroupsContext = () => {
  const context = useContext(GroupContext);

  if (!context) {
    throw new Error("useGroupsContext must be used within a GroupsProvider");
  }

  return context;
};
