import React, { useState, useEffect, useRef } from "react";
import styles from "./CastVoteAgendaModal.module.css";
import { useTranslation } from "react-i18next";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Button, Modal } from "../../../../../../../components/elements";
import { showCastVoteAgendaModal } from "../../../../../../../store/actions/NewMeetingActions";
import { Col, Row } from "react-bootstrap";
import { Radio } from "antd";
import {
  CasteVoteForAgenda,
  meetingAgendaEndedMQTT,
  meetingAgendaStartedMQTT,
} from "../../../../../../../store/actions/MeetingAgenda_action";
import { useMeetingContext } from "../../../../../../../context/MeetingContext";

const CastVoteAgendaModal = ({ AgendaVotingModalStartedData }) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const castVoteAgendaPage = useSelector(
    (state) => state.NewMeetingreducer.castVoteAgendaPage,
  );
  const AgendaVotingInfoData = useSelector(
    (state) => state.MeetingAgendaReducer.AgendaVotingInfoData,
  );
  const GetCurrentAgendaDetails = useSelector(
    (state) => state.MeetingAgendaReducer.GetCurrentAgendaDetails,
  );
  let currentUserID = Number(localStorage.getItem("userID"));

  const [castVoteData, setCastVoteData] = useState([]);

  // The effect below clears the "started" payload in its cleanup every time
  // AgendaVotingInfoData changes, so the prop can already be null by the time
  // Cast Vote is pressed. The last non-null payload is kept here so the vote
  // can still be sent.
  const startedDataRef = useRef(null);
  if (AgendaVotingModalStartedData) {
    startedDataRef.current = AgendaVotingModalStartedData;
  }

  const [selectedAnswer, setSelectedAnswer] = useState(null);

  const { setViewMeetingAgendaViewerRowData, viewMeetingAgendaViewerRowData } =
    useMeetingContext();

  const [currentAgendaDetails, setCurrentAgendaDetails] = useState([]);
  useEffect(() => {
    if (
      AgendaVotingInfoData !== undefined &&
      AgendaVotingInfoData !== null &&
      AgendaVotingInfoData.length !== 0
    ) {
      setCastVoteData(AgendaVotingInfoData);
      const selectedAnswerObject = AgendaVotingInfoData.votingAnswers.find(
        (answer) =>
          answer.votingAnswerID === AgendaVotingInfoData.selectedAnswerID,
      );
      if (selectedAnswerObject) {
        setSelectedAnswer(selectedAnswerObject);
      } else {
        setSelectedAnswer(null);
      }
    } else {
      setCastVoteData([]);
    }
    return () => {
      dispatch(meetingAgendaStartedMQTT(null));
      localStorage.removeItem("CastedAgendaVoteFromIntimination");
    };
  }, [AgendaVotingInfoData]);

  useEffect(() => {
    if (
      GetCurrentAgendaDetails !== null &&
      GetCurrentAgendaDetails !== undefined &&
      GetCurrentAgendaDetails.length !== 0
    ) {
      setCurrentAgendaDetails(GetCurrentAgendaDetails);
    } else {
      setCurrentAgendaDetails([]);
    }
  }, [GetCurrentAgendaDetails]);

  // Voting for this agenda ended (AGENDA_VOTING_ENDED MQTT): close the vote
  // modal. The "started" payload can already be cleared by the time this
  // arrives, so the agenda is also matched through the current agenda details
  // (a started payload carries agendaID, a main-agenda row carries id).
  const agendaVotingEndedData = useSelector(
    (state) => state.MeetingAgendaReducer.MeetingAgendaEndedData,
  );
  useEffect(() => {
    if (!agendaVotingEndedData || !castVoteAgendaPage) return;

    const endedAgendaID = String(agendaVotingEndedData.agendaID ?? "");
    const endedMeetingID = Number(agendaVotingEndedData.meetingID);
    const candidateAgendaIDs = [
      AgendaVotingModalStartedData?.agendaID,
      currentAgendaDetails?.agendaID,
      currentAgendaDetails?.id,
    ]
      .filter((id) => id !== undefined && id !== null)
      .map(String);
    const sameMeeting =
      !endedMeetingID ||
      endedMeetingID === Number(localStorage.getItem("currentMeetingID"));

    if (sameMeeting && candidateAgendaIDs.includes(endedAgendaID)) {
      dispatch(showCastVoteAgendaModal(false));
      dispatch(meetingAgendaEndedMQTT(null));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agendaVotingEndedData]);

  const handleRadioChange = (e) => {
    const selectedAnswerID = e.target.value;
    const selectedObject = castVoteData.votingAnswers.find(
      (votingAnswer) => votingAnswer.votingAnswerID === selectedAnswerID,
    );
    setSelectedAnswer(selectedObject);
  };

  const castVoteHandler = () => {
    // nothing chosen yet: nothing to send (selectedAnswer.votingAnswerID below
    // would throw)
    if (!selectedAnswer) return;
    const startedData = AgendaVotingModalStartedData ?? startedDataRef.current;
    if (
      JSON.parse(localStorage.getItem("CastedAgendaVoteFromIntimination")) ===
        true &&
      startedData
    ) {
      let Data = {
        AgendaID: startedData.agendaID,
        AgendaVotingID: Number(startedData.votingID),
        Votes: [
          {
            UserID: currentUserID,
            SelectedAnswerID: selectedAnswer.votingAnswerID,
          },
        ],
      };
      const isMainAgenda = viewMeetingAgendaViewerRowData.some(
        (agenda) =>
          String(agenda.id) === String(startedData.agendaID),
      );
      console.log(
        { isMainAgenda, Data },
        "CasteVoteForAgendaCasteVoteForAgenda",
      );
      dispatch(
        CasteVoteForAgenda(
          Data,
          navigate,
          t,
          isMainAgenda,
          setViewMeetingAgendaViewerRowData,
        ),
      );
    } else {
      let Data = {
        AgendaID:
          currentAgendaDetails && "id" in currentAgendaDetails
            ? currentAgendaDetails.id
            : currentAgendaDetails
              ? currentAgendaDetails.subAgendaID
              : 0,
        AgendaVotingID: currentAgendaDetails.agendaVotingID,
        Votes: [
          {
            UserID: currentUserID,
            SelectedAnswerID: selectedAnswer.votingAnswerID,
          },
        ],
      };
      let isMainAgenda = currentAgendaDetails && "id" in currentAgendaDetails;

      dispatch(
        CasteVoteForAgenda(
          Data,
          navigate,
          t,
          isMainAgenda,
          setViewMeetingAgendaViewerRowData,
        ),
      );
    }
  };

  return (
    <section>
      <Modal
        show={castVoteAgendaPage}
        setShow={dispatch(showCastVoteAgendaModal)}
        modalFooterClassName={"d-none"}
        modalHeaderClassName={"d-none"}
        onHide={() => {
          dispatch(showCastVoteAgendaModal(false));
        }}
        ModalBody={
          <>
            <Row>
              <Col lg={12} md={12} sm={12}>
                <span className={styles["IntroHeading"]}>
                  {castVoteData.agendaTitle}
                </span>
              </Col>
            </Row>
            <Row>
              <Col lg={12} md={12} sm={12}>
                <span className={styles["MainHeading"]}>
                  {castVoteData.voteQuestion}
                </span>
              </Col>
            </Row>
            {castVoteData !== null &&
            castVoteData !== undefined &&
            castVoteData.length !== 0
              ? castVoteData.votingAnswers.map((votingAnswerData, index) => (
                  <Row key={index} className='mt-3'>
                    <Col
                      lg={1}
                      md={1}
                      sm={1}
                      className='d-flex justify-content-center align-items-center'>
                      <Radio
                        value={votingAnswerData.votingAnswerID}
                        onChange={handleRadioChange}
                        checked={
                          selectedAnswer &&
                          selectedAnswer.votingAnswerID ===
                            votingAnswerData.votingAnswerID
                        }
                      />
                    </Col>
                    <Col lg={11} md={11} sm={11}>
                      <section className={styles["outerboxForOptions"]}>
                        <Row>
                          <Col lg={12} md={12} sm={12}>
                            <span className={styles["AnswerStyles"]}>
                              {votingAnswerData.votingAnswer}
                            </span>
                          </Col>
                        </Row>
                      </section>
                    </Col>
                  </Row>
                ))
              : null}
            <Row className='mt-3'>
              <Col
                lg={12}
                md={12}
                sm={12}
                className='d-flex justify-content-end gap-2'>
                <Button
                  text={t("Cancel")}
                  className={styles["Cast_vote_CancelButton"]}
                  onClick={() => {
                    dispatch(showCastVoteAgendaModal(false));
                  }}
                />
                <Button
                  text={t("Save")}
                  className={styles["Cast_vote_SaveButton"]}
                  onClick={castVoteHandler}
                />
              </Col>
            </Row>
          </>
        }
        size={"md"}
      />
    </section>
  );
};

export default CastVoteAgendaModal;
