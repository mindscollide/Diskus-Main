import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Card, Container, Row, Col, Spinner } from "react-bootstrap";
import { Button } from "./../../elements";
import styles from "./GuestJoinRequest.module.css";
import { useTranslation } from "react-i18next";
import CrossIcon from "./../../layout/talk/talk-Video/video-images/CloseIcon.png";
import ProfileIcon from "./../../layout/talk/talk-Video/video-images/Profile_Icon.png";
import {
  guestJoinPopup,
  participantAcceptandReject,
  participantPresentationAcceptandReject,
  participantWaitingListBox,
} from "../../../store/actions/VideoFeature_actions";
import {
  admitRejectAttendeeMainApi,
  admitRejectPresentationAttendeeMainApi,
  setAdmittedParticipant,
} from "../../../store/actions/Guest_Video";

// Avatars shown in the "Multiple people want to join" popup before the rest become "+N"
const MAX_POPUP_AVATARS = 3;

const GuestJoinRequest = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  let roomID = localStorage.getItem("newRoomId");

  const [waitingOnParticipant, setWaitingOnParticipant] = useState([]);
  const GuestVideoReducer = useSelector((state) => state.GuestVideoReducer);
  const videoFeatureReducer = useSelector((state) => state.videoFeatureReducer);
  // Presentation requests are listed only once StartPresenterView has answered and this user is the presentation host
  const presenterViewHostFlag = useSelector(
    (state) => state.videoFeatureReducer.presenterViewHostFlag,
  );
  // StartPresenterView has not answered yet: the popup stays hidden until it does
  const presenterStartPending = useSelector(
    (state) => state.videoFeatureReducer.presenterStartPending,
  );

  const [loadingAdmit, setLoadingAdmit] = useState(false);
  const [loadingDeny, setLoadingDeny] = useState(false);

  const [filteredWaitingParticipants, setFilteredWaitingParticipants] =
    useState([]);

  const [getRoomId, setGetRoomId] = useState("");

  // let roomID = localStorage.getItem("activeRoomID");
  console.log(
    GuestVideoReducer?.admitGuestUserRequestData,
    "waitingOnParticipantwaitingOnParticipant",
  );
  const {
    name = "",
    meetingID = "",
    guid = "",
    UserID = 0,
    email = "",
    hideCamera = false,
    raiseHand = false,
    mute = false,
    isGuest = true,
  } = GuestVideoReducer?.admitGuestUserRequestData || {};

  console.log(GuestVideoReducer?.admitGuestUserRequestData, "Datatatacatcas");
  console.log(
    name,
    meetingID,
    guid,
    UserID,
    email,
    hideCamera,
    raiseHand,
    mute,
    isGuest,
    "Datatatacatcas",
  );

  useEffect(() => {
    if (GuestVideoReducer?.admitGuestUserRequestData !== null) {
      setGetRoomId(GuestVideoReducer.admitGuestUserRequestData.roomID);
    } else {
      setGetRoomId("");
    }
  }, [GuestVideoReducer?.admitGuestUserRequestData]);

  // Update filteredWaitingParticipants based on waitingParticipants
  useEffect(() => {
    const list = videoFeatureReducer.waitingParticipantsList || [];
    // CR(0012249): presentation join requests are shown in this same
    // popup — tagged isPresentationRequest so handleAdmit can route them
    // to the presentation-specific admit/reject API instead.
    const presentationList = presenterViewHostFlag
      ? (videoFeatureReducer.presentationWaitingParticipantsList || []).map(
          (p) => ({ ...p, isPresentationRequest: true }),
        )
      : [];
    const combined = [...list, ...presentationList];

    if (combined.length > 0) {
      // Deduplicate by meetingID + userID

      setFilteredWaitingParticipants(combined);
    } else {
      setFilteredWaitingParticipants([]);
    }
  }, [
    videoFeatureReducer.waitingParticipantsList,
    videoFeatureReducer.presentationWaitingParticipantsList,
    presenterViewHostFlag,
  ]);

  const handleAdmit = (flag, participantInfo = null) => {
    // Set loading state
    if (flag === 1) setLoadingAdmit(true);
    else if (flag === 2) setLoadingDeny(true);

    // Determine which participants to process
    const participantsToProcess = participantInfo
      ? [participantInfo] // Single participant
      : filteredWaitingParticipants; // All participants

    // CR(0012249): presentation join requests are handled by a separate
    // API/reducer list — never mixed into the existing meeting-video
    // admit/reject call below.
    const meetingParticipants = participantsToProcess.filter(
      (p) => !p.isPresentationRequest,
    );
    const presentationParticipants = participantsToProcess.filter(
      (p) => p.isPresentationRequest,
    );

    if (meetingParticipants.length > 0) {
      // Pehle waiting list se remove karo
      dispatch(
        participantAcceptandReject(
          meetingParticipants.map((p) => ({
            ...p,
            meetingID: p.meetingID,
            userID: p.userID,
          })),
        ),
      );

      // Prepare API data. Rows loaded from the waiting-list API (e.g. after
      // the host rejoins) carry no meetingID — fall back to the current one.
      const Data = {
        MeetingId:
          meetingParticipants[0]?.meetingID ||
          Number(localStorage.getItem("currentMeetingID")),
        RoomId: String(roomID),
        IsRequestAccepted: flag === 1,
        AttendeeResponseList: meetingParticipants.map((p) => ({
          IsGuest: p.isGuest,
          UID: p.guid,
          UserID: p.userID,
        })),
      };

      // Call API
      dispatch(
        admitRejectAttendeeMainApi(
          Data,
          navigate,
          t,
          flag,
          "",
          setLoadingAdmit,
          setLoadingDeny,
        ),
      );
    }

    if (presentationParticipants.length > 0) {
      dispatch(
        participantPresentationAcceptandReject(
          presentationParticipants.map((p) => ({
            ...p,
            meetingID: p.meetingID,
            userID: p.userID,
          })),
          flag === 2,
        ),
      );

      const presentationData = {
        MeetingID:
          presentationParticipants[0]?.meetingID ||
          Number(localStorage.getItem("currentMeetingID")),
        RoomID: String(localStorage.getItem("acceptedRoomID")),
        IsRequestAccepted: flag === 1,
        AttendeeResponseList: presentationParticipants.map((p) => ({
          IsGuest: p.isGuest,
          UID: p.guid,
          UserID: p.userID,
        })),
      };

      dispatch(
        admitRejectPresentationAttendeeMainApi(
          navigate,
          t,
          presentationData,
        ),
      );

      // admitRejectPresentationAttendeeMainApi doesn't take
      // setLoadingAdmit/setLoadingDeny (unlike the meeting-video call
      // above), so clear the spinner locally once dispatched.
      if (meetingParticipants.length === 0) {
        setLoadingAdmit(false);
        setLoadingDeny(false);
      }
    }
  };

  useEffect(() => {
    const audioElement = new Audio("/Admit-Request.wav");

    // Play audio after the user has interacted with the page
    const playAudio = () => {
      audioElement.loop = false;
      audioElement.play().catch((error) => {});
      document.removeEventListener("click", playAudio); // Remove event listener after playing
    };

    document.addEventListener("click", playAudio);

    return () => {
      audioElement.pause();
      audioElement.currentTime = 0;
      document.removeEventListener("click", playAudio); // Clean up
    };
  }, []);

  const handleCLickView = () => {
    dispatch(participantWaitingListBox(true));
    dispatch(guestJoinPopup(false));
  };

  useEffect(() => {
    const list = videoFeatureReducer.waitingParticipantsList || [];
    const presentationList = presenterViewHostFlag
      ? (videoFeatureReducer.presentationWaitingParticipantsList || []).map(
          (p) => ({ ...p, isPresentationRequest: true }),
        )
      : [];
    const combined = [...list, ...presentationList];

    if (combined.length > 0) {
      setWaitingOnParticipant(combined);
    } else {
      setWaitingOnParticipant([]);
    }
  }, [
    videoFeatureReducer.waitingParticipantsList,
    videoFeatureReducer.presentationWaitingParticipantsList,
    presenterViewHostFlag,
  ]);

  if (presenterStartPending) return null;

  return (
    <div className={styles["box-positioning"]}>
      <Container className="d-flex justify-content-center align-items-center">
        {waitingOnParticipant?.length === 1 ? (
          <>
            <Card className={styles["card-ui"]}>
              <img
                onClick={() => dispatch(guestJoinPopup(false))}
                className={styles["handle-close"]}
                src={CrossIcon}
                alt=""
              />
              <Card.Body className="text-center">
                <div>
                  <img
                    src={ProfileIcon}
                    alt=""
                    style={{
                      borderRadius: "50%",
                      width: "75px",
                      height: "75px",
                      objectFit: "cover",
                    }}
                  />
                </div>
                <p className={styles["title-alert"]}>
                  <strong>
                    {filteredWaitingParticipants.map((participant, index) =>
                      // `name` comes from the meeting-video guest request, so a presentation guest uses its own row
                      participant.isGuest === false ||
                      participant.isPresentationRequest ? (
                        <div key={index}>{participant.name}</div>
                      ) : (
                        <>{name + " "}</>
                      ),
                    )}
                  </strong>
                  {t("has-requested-to-join-this-video-call")}
                </p>
                <Row className="justify-content-center">
                  <Col xs={5}>
                    <Button
                      className={styles["title-deny"]}
                      onClick={() =>
                        handleAdmit(2, filteredWaitingParticipants[0])
                      }
                      text={
                        loadingDeny ? (
                          <Spinner
                            animation="border"
                            size="sm"
                            variant="success"
                          />
                        ) : (
                          <>{t("Deny")}</>
                        )
                      }
                      disableBtn={loadingDeny}
                    />
                  </Col>
                  <Col xs={5}>
                    <Button
                      className={styles["title-admit"]}
                      onClick={() =>
                        handleAdmit(1, filteredWaitingParticipants[0])
                      }
                      text={
                        loadingAdmit ? (
                          <Spinner animation="border" size="sm" />
                        ) : (
                          <>{t("Admit")}</>
                        )
                      }
                      disableBtn={loadingAdmit}
                    />
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </>
        ) : waitingOnParticipant?.length > 0 ? (
          <Card className={styles["card-ui-400"]}>
            <div className={styles["content-section"]}>
              <div className={styles["avatars"]}>
                {/* At most 3 avatars; everyone else is counted in a purple "+N" */}
                {waitingOnParticipant
                  .slice(0, MAX_POPUP_AVATARS)
                  .map((participantData, index) => {
                    return (
                      <img
                        key={participantData?.guid ?? index}
                        src={ProfileIcon}
                        alt="Avatar 1"
                        className={styles["avatar"]}
                      />
                    );
                  })}
                {waitingOnParticipant.length > MAX_POPUP_AVATARS && (
                  <span className={styles["avatar-count"]}>
                    +{waitingOnParticipant.length - MAX_POPUP_AVATARS}
                  </span>
                )}
              </div>
              <p className={styles["text"]}>
                {t("Multiple-people-want-to-join-the-meeting")}
              </p>
              <Button
                className={styles["title-deny"]}
                text={t("View")}
                onClick={handleCLickView}
              />
            </div>
          </Card>
        ) : null}
      </Container>
    </div>
  );
};

export default GuestJoinRequest;
