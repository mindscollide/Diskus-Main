import React, { useEffect } from "react";
import styles from "./VotingPollAgendaIntiminationModal.module.css";
import { useSelector } from "react-redux";
import {
  AgendaPollVotingStartedAction,
  showCastVoteAgendaModal,
} from "../../../../../../store/actions/NewMeetingActions";
import { useDispatch } from "react-redux";
import { Button, Modal } from "../../../../../../components/elements";
import { Col, Row } from "react-bootstrap";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { GetAgendaAndVotingInfo, GetCurrentAgendaDetails, meetingAgendaEndedMQTT, meetingAgendaStartedMQTT } from "../../../../../../store/actions/MeetingAgenda_action";
const VotingPollAgendaIntiminationModal = ({
  AgendaVotingModalStartedData,
}) => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const navigate = useNavigate();
  //Global Stated for this Initmination Modal
  const votingStartedAgendaIntiminationModalState = useSelector(
    (state) => state.NewMeetingreducer.agendavotingPollStartedData
  );
  const agendaVotingEndedData = useSelector((state) => state.MeetingAgendaReducer.MeetingAgendaEndedData);

  //Handle Discard Button
  const handleCastYourAgendaVoteBtn = () => {
    localStorage.setItem("CastedAgendaVoteFromIntimination", true);
    let Data = {
      MeetingID: Number(AgendaVotingModalStartedData.meetingID),
      AgendaID: AgendaVotingModalStartedData.agendaID,
      AgendaVotingID: Number(AgendaVotingModalStartedData.votingID),
    };
    dispatch(GetAgendaAndVotingInfo(Data, navigate, t));
    dispatch(GetCurrentAgendaDetails(AgendaVotingModalStartedData));
  };

  const handleDiscardFunction = () => {
    dispatch(AgendaPollVotingStartedAction(false));
  };

  useEffect(() => {
    return () => {
      dispatch(meetingAgendaStartedMQTT(null))
    }
  }, [])

  useEffect(() => {
    // Without this guard two missing values (undefined === undefined) would
    // count as a match, and ids may arrive as number vs string.
    if (
      agendaVotingEndedData &&
      AgendaVotingModalStartedData &&
      String(agendaVotingEndedData.agendaID) ===
        String(AgendaVotingModalStartedData.agendaID) &&
      Number(agendaVotingEndedData.meetingID) ===
        Number(AgendaVotingModalStartedData.meetingID)
    ) {
      dispatch(AgendaPollVotingStartedAction(false));
      dispatch(meetingAgendaEndedMQTT(null));
      // dispatch(meetingAgendaStartedMQTT(null));


    }
  }, [agendaVotingEndedData]);

  return (
    <section>
      <Modal
        show={votingStartedAgendaIntiminationModalState}
        setShow={dispatch(AgendaPollVotingStartedAction)}
        modalFooterClassName={"d-block"}
        modalHeaderClassName={"d-block"}
        centered={true}
        onHide={() => {
          dispatch(AgendaPollVotingStartedAction(false));
        }}
        size={"xl"}
        ModalBody={
          <>
            <Row>
              <Col
                lg={8}
                md={8}
                sm={8}
                className="d-flex flex-column flex-wrap"
              >
                <span className={styles["VotingStartedModalheading"]}>
                  {t("Voting-for-the-agenda-of-the-meeting-has-now-started")}
                </span>
                <span className={styles["MeetingTitleSubheading"]}>
                  {t("Meeting-title")}&nbsp;:&nbsp;
                  <span className={styles["meetingTitleInnerSpan"]}>
                    {AgendaVotingModalStartedData?.meetingTitle}
                  </span>
                </span>
              </Col>
              <Col
                lg={4}
                md={4}
                sm={4}
                className="d-flex gap-3 align-items-center justify-content-center"
              >
                <Button
                  text={t("Discard")}
                  className={styles["DiscardButtonVotingStartedModal"]}
                  onClick={handleDiscardFunction}
                />
                <Button
                  text={t("Cast-your-vote")}
                  className={styles["CastVoteButtonVotingStartedModal"]}
                  onClick={handleCastYourAgendaVoteBtn}
                />
              </Col>
            </Row>
          </>
        }
        ModalFooter={<></>}
      />
    </section>
  );
};

export default VotingPollAgendaIntiminationModal;
