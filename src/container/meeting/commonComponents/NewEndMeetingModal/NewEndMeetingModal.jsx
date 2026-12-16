import React, { useContext } from "react";
import styles from "./NewEndMeetingModal.module.css";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { Button, Modal } from "../../../../components/elements";
import {
  LeaveCurrentMeeting,
  LeaveMeetingVideo,
  showEndMeetingModal,
} from "../../../../store/actions/NewMeetingActions";
import { Col, Row } from "react-bootstrap";
import { getCurrentDateTimeUTC } from "../../../../commen/functions/date_formater";
import {
  clearPendingNotificationClick,
  takePendingNotificationClick,
} from "../../../../commen/functions/pendingNotificationClick";
import { useNavigate } from "react-router-dom";
import { getWaitingRoomState } from "../../../../commen/functions/waitingRoom";
import {
  MeetingContext,
  useMeetingContext,
} from "../../../../context/MeetingContext";
import {
  isSharedScreenTriggeredApi,
  leavePresenterViewMainApi,
  leavePresentationWaitingRoomMainApi,
  participantWaitingListBox,
  screenShareTriggeredGlobally,
  setRaisedUnRaisedParticiant,
  stopPresenterViewMainApi,
  toggleParticipantsVisibility,
} from "../../../../store/actions/VideoFeature_actions";

