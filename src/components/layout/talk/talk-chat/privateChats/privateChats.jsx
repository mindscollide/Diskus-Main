import React, { useState, useEffect } from "react";
import TalkSearchPortal from "../TalkSearchPortal";
import { useDispatch, useSelector } from "react-redux";
import { Row, Col } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import moment from "moment";
import {
  newTimeFormaterAsPerUTCTalkTime,
  newTimeFormaterAsPerUTCTalkDate,
} from "../../../../../commen/functions/date_formater";
import { chatBoxActiveFlag } from "../../../../../store/actions/Talk_Feature_actions";
import {
  GetOTOUserMessages,
  activeChat,
} from "../../../../../store/actions/Talk_action";
import { ResultMessage, TextField } from "../../../../elements";
import SingleIcon from "../../../../../assets/images/Single-Icon.png";
import DoubleTickIcon from "../../../../../assets/images/DoubleTick-Icon.png";
import DoubleTickDeliveredIcon from "../../../../../assets/images/DoubleTickDelivered-Icon.png";
import SingleTickIcon from "../../../../../assets/images/SingleTick-Icon.png";
import TimerIcon from "../../../../../assets/images/Timer-Icon.png";
import PrivateMessagesIcon from "../../../../../assets/images/Private-Messages.png";
import { useTranslation } from "react-i18next";

/**
 * @component PrivateChats
 * @description Renders the list of one-to-one (private) chat conversations in
 * the Talk sidebar. Filters all user chats from Redux state to show only
 * message type 'O' (one-to-one) entries. Supports inline search/filtering,
 * displays the last message preview with delivery status tick icons (timer,
 * single-tick, double-tick delivered, double-tick seen), and formats message
 * timestamps relative to today and yesterday. Clicking a row dispatches
 * actions to load the full OTO message history and open the chat box.
 */
