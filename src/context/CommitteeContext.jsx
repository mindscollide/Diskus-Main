import React, { createContext, useContext, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createCommitteeMeeting } from "../store/actions/GetMeetingUserId";
import {
  meetingAgendaContributorAdded,
  meetingAgendaContributorRemoved,
  meetingNotConductedMQTT,
  meetingOrganizerAdded,
  meetingOrganizerRemoved,
  meetingStatusProposedMqtt,
  removeProposedMeeting,
} from "../store/actions/NewMeetingActions";
import {
  getAllUnpublishedMeetingData,
  mqttMeetingData,
} from "../hooks/meetingResponse/response";
import {
  committeeProposedMeetingAction,
  getMeetingByCommitteeIdApi,
  clearGetMeetingByCommitteeID,
} from "../store/actions/Committee_actions";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

export const CommitteeContext = createContext();

export const CommitteeProvider = ({ children }) => {
  const [ViewCommitteePage, setViewCommitteePage] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  // =========================
  // REDUX
  // =========================
  const allMeetingsSocketData = useSelector(
    (state) => state.meetingIdReducer.allMeetingsSocketData,
  );
  const getMeetingByCommitteeID = useSelector(
    (state) => state.NewMeetingreducer.getMeetingByCommitteeID,
  );
  const meetingReminderNotification = useSelector(
    (state) => state.NewMeetingreducer.meetingReminderNotification,
  );
  const meetingStatusNotConductedMqttData = useSelector(
    (state) => state.NewMeetingreducer.meetingStatusNotConductedMqttData,
  );
  const committeeInfo = useSelector(
    (state) => state.CommitteeReducer.viewCommitteeDetails,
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

  const mqttMeetingDeleted = useSelector(
    (state) => state.NewMeetingreducer.mqttMeetingDeleted,
  );

  const committeeProposedMeetingStatusProposedMqttData = useSelector(
    (state) => state.CommitteeReducer.committeeProposedMeeting,
  );
  const meetingStatusProposedMqttData = useSelector(
    (state) => state.NewMeetingreducer.meetingStatusProposedMqttData,
  );
  const { CommitteeMeetingMQTT, MeetingStatusSocket, MeetingStatusEnded } =
    useSelector((state) => state.meetingIdReducer);


  const removeProposedMeetingState = useSelector(
    (state) => state.NewMeetingreducer.removeProposedMeetingFromList,
  );

  // =========================
  // STATE
  // =========================
  const [
    currentCommitteeMeetingTabActive,
    setCurrentCommitteeMeetingTabActive,
  ] = useState(1);

  const [minutesAgo, setMinutesAgo] = useState(0);

  // Published
  const [committeePublishedMeetingData, setCommitteePublishedMeetingData] =
    useState([]);
  const [
    committeePublishedMeetingDataRecord,
    setCommitteePublishedMeetingDataRecord,
  ] = useState(0);
  const [
    currentPagePublishCommitteeMeeting,
    setCurrentPagePublishCommitteeMeeting,
  ] = useState(1);
  const [
    currentLengthPublishCommitteeMeeting,
    setCurrentLengthPublishCommitteeMeeting,
  ] = useState(30);

  // Proposed
  const [committeeProposedMeetingData, setCommitteeProposedMeetingData] =
    useState([]);
  const [
    committeeProposedMeetingDataRecord,
    setCommitteeProposedMeetingDataRecord,
  ] = useState(0);
  const [
    currentPageProposedCommitteeMeeting,
    setCurrentPageProposedCommitteeMeeting,
  ] = useState(1);
  const [
    currentLengthProposedCommitteeMeeting,
    setCurrentLengthProposedCommitteeMeeting,
  ] = useState(30);

  // Draft
  const [committeeDraftMeetingData, setCommitteeDraftMeetingData] = useState(
    [],
  );
  const [committeeDraftMeetingDataRecord, setCommitteeDraftMeetingDataRecord] =
    useState(0);
  const [
    currentPageDraftCommitteeMeeting,
    setCurrentPageDraftCommitteeMeeting,
  ] = useState(1);
  const [
    currentLengthDraftCommitteeMeeting,
    setCurrentLengthDraftCommitteeMeeting,
  ] = useState(30);

  // Quick Meeting

  const [currentViewCommitteeTabs, setCurrentViewCommitteeTabs] = useState(1);

  const [startMeetingButton, setStartMeetingButton] = useState([]);

  const [participantProposedMeetingEmailRouteData, setParticipantProposedMeetingEmailRouteData] = useState(null);

  const [organizerProposedMeetingEmailRouteData, setOrganizerProposedMeetingEmailRouteData] = useState(null)

  // =========================
  // HELPERS (same pattern)
  // =========================
  const updateMeetingInAllLists = (meetingID, updateFn) => {
    const mapper = (item) =>
      Number(item.pK_MDID) === Number(meetingID) ? updateFn(item) : item;

    setCommitteePublishedMeetingData((prev) => prev.map(mapper));
    setCommitteeProposedMeetingData((prev) => prev.map(mapper));
    setCommitteeDraftMeetingData((prev) => prev.map(mapper));
  };

  const removeMeetingFromAllLists = (meetingID) => {
    const filterFn = (item) => Number(item.pK_MDID) !== Number(meetingID);

    setCommitteePublishedMeetingData((prev) => prev.filter(filterFn));
    setCommitteeProposedMeetingData((prev) => prev.filter(filterFn));
    setCommitteeDraftMeetingData((prev) => prev.filter(filterFn));
  };

  const loadCommitteeMeetings = async ({
    PublishedMeetings,
    ProposedMeetings,
  }) => {
    dispatch(clearGetMeetingByCommitteeID());
    let searchData = {
      CommitteeID: Number(committeeInfo?.committeeID),
      Date: "",
      Title: "",
      HostName: "",
      UserID: Number(localStorage.getItem("userID")),
      PageNumber: 1,
      Length: 30,
      PublishedMeetings,
      ProposedMeetings,
    };
    dispatch(getMeetingByCommitteeIdApi(navigate, t, searchData));
  };

  // =========================
  // EFFECT (MAIN DATA SYNC)
  // =========================
  useEffect(() => {
    try {
      if (!getMeetingByCommitteeID) {
        setCommitteePublishedMeetingData([]);
        setCommitteeProposedMeetingData([]);
        setCommitteeDraftMeetingData([]);
        return;
      }

      // A response fetched for another tab (e.g. Published data still in the
      // store when the tab flips to Proposed) must not be routed into this
      // tab's list — wait for the response requested for this tab.
      if (
        getMeetingByCommitteeID.requestedTab !== undefined &&
        getMeetingByCommitteeID.requestedTab !== currentCommitteeMeetingTabActive
      ) {
        return;
      }

      const meetings = getMeetingByCommitteeID.meetings || [];

      setMinutesAgo(getMeetingByCommitteeID.meetingStartedMinuteAgo || 0);

      switch (currentCommitteeMeetingTabActive) {
        case 1:
          setCommitteePublishedMeetingData(meetings);
          setCommitteePublishedMeetingDataRecord(
            getMeetingByCommitteeID.totalRecords || 0,
          );
          break;

        case 2:
          setCommitteeProposedMeetingData(meetings);
          setCommitteeProposedMeetingDataRecord(
            getMeetingByCommitteeID.totalRecords || 0,
          );
          break;

        case 3:
          setCommitteeDraftMeetingData(meetings);
          setCommitteeDraftMeetingDataRecord(
            getMeetingByCommitteeID.totalRecords || 0,
          );
          break;

        default:
          break;
      }
    } catch (error) {
      console.error("src/context/CommitteeContext.js:", error);
    }
  }, [getMeetingByCommitteeID, currentCommitteeMeetingTabActive]);

  useEffect(() => {
    try {
      if (!CommitteeMeetingMQTT) return;

      const callAddAndUpdateCommitteeMeeting = async () => {
        const { committeeID, meeting,talkGroupID } = CommitteeMeetingMQTT;
        if (Number(committeeInfo?.committeeID) !== Number(committeeID)) return;

        if (!meeting?.pK_MDID) return;

        // A published meeting always belongs on the Published tab — not
        // whichever tab happens to be active when the MQTT arrives (that
        // previously let a publish event add the meeting to the Proposed
        // or Draft tab if the user was viewing it at the time).
        let newUpdatedData= { 
          ...meeting,
          talkGroupID: talkGroupID
        }
        const newMeetingData = await mqttMeetingData(newUpdatedData, 1);

        setCommitteePublishedMeetingData((prev) => {
          const existingIndex = prev.findIndex(
            (item) => Number(item.pK_MDID) === Number(meeting.pK_MDID),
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
        const publishedMeetingID = Number(meeting.pK_MDID);
        if (
          committeeDraftMeetingData.some(
            (item) => Number(item.pK_MDID) === publishedMeetingID,
          )
        ) {
          setCommitteeDraftMeetingData((prev) =>
            prev.filter((item) => Number(item.pK_MDID) !== publishedMeetingID),
          );
          setCommitteeDraftMeetingDataRecord((prev) => Math.max(0, prev - 1));
        }
        if (
          committeeProposedMeetingData.some(
            (item) => Number(item.pK_MDID) === publishedMeetingID,
          )
        ) {
          setCommitteeProposedMeetingData((prev) =>
            prev.filter((item) => Number(item.pK_MDID) !== publishedMeetingID),
          );
          setCommitteeProposedMeetingDataRecord((prev) =>
            Math.max(0, prev - 1),
          );
        }

        dispatch(createCommitteeMeeting(null));
      };

      callAddAndUpdateCommitteeMeeting();
    } catch (error) {
      console.log(error);
    }
  }, [CommitteeMeetingMQTT]);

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
      console.error("src/context/CommitteeContext.js:", error);
    }
  }, [MeetingStatusEnded]);

  useEffect(() => {
    if (mqttMeetingDeleted !== null) {
      const { meetingID } = mqttMeetingDeleted;

      removeMeetingFromAllLists(meetingID);
    }
  }, [mqttMeetingDeleted]);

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

  useEffect(() => {
    if (!meetingStatusNotConductedMqttData) return;

    try {
      const meetingDetails = meetingStatusNotConductedMqttData.meetingDetails;

      if (!meetingDetails?.pK_MDID) return;

      // OPTIONAL: filter by committee (recommended)
      if (
        Number(committeeInfo.committeeID) !==
        Number(meetingStatusNotConductedMqttData.committeeID)
      ) {
        return;
      }

      const meetingID = meetingDetails.pK_MDID;
      const statusID = meetingDetails.statusID;

      // ✅ Update meeting in all lists (Published / Proposed / Draft)
      updateMeetingInAllLists(meetingID, (item) => ({
        ...item,
        status: String(statusID),
      }));

      // ✅ OPTIONAL: Handle "Start Meeting" button state
      setStartMeetingButton((prev) => {
        const exists = prev.some(
          (b) => Number(b.meetingID) === Number(meetingID),
        );

        // If meeting started
        if (statusID === 1) {
          if (exists) return prev;

          return [...prev, { meetingID: Number(meetingID), showButton: true }];
        }

        // Otherwise remove it
        return prev.filter((b) => Number(b.meetingID) !== Number(meetingID));
      });

      // Reset MQTT
      dispatch(meetingNotConductedMQTT(null));
    } catch (error) {
      console.error("src/context/CommitteeContext.js:", error);
    }
  }, [meetingStatusNotConductedMqttData]);

  // ─── MQTT: Agenda Contributor Added ───
  useEffect(() => {
    try {
      const callAddAgendaContributor = async () => {
        if (mqttMeetingAcAdded !== null && mqttMeetingAcAdded !== undefined) {
          let newObj = mqttMeetingAcAdded;
          try {
            if (
              newObj.standardMeetingType === 3 &&
              newObj.committeeGroupMeetingID === committeeInfo?.committeeID
            ) {
              let getData = await mqttMeetingData(newObj, 2);
              setCommitteeDraftMeetingData((prevData) => [
                getData,
                ...prevData,
              ]);
              setCommitteeDraftMeetingDataRecord((prev) => prev + 1);
            }
          } catch (error) {
            console.error("src/context/CommitteeContext.js:", error);
          }
          dispatch(meetingAgendaContributorAdded(null));
          dispatch(meetingAgendaContributorRemoved(null));
          dispatch(meetingOrganizerAdded(null));
          dispatch(meetingOrganizerRemoved(null));
        }
      };
      callAddAgendaContributor();
    } catch (error) {
      console.error("src/context/CommitteeContext.js:", error);
    }
  }, [mqttMeetingAcAdded]);

  // ─── MQTT: Agenda Contributor Removed ───
  useEffect(() => {
    if (mqttMeetingAcRemoved !== null && mqttMeetingAcRemoved !== undefined) {
      let meetingData = mqttMeetingAcRemoved;
      try {
        const updatedRows = committeeDraftMeetingData.filter(
          (obj) => obj.pK_MDID !== meetingData.pK_MDID,
        );
        setCommitteeDraftMeetingData(updatedRows);
        dispatch(meetingAgendaContributorAdded(null));
        dispatch(meetingAgendaContributorRemoved(null));
        dispatch(meetingOrganizerAdded(null));
        dispatch(meetingOrganizerRemoved(null));
      } catch (error) {
        console.error("src/context/CommitteeContext.js:", error);
      }
    }
  }, [mqttMeetingAcRemoved]);

  // ─── MQTT: Organizer Added ───
  useEffect(() => {
    try {
      const callAddOrganizer = async () => {
        if (mqttMeetingOrgAdded !== null && mqttMeetingOrgAdded !== undefined) {
          let newObj = mqttMeetingOrgAdded;
          try {
            if (
              newObj.standardMeetingType === 3 &&
              newObj.committeeGroupMeetingID === committeeInfo?.committeeID
            ) {
              let getData = await mqttMeetingData(newObj, 2);
              setCommitteeDraftMeetingData((prevData) => [
                getData,
                ...prevData,
              ]);
              setCommitteeDraftMeetingDataRecord((prev) => prev + 1);
            }
          } catch (error) {
            console.error("src/context/CommitteeContext.js:", error);
          }
          dispatch(meetingAgendaContributorAdded(null));
          dispatch(meetingAgendaContributorRemoved(null));
          dispatch(meetingOrganizerAdded(null));
          dispatch(meetingOrganizerRemoved(null));
        }
      };
      callAddOrganizer();
    } catch (error) {
      console.error("src/context/CommitteeContext.js:", error);
    }
  }, [mqttMeetingOrgAdded]);

  // ─── MQTT: Organizer Removed ───
  useEffect(() => {
    if (mqttMeetingOrgRemoved !== null && mqttMeetingOrgRemoved !== undefined) {
      let meetingData = mqttMeetingOrgRemoved;
      try {
        const updatedRows = committeeDraftMeetingData.filter(
          (obj) => obj.pK_MDID !== meetingData.pK_MDID,
        );
        setCommitteeDraftMeetingData(updatedRows);
        dispatch(meetingAgendaContributorAdded(null));
        dispatch(meetingAgendaContributorRemoved(null));
        dispatch(meetingOrganizerAdded(null));
        dispatch(meetingOrganizerRemoved(null));
      } catch (error) {
        console.error("src/context/CommitteeContext.js:", error);
      }
    }
  }, [mqttMeetingOrgRemoved]);

  useEffect(() => {
    if (
      committeeProposedMeetingStatusProposedMqttData !== null &&
      committeeProposedMeetingStatusProposedMqttData !== undefined &&
      committeeInfo !== null
    ) {
      try {
        const updateMeetingData = async () => {
          const { meeting, committeeID, groupID, standardMeetingType } =
            committeeProposedMeetingStatusProposedMqttData;
          // Only a committee meeting may land in the Committee Proposed tab.
          // Without a real committee id (e.g. a Group meeting payload, where
          // both ids are undefined/0) never match, and compare as numbers.
          if (!meeting?.pK_MDID) return;
          // standardMeetingType: 3 = Committee, 4 = Group
          if (
            (standardMeetingType !== undefined && standardMeetingType !== 3) ||
            (groupID && !committeeID)
          )
            return;
          // committeeID 0 / -1 means "no committee" (e.g. Group meeting)
          if (
            !Number(committeeID) ||
            Number(committeeID) === -1 ||
            Number(committeeID) !== Number(committeeInfo?.committeeID)
          )
            return;


          const indexToUpdate = committeeProposedMeetingData.findIndex(
            (obj) => obj.pK_MDID === meeting.pK_MDID,
          );

          // Fetching unpublished meeting data
          let getMeetingDataArray = await getAllUnpublishedMeetingData(
            [meeting],
            1,
          );

          // Assuming getMeetingDataArray is an array with a single object
          const getMeetingData = getMeetingDataArray[0];
          // Check if the meeting exists in the current meetingsRecords

          if (indexToUpdate !== -1) {
            let updatedRows = [...committeeProposedMeetingData];

            updatedRows[indexToUpdate] = getMeetingData;

            setCommitteeProposedMeetingData(updatedRows);
          } else {
            let updatedRows = [getMeetingData, ...committeeProposedMeetingData];

            setCommitteeProposedMeetingData(updatedRows);
            setCommitteeProposedMeetingDataRecord((prev) => prev + 1);
          }
        };
        updateMeetingData();
        dispatch(committeeProposedMeetingAction(null));
      } catch (error) {
        console.log(error);
      }
    }
  }, [committeeProposedMeetingStatusProposedMqttData, committeeInfo]);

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
      console.error("src/context/CommitteeContext.js:", error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [MeetingStatusSocket]);

  // useEffect(() => {
  //   if (
  //     meetingStatusProposedMqttData !== null &&
  //     meetingStatusProposedMqttData !== undefined
  //   ) {
  //     try {
  //       const updateMeetingData = async () => {
  //         let meetingData = meetingStatusProposedMqttData;

  //         const indexToUpdate = committeeProposedMeetingData.findIndex(
  //           (obj) => obj.pK_MDID === meetingData.pK_MDID,
  //         );

  //         // Fetching unpublished meeting data
  //         let getMeetingDataArray = await getAllUnpublishedMeetingData(
  //           [meetingData],
  //           1,
  //         );

  //         // Assuming getMeetingDataArray is an array with a single object
  //         const getMeetingData = getMeetingDataArray[0];
  //         // Check if the meeting exists in the current meetingsRecords

  //         if (indexToUpdate !== -1) {
  //           let updatedRows = [...committeeProposedMeetingData];

  //           // This poll-response event is broadcast to every connected
  //           // user, not just the one who voted. The vote count in
  //           // getMeetingData is correct for everyone, but its isVoted flag
  //           // reflects the sender's vote — applying it as-is would flip
  //           // other users' Vote button to Voted too. Only trust isVoted
  //           // when the logged-in user is the one who actually voted.
  //           let currentUserID = Number(localStorage.getItem("userID"));
  //           let mergedMeetingData =
  //             Number(meetingData.senderID) !== currentUserID
  //               ? {
  //                   ...getMeetingData,
  //                   meetingPoll: {
  //                     ...getMeetingData.meetingPoll,
  //                     isVoted: updatedRows[indexToUpdate]?.meetingPoll?.isVoted,
  //                   },
  //                 }
  //               : getMeetingData;

  //           updatedRows[indexToUpdate] = mergedMeetingData;

  //           setCommitteeProposedMeetingData(updatedRows);
  //         } else {
  //           let updatedRows = [getMeetingData, ...committeeProposedMeetingData];

  //           setCommitteeProposedMeetingData(updatedRows);
  //           setCommitteeProposedMeetingDataRecord((prev) => prev + 1);
  //         }
  //       };
  //       updateMeetingData();
  //       dispatch(meetingStatusProposedMqtt(null));
  //     } catch (error) {
  //       console.error("src/context/CommitteeContext.js:", error);
  //     }
  //   }
  // }, [meetingStatusProposedMqttData]);

  // Shared proposed-meeting event (broadcast for Main/Committee/Group).
  // Here it may only UPDATE a meeting already in this committee's Proposed
  // list (e.g. poll votes) — never add one. New committee meetings are added
  // by committeeProposedMeetingAction above.
  useEffect(() => {
    if (meetingStatusProposedMqttData == null) return;

    const meetingData = meetingStatusProposedMqttData;
    const exists = committeeProposedMeetingData.some(
      (obj) => Number(obj.pK_MDID) === Number(meetingData.pK_MDID),
    );
    if (!exists) return;

    const updateMeetingData = async () => {
      try {
        const getMeetingDataArray = await getAllUnpublishedMeetingData(
          [meetingData],
          1,
        );
        const getMeetingData = getMeetingDataArray?.[0];
        if (!getMeetingData) return;

        // The poll-response event goes to every user; only trust isVoted
        // when the logged-in user is the one who voted.
        const currentUserID = Number(localStorage.getItem("userID"));
        setCommitteeProposedMeetingData((prev) =>
          prev.map((obj) => {
            if (Number(obj.pK_MDID) !== Number(meetingData.pK_MDID)) return obj;
            return Number(meetingData.senderID) !== currentUserID
              ? {
                  ...getMeetingData,
                  meetingPoll: {
                    ...getMeetingData.meetingPoll,
                    isVoted: obj?.meetingPoll?.isVoted,
                  },
                }
              : getMeetingData;
          }),
        );
      } catch (error) {
        console.error("src/context/CommitteeContext.js:", error);
      }
    };
    updateMeetingData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meetingStatusProposedMqttData]);

  useEffect(() => {
    try {
      if (removeProposedMeetingState !== null) {
        setCommitteeProposedMeetingData((records) => {
          return records.filter(
            (data, index) =>
              data.pK_MDID !== removeProposedMeetingState.meeting.pK_MDID,
          );
        });
        setCommitteeProposedMeetingDataRecord((prevRecord) =>
          Math.max(0, prevRecord - 1),
        );
        dispatch(removeProposedMeeting(null));
      }
    } catch (error) {
      console.log(error);
    }
  }, [removeProposedMeetingState]);
  // useEffect(() => {
  //   if (MeetingProp !== null) {
  //     const callApi = async () => {
  //       try {
  //         let getApiResponse = await validateStringParticipantProposedApi(
  //           MeetingProp,
  //           navigate,
  //           t,
  //         )(dispatch); // Ensure you're passing dispatch here
  //         if (getApiResponse) {
  //           localStorage.setItem(
  //             "viewProposeDatePollMeetingID",
  //             getApiResponse.meetingID,
  //           );
  //           localStorage.removeItem("meetingprop");
  //           // setResponseByDate(getApiResponse.deadline);
  //           dispatch(toggleIsParticipantProposedMeetingDates(true));
  //         }
  //       } catch (error) {
  //
  //         localStorage.removeItem("meetingprop");
  //       }
  //     };

  //     callApi();
  //   }
  // }, [MeetingProp]); // Add `dispatch` to the dependency array

  // useEffect(() => {
  //   if (UserMeetPropoDatPoll !== null) {
  //     try {
  //       const callApi1 = async () => {
  //         try {
  //           let getApiResponse =
  //             await validateStringUserMeetingProposedDatesPollsApi(
  //               UserMeetPropoDatPoll,
  //               navigate,
  //               t,
  //             )(dispatch); // Ensure you're passing dispatch here

  //           if (getApiResponse) {
  //             localStorage.setItem(
  //               "viewProposeDatePollMeetingID",
  //               getApiResponse.meetingID,
  //             );
  //             localStorage.removeItem("UserMeetPropoDatPoll");
  //             dispatch(toggleIsOrganizerProposedMeetingDates(true));
  //           }
  //         } catch (error) {
  //
  //           localStorage.removeItem("UserMeetPropoDatPoll");
  //         }
  //       };

  //       callApi1();
  //     } catch (error) {}
  //   }
  // }, [UserMeetPropoDatPoll]);


  /**
   * MeetingReminderNotification MQTT (sent when a meeting's start window opens):
   * mark the meeting as upcoming and let its organizer's "Edit meeting" button
   * turn into "Start meeting" right away. Meetings are matched by ID, so only the
   * ones in this committee's lists are touched.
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
      console.error("src/context/CommitteeContext.js:", error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meetingReminderNotification]);

  // =========================
  // CONTEXT VALUE
  // =========================
  return (
    <CommitteeContext.Provider
      value={{
        minutesAgo,

        currentCommitteeMeetingTabActive,
        setCurrentCommitteeMeetingTabActive,

        committeePublishedMeetingData,
        committeePublishedMeetingDataRecord,

        committeeProposedMeetingData,
        committeeProposedMeetingDataRecord,

        committeeDraftMeetingData,
        committeeDraftMeetingDataRecord,

        // expose setters if needed
        setCommitteePublishedMeetingData,
        setCommitteeProposedMeetingData,
        setCommitteeDraftMeetingData,

        // helpers (important for MQTT reuse)
        updateMeetingInAllLists,
        removeMeetingFromAllLists,

        startMeetingButton,

        ViewCommitteePage,
        setViewCommitteePage,
        showModal,
        setShowModal,
        currentViewCommitteeTabs,
        setCurrentViewCommitteeTabs,

        currentPagePublishCommitteeMeeting,
        setCurrentPagePublishCommitteeMeeting,
        currentLengthPublishCommitteeMeeting,
        setCurrentLengthPublishCommitteeMeeting,

        currentPageProposedCommitteeMeeting,
        setCurrentPageProposedCommitteeMeeting,
        currentLengthProposedCommitteeMeeting,
        setCurrentLengthProposedCommitteeMeeting,

        currentPageDraftCommitteeMeeting,
        setCurrentPageDraftCommitteeMeeting,
        currentLengthDraftCommitteeMeeting,
        setCurrentLengthDraftCommitteeMeeting,

        loadCommitteeMeetings,
        setParticipantProposedMeetingEmailRouteData,
        participantProposedMeetingEmailRouteData,
        organizerProposedMeetingEmailRouteData, setOrganizerProposedMeetingEmailRouteData
      }}>
      {children}
    </CommitteeContext.Provider>
  );
};

// Hook
export const useCommitteeContext = () => {
  const context = useContext(CommitteeContext);

  if (!context) {
    throw new Error(
      "useCommitteeContext must be used within a CommitteeProvider",
    );
  }

  return context;
};