const NewEndMeetingModal = () => {
  const { meetingID: reduxMeetingID } = useSelector(
    (state) => state.NewMeetingreducer.currentMeetingInfo,
  );
  // "currentMeetingID" is written with the joined meeting's id at the moment of the
  // join, so it is the safest source for the meeting being left. If Redux's
  // currentMeetingInfo disagrees (it was left holding a previously opened meeting),
  // trust the join-time id and say so, instead of leaving / loading the wrong meeting.
  const joinedMeetingID = Number(localStorage.getItem("currentMeetingID"));
  const meetingID =
    joinedMeetingID > 0 ? joinedMeetingID : reduxMeetingID;
  if (joinedMeetingID > 0 && Number(reduxMeetingID) !== joinedMeetingID) {
    console.warn(
      "[NewEndMeetingModal] currentMeetingInfo.meetingID (" +
        reduxMeetingID +
        ") differs from the joined meeting (" +
        joinedMeetingID +
        "); using the joined one.",
    );
  }
  const { setCancelConfirmationModal, setEditorRole } = useMeetingContext();

  const {
    setStartRecordingState,
    setPauseRecordingState,
    setResumeRecordingState,
    setStopRecordingState,
    iframeRef,
  } = useContext(MeetingContext);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const dispatch = useDispatch();

  const presenterViewFlag = useSelector(
    (state) => state.videoFeatureReducer.presenterViewFlag,
  );
  const presenterViewHostFlag = useSelector(
    (state) => state.videoFeatureReducer.presenterViewHostFlag,
  );

  const presenterStartedFlag = useSelector(
    (state) => state.videoFeatureReducer.presenterStartedFlag,
  );

  const presenterViewJoinFlag = useSelector(
    (state) => state.videoFeatureReducer.presenterViewJoinFlag,
  );

  const globallyScreenShare = useSelector(
    (state) => state.videoFeatureReducer.globallyScreenShare,
  );

  const endMeetingModal = useSelector(
    (state) => state.NewMeetingreducer.endMeetingModal,
  );

  //When Host Stop Recording
  const onHandleClickForStopRecording = () => {
    setStartRecordingState(true);
    setPauseRecordingState(false);
    setResumeRecordingState(false);
    setStopRecordingState(false);

    let isCaller = JSON.parse(localStorage.getItem("isCaller"));
    let isZoomEnabled = JSON.parse(localStorage.getItem("isZoomEnabled"));
    let CallType = Number(localStorage.getItem("CallType"));

    let isMeeting = JSON.parse(localStorage.getItem("isMeeting"));
    let isMeetingVideo = JSON.parse(localStorage.getItem("isMeetingVideo"));
    let isMeetingVideoHostCheck = JSON.parse(
      localStorage.getItem("isMeetingVideoHostCheck"),
    );
    if (isZoomEnabled) {
      if (
        (isMeeting && isMeetingVideo && isMeetingVideoHostCheck) ||
        (presenterViewFlag && presenterViewHostFlag)
      ) {
        const iframe = iframeRef.current;
        if (iframe && iframe.contentWindow) {
          iframe.contentWindow.postMessage("RecordingStopMsgFromIframe", "*");
        }
      } else {
        if (isCaller) {
          if (CallType === 1 || CallType === 2) {
            const iframe = iframeRef.current;
            if (iframe && iframe.contentWindow) {
              iframe.contentWindow.postMessage(
                "RecordingStopMsgFromIframe",
                "*",
              );
            }
          }
        }
      }
    }
  };

  // Waits for a leave step to finish so the steps run in order, but never blocks leaving: a failed or slow step is skipped
  const waitForLeaveStep = async (step) => {
    try {
      await Promise.race([
        step,
        new Promise((resolve) => setTimeout(resolve, 8000)),
      ]);
    } catch (error) {
      console.error("NewEndMeetingModal leave step failed:", error);
    }
  };

  const handleClickContinue = async () => {
    // setCancelConfirmationModal(false);

    let isMeeting = JSON.parse(localStorage.getItem("isMeeting"));
    let isMeetingVideo = JSON.parse(localStorage.getItem("isMeetingVideo"));
    let isMeetingVideoHostCheck = JSON.parse(
      localStorage.getItem("isMeetingVideoHostCheck"),
    );
    let newRoomID = localStorage.getItem("newRoomId");
    let isGuid = localStorage.getItem("isGuid");
    let participantUID = localStorage.getItem("participantUID");
    let UID = isMeetingVideoHostCheck ? isGuid : participantUID;
    let newName = localStorage.getItem("name");
    let participantRoomId = localStorage.getItem("participantRoomId");
    let callAcceptedRoomID = localStorage.getItem("acceptedRoomID");
    let isZoomEnabled = JSON.parse(localStorage.getItem("isZoomEnabled"));
    let isSharedSceenEnable = JSON.parse(
      localStorage.getItem("isSharedSceenEnable"),
    );

    // Leaving while still in the presentation waiting room
    await dispatch(leavePresentationWaitingRoomMainApi(navigate, t));

    if (presenterViewHostFlag || presenterViewJoinFlag) {
      let isMeetingVideoHostCheck = JSON.parse(
        localStorage.getItem("isMeetingVideoHostCheck"),
      );
      let participantUID = localStorage.getItem("participantUID");
      let roomID = localStorage.getItem("acceptedRoomID");
      let currentUserName = localStorage.getItem("name");
      let isGuid = localStorage.getItem("isGuid");
      let RoomID = presenterViewFlag
        ? roomID
        : isMeetingVideoHostCheck
          ? newRoomID
          : participantRoomId;
      let UID = isMeetingVideoHostCheck ? isGuid : participantUID;
      dispatch(participantWaitingListBox(false));
      dispatch(toggleParticipantsVisibility(false));
      // if (presenterMeetingId === currentMeeting) {

      if (presenterViewHostFlag) {
        if (presenterStartedFlag) {
          let data = {
            MeetingID: meetingID,
            RoomID: RoomID,
          };
          sessionStorage.setItem("StopPresenterViewAwait", true);

          // The thunk returns at once, so wait for its onDone (called after the response is handled)
          await waitForLeaveStep(
            new Promise((resolve) => {
              dispatch(
                stopPresenterViewMainApi(
                  navigate,
                  t,
                  data,
                  0,
                  undefined,
                  undefined,
                  undefined,
                  undefined,
                  resolve,
                ),
              );
            }),
          );
        } else {
          let data = {
            RoomID: String(RoomID),
            UserGUID: String(UID),
            Name: String(currentUserName),
          };
          await waitForLeaveStep(
            new Promise((resolve) => {
              dispatch(
                leavePresenterViewMainApi(
                  navigate,
                  t,
                  data,
                  2,
                  undefined,
                  undefined,
                  undefined,
                  resolve,
                ),
              );
            }),
          );
        }
      } else if (presenterViewJoinFlag) {
        sessionStorage.removeItem("alreadyInMeetingVideo");
        let data = {
          RoomID: String(callAcceptedRoomID),
          UserGUID: String(isMeetingVideoHostCheck ? isGuid : participantUID),
          Name: String(currentUserName),
        };
        await waitForLeaveStep(
          new Promise((resolve) => {
            dispatch(
              leavePresenterViewMainApi(
                navigate,
                t,
                data,
                1,
                undefined,
                undefined,
                undefined,
                resolve,
              ),
            );
          }),
        );
      }
    }
    if (isMeeting) {
      if (isMeetingVideo && isMeetingVideoHostCheck) {
        onHandleClickForStopRecording();

        // For Stop Screen Share If Host Stop in Meeting Video
        if (isZoomEnabled) {
          if (isSharedSceenEnable && !globallyScreenShare) {
            let data = {
              RoomID: newRoomID,
              ShareScreen: false,
              UID: UID,
            };
            dispatch(screenShareTriggeredGlobally(false));
            dispatch(isSharedScreenTriggeredApi(navigate, t, data));
          }
        }

        let Data = {
          RoomID: String(newRoomID),
          UserGUID: String(UID),
          Name: String(newName),
          IsHost: isMeetingVideoHostCheck ? true : false,
          MeetingID: Number(meetingID),
        };
        // LeaveMeeting must go only after LeaveMeetingVideo has been answered
        await waitForLeaveStep(
          new Promise((resolve) => {
            dispatch(
              LeaveMeetingVideo(
                Data,
                navigate,
                t,
                4,
                undefined,
                undefined,
                undefined,
                resolve,
              ),
            );
          }),
        );
      } else if (isMeetingVideo || getWaitingRoomState("meetingVideo")) {
        // For Stop Screen Share If Non Host Stop in Meeting Video
        if (isZoomEnabled) {
          if (isSharedSceenEnable && !globallyScreenShare) {
            let data = {
              RoomID: participantRoomId,
              ShareScreen: false,
              UID: UID,
            };
            dispatch(screenShareTriggeredGlobally(false));
            dispatch(isSharedScreenTriggeredApi(navigate, t, data));
          }
        }

        let Data = {
          RoomID: String(participantRoomId),
          UserGUID: String(UID),
          Name: String(newName),
          IsHost: isMeetingVideoHostCheck ? true : false,
          MeetingID: Number(meetingID),
        };
        await dispatch(setRaisedUnRaisedParticiant(false));
        // LeaveMeeting must go only after LeaveMeetingVideo has been answered
        await waitForLeaveStep(
          new Promise((resolve) => {
            dispatch(
              LeaveMeetingVideo(
                Data,
                navigate,
                t,
                4,
                undefined,
                undefined,
                undefined,
                resolve,
              ),
            );
          }),
        );
      }
    }

    let leaveMeetingData = {
      FK_MDID: Number(meetingID),
      DateTime: getCurrentDateTimeUTC(),
    };
    await dispatch(
      LeaveCurrentMeeting(
        navigate,
        t,
        leaveMeetingData,
        "formLeaveMeetingModal",
        {
          setEditorRole,
          setCancelConfirmationModal,
          // A notification click (e.g. another meeting's poll) that asked the user to
          // leave first runs once the leave has really finished, not before: running
          // it earlier lets the leave response wipe the meeting it just joined.
          onLeft: () => {
            const pendingNotificationClick = takePendingNotificationClick();
            if (pendingNotificationClick) pendingNotificationClick();
          },
        },
      ),
    );
    localStorage.removeItem("NotificationAdvanceMeetingID");
    localStorage.removeItem("QuickMeetingCheckNotification");
    localStorage.removeItem("viewadvanceMeetingPolls");
    localStorage.removeItem("NotificationClickPollID");
    localStorage.removeItem("AdvanceMeetingOperations");
    localStorage.removeItem("NotificationClickTaskID");
    localStorage.removeItem("viewadvanceMeetingTask");
    localStorage.setItem("isMeeting", false);
    sessionStorage.removeItem("isMeeting");
  };
  const handleClickDiscard = () => {
    clearPendingNotificationClick();
    localStorage.setItem("navigateLocation", "Meeting");
    dispatch(showEndMeetingModal(false));
  };
  return (
    <section>
      <Modal
        show={endMeetingModal}
        setShow={dispatch(showEndMeetingModal)}
        modalHeaderClassName={"d-block"}
        modalFooterClassName={"d-block"}
        backdrop='static'
        keyboard={false}
        className={styles["classOfMeetingModal"]}
        onHide={() => {
          clearPendingNotificationClick();
          dispatch(showEndMeetingModal(false));
        }}
        ModalBody={
          <>
            <Row>
              <Col
                lg={12}
                md={12}
                sm={12}
                className='d-flex justify-content-center'>
                <span className={styles["EndMeetingTextStyles"]}>
                  {t("Are-you-sure-you-want-to-leave")}
                </span>
              </Col>
            </Row>
            <Row>
              <Col
                lg={12}
                md={12}
                sm={12}
                className='d-flex justify-content-center'>
                <span className={styles["EndMeetingTextStyles"]}>
                  {t("The-meeting")}
                </span>
              </Col>
            </Row>
          </>
        }
        ModalFooter={
          <>
            <Row>
              <Col
                lg={12}
                md={12}
                sm={12}
                className='d-flex justify-content-center gap-2'>
                <Button
                  text={t("No")}
                  className={styles["Yes_unsave_File_Upload"]}
                  onClick={handleClickDiscard}
                />
                <Button
                  text={t("Yes")}
                  className={styles["No_unsave_File_Upload"]}
                  onClick={handleClickContinue}
                />
              </Col>
            </Row>
          </>
        }
      />
    </section>
  );
};

export default NewEndMeetingModal;