const PrivateChats = () => {
  const dispatch = useDispatch();

  const navigate = useNavigate();

  const { t } = useTranslation();

  //Current language
  let lang = localStorage.getItem("i18nextLng");

  const talkStateData = useSelector((state) => state.talkStateData);
  const talkFeatureStates = useSelector((state) => state.talkFeatureStates);

  let currentUserId = localStorage.getItem("userID");
  let currentOrganizationId = localStorage.getItem("organizationID");

  const date = new Date();
  //CURRENT DATE TIME UTC
  let currentDateTime = new Date();
  let changeDateFormatCurrent = moment(currentDateTime).utc().locale("en");
  let currentDateTimeUtc = moment(changeDateFormatCurrent).format(
    "YYYYMMDDHHmmss"
  );
  let currentUtcDate = currentDateTimeUtc.slice(0, 8);
  //YESTERDAY'S DATE
  let yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1); // Subtract 1 day
  let changeDateFormatYesterday = moment(yesterdayDate).utc().locale("en");
  let yesterdayDateUtc = moment(changeDateFormatYesterday).format("YYYYMMDD");

  //Private Messages State
  const [searchChatValue, setSearchChatValue] = useState("");
  const [privateMessageData, setPrivateMessageData] = useState([]);

  useEffect(() => {
    if (
      talkStateData.AllUserChats.AllUserChatsData !== undefined &&
      talkStateData.AllUserChats.AllUserChatsData !== null &&
      talkStateData.AllUserChats.AllUserChatsData.length !== 0
    ) {
      let privateAllMessages =
        talkStateData.AllUserChats.AllUserChatsData.allMessages.filter(
          (data, index) => data.messageType === "O"
        );
      // the list is kept live in the store, so a search that is typed is applied again
      setPrivateMessageData((searchChatValue
          ? privateAllMessages.filter((row) =>
              row.fullName.toLowerCase().includes(searchChatValue.toLowerCase()),
            )
          : privateAllMessages));
    } else {
      setPrivateMessageData([]);
    }
    return () => {
      setPrivateMessageData([]);
    };
  }, [talkStateData.AllUserChats.AllUserChatsData]);

  const chatClick = (record) => {
    dispatch(chatBoxActiveFlag(true));
    localStorage.setItem("userNameChat", record.fullName);
    console.log("chatClick Record", record);
    let chatOTOData = {
      UserID: currentUserId,
      ChannelID: currentOrganizationId,
      OpponentUserId: record.id,
      NumberOfMessages: 50,
      OffsetMessage: 0,
    };
    dispatch(GetOTOUserMessages(navigate, chatOTOData, t));
    dispatch(activeChat(record));
    localStorage.setItem("activeOtoChatID", record.id);
  };

  //Search Chats
  const searchChat = (e) => {
    setSearchChatValue(e);
    try {
      if (
        talkStateData.AllUserChats.AllUserChatsData !== undefined &&
        talkStateData.AllUserChats.AllUserChatsData !== null &&
        talkStateData.AllUserChats.AllUserChatsData.length !== 0
      ) {
        if (e !== "") {
          let filteredData =
            talkStateData.AllUserChats.AllUserChatsData.allMessages.filter(
              (value) => {
                return (
                  value.fullName.toLowerCase().includes(e.toLowerCase()) &&
                  value.messageType === "O"
                );
              }
            );

          // no match = an empty list (the empty state says so), not the full list
          setPrivateMessageData(filteredData);
        } else if (e === "" || e === null) {
          let privateAllMessages =
            talkStateData.AllUserChats.AllUserChatsData.allMessages.filter(
              (data, index) => data.messageType === "O"
            );
          setPrivateMessageData(privateAllMessages);
          setSearchChatValue("");
        }
      }
    } catch (error) {
      console.error("src/components/layout/talk/talk-chat/privateChats/privateChats.js:", error);
    }
  };

  return (
    <>
      {talkFeatureStates.GlobalChatsSearchFlag === true ? (
        <TalkSearchPortal>
          <Row>
            <Col lg={12} md={12} sm={12}>
              <TextField
                maxLength={200}
                applyClass="form-control2"
                name="Name"
                change={(e) => {
                  searchChat(e.target.value);
                }}
                value={searchChatValue}
                placeholder={t("Search-Chat")}
                labelclass={"d-none"}
              />
            </Col>
          </Row>
        </TalkSearchPortal>
      ) : null}
      {privateMessageData !== undefined &&
      privateMessageData !== null &&
      privateMessageData.length > 0 ? (
        privateMessageData.map((dataItem) => {
          return (
            <Row className="single-chat">
              <Col lg={2} md={2} sm={2} className="bottom-border">
                <div className="chat-profile-icon">
                  {dataItem.messageType === "O" ? (
                    <>
                      <img
                        draggable="false"
                        src={SingleIcon}
                        width={25}
                        alt=""
                      />
                    </>
                  ) : null}
                </div>
              </Col>
              <Col lg={10} md={10} sm={10} className="bottom-border">
                <div className={`chat-block chat-listing${dataItem.notiCount > 0 ? " has-badge" : ""}`}>
                  <p
                    onClick={() => chatClick(dataItem)}
                    className="chat-username m-0"
                  >
                    {" "}
                    {dataItem.fullName}
                  </p>
                  <p
                    onClick={() => chatClick(dataItem)}
                    className="chat-message m-0"
                  >
                    <span className="chat-tick-icon">
                      {Number(dataItem.senderID) === Number(currentUserId) &&
                      dataItem.sentDate === "" &&
                      dataItem.receivedDate === "" &&
                      dataItem.seenDate === "" ? (
                        <img
                          draggable="false"
                          src={TimerIcon}
                          className="img-cover"
                          alt=""
                        />
                      ) : Number(dataItem.senderID) === Number(currentUserId) &&
                        dataItem.sentDate !== "" &&
                        dataItem.receivedDate === "" &&
                        dataItem.seenDate === "" ? (
                        <img
                          draggable="false"
                          src={SingleTickIcon}
                          className="img-cover"
                          alt=""
                        />
                      ) : Number(dataItem.senderID) === Number(currentUserId) &&
                        dataItem.sentDate !== "" &&
                        dataItem.receivedDate !== "" &&
                        dataItem.seenDate === "" ? (
                        <img
                          draggable="false"
                          src={DoubleTickDeliveredIcon}
                          className="img-cover"
                          alt=""
                        />
                      ) : Number(dataItem.senderID) === Number(currentUserId) &&
                        dataItem.sentDate !== "" &&
                        dataItem.receivedDate !== "" &&
                        dataItem.seenDate !== "" ? (
                        <img
                          draggable="false"
                          src={DoubleTickIcon}
                          className="img-cover"
                          alt=""
                        />
                      ) : null}
                    </span>
                    {dataItem.messageBody}
                  </p>
                  <p
                    onClick={() => chatClick(dataItem)}
                    className="chat-date m-0"
                  >
                    {dataItem.messageDate.slice(0, 8) === currentUtcDate ? (
                      <>
                        {newTimeFormaterAsPerUTCTalkTime(
                          dataItem.messageDate,
                          lang
                        )}
                      </>
                    ) : dataItem.messageDate.slice(0, 8) ===
                      yesterdayDateUtc ? (
                      <>
                        {newTimeFormaterAsPerUTCTalkDate(
                          dataItem.messageDate,
                          lang
                        ) + " "}
                        | Yesterday
                      </>
                    ) : (
                      <>
                        {newTimeFormaterAsPerUTCTalkDate(
                          dataItem.messageDate,
                          lang
                        )}
                      </>
                    )}
                  </p>
                  {dataItem.notiCount > 0 ? (
                    <span className="new-message-count">
                      {dataItem.notiCount}
                    </span>
                  ) : null}
                </div>
              </Col>
            </Row>
          );
        })
      ) : (
        <ResultMessage
          icon={<img src={PrivateMessagesIcon} width={250} alt="" />}
          title={
            searchChatValue !== ""
              ? t("No-record-found")
              : t("You-haven't-started-any-private-conversations-yet")
          }
          className="emptyRecentChats"
        />
      )}
    </>
  );
};

export default PrivateChats;
