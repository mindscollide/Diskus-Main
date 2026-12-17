import * as actions from "../action_types";

const initialState = {
  isLoggedIn: false,
  ShowNotification: false,
  Token: "",
  Refresh: "",
  SessionExpireResponseMessage: "",
  OtoMessageFlag: false,

  AllMessagesData: [],
  Loading: false,
  errorSeverity: null,

  ChatSpinner: false,

  activeChatIdData: {
    id: 0,
    messageType: "",
  },

  activeMessageIdData: {
    attachmentLocation: "",
    blockCount: 0,
    broadcastName: "",
    currDate: "",
    fileGeneratedName: "",
    fileName: "",
    frMessages: "",
    isFlag: 0,
    messageBody: "",
    messageCount: 0,
    messageID: 0,
    messageStatus: "",
    receivedDate: "",
    receiverID: 0,
    receiverName: "",
    seenDate: "",
    senderID: 0,
    senderName: "",
    sentDate: "",
    shoutAll: 0,
    uid: "",
  },

  UserDetails: [],

  AllUserChats: {
    ResponseMessage: "",
    AllUserChatsData: [],
    Loading: false,
  },

  UserOTOMessages: {
    ResponseMessage: "",
    UserOTOMessagesData: [],
    Loading: false,
  },

  UserOTOUndeliveredMessages: {
    ResponseMessage: "",
    UserOTOUndeliveredMessagesData: [],
  },

  GroupMessages: {
    ResponseMessage: "",
    GroupMessagesData: [],
    Loading: false,
  },

  BroadcastMessages: {
    ResponseMessage: "",
    BroadcastMessagesData: [],
    Loading: false,
  },

  ArchivedDataByUserID: {
    ResponseMessage: "",
    ArchivedDataByUserIDData: [],
  },

  FlagMessages: {
    ResponseMessage: "",
    FlagMessagesData: [],
  },

  FollowMessages: {
    ResponseMessage: "",
    FollowMessagesData: [],
  },

  RecentTags: {
    ResponseMessage: "",
    RecentTagsData: [],
  },

  TagsMessages: {
    ResponseMessage: "",
    TagsMessagesData: [],
  },

  MessageSentReceiveTime: {
    ResponseMessage: "",
    MessageSentReceiveTimeData: [],
  },

  RecentFlagCount: {
    ResponseMessage: "",
    RecentFlagCountData: [],
  },

  RecentFollowDataCountByUserID: {
    ResponseMessage: "",
    RecentFollowDataCountByUserIDData: [],
  },

  AllRecentTagsCount: {
    ResponseMessage: "",
    AllRecentTagsCountData: [],
  },

  RecentDataArchiveCountByUserID: {
    ResponseMessage: "",
    RecentDataArchiveCountByUserIDData: [],
  },

  BlockedUsersCount: {
    ResponseMessage: "",
    BlockedUsersCountData: [],
  },

  BlockedUsers: {
    ResponseMessage: "",
    BlockedUsersData: [],
  },

  AllUsers: {
    ResponseMessage: "",
    AllUsersData: [],
  },

  AllUsersGroupsRoomsList: {
    ResponseMessage: "",
    AllUsersGroupsRoomsListData: [],
  },

  ActiveUsersByGroupID: {
    ResponseMessage: "",
    ActiveUsersByGroupIDData: [],
  },

  ActiveUsersByRoomID: {
    ResponseMessage: "",
    ActiveUsersByRoomIDData: [],
  },

  ActiveUsersByBroadcastID: {
    ResponseMessage: "",
    ActiveUsersByBroadcastIDData: [],
  },

  MessageSendOTO: {
    ResponseMessage: "",
    MessageSendResponseData: [],
  },

  MessageSendPrivateGroup: {
    ResponseMessage: "",
  },

  BlockUnblockUser: {
    ResponseMessage: "",
  },

  DeleteSingleMessage: {
    DeleteMessageResponse: [],
    DeleteMessageResponseMessage: "",
  },

  MessageSendBroadcast: {
    ResponseMessage: "",
  },

  CreatePrivateGroup: {
    CreatePrivateGroupResponse: [],
    CreatePrivateGroupResponseMessage: "",
  },

  CreateShoutAllList: {
    CreateShoutAllListResponse: [],
    CreateShoutAllListResponseMessage: "",
  },

  UpdatePrivateGroup: {
    UpdatePrivateGroupResponse: [],
    UpdatePrivateGroupResponseMessage: "",
  },

  LeaveGroup: {
    LeaveGroupResponse: [],
    LeaveGroupResponseMessage: "",
  },

  DeleteShout: {
    DeleteShoutResponse: [],
    DeleteShoutResponseMessage: "",
  },

  GetPrivateGroupMembers: {
    GetPrivateGroupMembersResponse: [],
    GetPrivateGroupMembersResponseMessage: "",
  },

  InsertBulkMessageData: {
    InsertBulkMessageResponse: [],
    InsertBulkMessageResponseMessage: "",
  },

  MarkStarUnstarMessage: {
    MarkStarUnstarMessageResponseMessage: "",
  },

  talkSocketData: {
    socketInsertOTOMessageData: null,
    socketInsertGroupMessageData: null,
  },

  talkSocketDataUserBlockUnblock: {
    socketBlockUser: null,
    socketUnblockUser: null,
  },

  talkSocketDataStarUnstar: {
    socketStarMessage: {
      isFlag: 0,
      messageID: 0,
      messageType: "",
    },
    socketUnstarMessage: { isFlag: 0, messageID: 0, messageType: "" },
  },

  talkSocketGroupCreation: {
    groupCreatedData: [],
  },

  talkSocketGroupUpdation: {
    groupUpdatedData: null,
  },

  talkSocketUnreadMessageCount: {
    unreadMessageData: null,
  },

  // talkSocketInsertBroadcastMesage: {
  talkSocketInsertBroadcastMessage: {
    MessageSendBroadcastResponseData: [],
  },
  // }

  UpdateShoutAllData: {
    UpdateShoutAllResponse: [],
    UpdateShoutAllResponseMessage: "",
  },

  DownloadChatData: {
    DownloadChatResponse: [],
    DownloadChatResponseMessage: "",
  },

  EmailChatData: {
    EmailChatResponse: [],
    EmailChatResponseMessage: "",
  },

  UpdateMessageAcknowledgementData: {
    UpdateMessageAcknowledgementResponse: [],
    UpdateMessageAcknowledgementResponseMessage: "",
  },

  MessageStatusUpdateData: {
    MessageStatusUpdateResponse: [],
  },

  MqttMessageDeleteData: [],

  ActiveChatData: [],

  PushMessageData: [],

  PushChatData: [],

  FileUploadData: "",

  ActiveMessageData: [],

  MqttGroupLeftData: [],

  AllStarMessagesData: {
    AllStarMessagesResponse: [],
    AllStarMessagesResponseMessage: "",
    Loading: false,
  },

  MultipleMessagesDeletedData: {
    MultipleMessagesDeletedResponse: [],
    MultipleMessagesDeletedResponseMessage: "",
  },

  LastMessageDeletionObject: [],

  imageData: null,
};

/**
 * ── Keeping the shared chat list live ─────────────────────────────────────────
 * `AllUserChats.AllUserChatsData.allMessages` is the one list every Talk tab (Recent,
 * Private messages, Private groups, Shout all) is built from. It is fetched once, so
 * socket events used to be applied only by whichever tab happened to be mounted at
 * that moment — a chat that arrived while the user was on another tab was missing when
 * they came back. Applying the events here puts them into the list itself, so every
 * tab shows the same, current data whenever it opens.
 *
 * Before the list has been fetched there is nothing to update; it is left untouched.
 */
const chatNumber = (value) => {
  const n = parseInt(value, 10);
  return Number.isNaN(n) ? 0 : n;
};

// newest message first, the order the Recent chats tab has always used
const sortNewestFirst = (rows) =>
  [...rows].sort((a, b) => chatNumber(b.messageDate) - chatNumber(a.messageDate));

const upsertChatRow = (rows, incoming) => {
  const exists = rows.some((row) => row.id === incoming.id);
  return sortNewestFirst(
    exists
      ? rows.map((row) => (row.id === incoming.id ? { ...row, ...incoming } : row))
      : [
          {
            imgURL: "",
            isOnline: true,
            isBlock: 0,
            companyName: "",
            admin: 0,
            ...incoming,
          },
          ...rows,
        ],
  );
};

const withChatList = (state, update) => {
  const chats = state.AllUserChats?.AllUserChatsData;
  if (!chats || !Array.isArray(chats.allMessages)) return state.AllUserChats;
  return {
    ...state.AllUserChats,
    AllUserChatsData: { ...chats, allMessages: update(chats.allMessages) },
  };
};

const firstOf = (response) =>
  response && Array.isArray(response.data) ? response.data[0] : undefined;

const talkReducer = (state = initialState, action) => {
  switch (action.type) {
    case actions.REFRESH_TOKEN_TALK_SUCCESS: {
      localStorage.setItem("token", JSON.stringify(action.response.token));
      localStorage.setItem(
        "RefreshToken",
        JSON.stringify(action.response.refreshToken),
      );
      return {
        ...state,
        ResponseMessage: action.message,
        Token: action.response.token,
        Refresh: action.response.refreshToken,
        errorSeverity: "success",
      };
    }

    case actions.REFRESH_TOKEN_TALK_FAIL: {
      return {
        ...state,
        UserDetails: action.response,
        isLoggedIn: false,
        Loading: false,
        SessionExpireResponseMessage: action.message,
        Token: "",
        Refresh: "",
        errorSeverity: "error",
      };
    }

    case actions.GET_ACTIVECHATID: {
      return {
        ...state,
        activeChatIdData: {
          id: action.response.id,
          messageType: action.response.messageType,
        },
      };
    }

    case actions.GET_ACTIVEMESSAGEID: {
      return {
        ...state,
        activeMessageIdData: {
          attachmentLocation: action.response.attachmentLocation,
          blockCount: action.response.blockCount,
          broadcastName: action.response.broadcastName,
          currDate: action.response.currDate,
          fileGeneratedName: action.response.fileGeneratedName,
          fileName: action.response.fileName,
          frMessages: action.response.frMessages,
          isFlag: action.response.isFlag,
          messageBody: action.response.messageBody,
          messageCount: action.response.messageCount,
          messageID: action.response.messageID,
          messageStatus: action.response.messageStatus,
          receivedDate: action.response.receivedDate,
          receiverID: action.response.receiverID,
          receiverName: action.response.receiverName,
          seenDate: action.response.seenDate,
          senderID: action.response.senderID,
          senderName: action.response.senderName,
          sentDate: action.response.sentDate,
          shoutAll: action.response.shoutAll,
          uid: action.response.uid,
        },
      };
    }

    case actions.GET_USERCHATS_INIT: {
      return {
        ...state,
        Loading: action?.loader || false,
        AllUserChats: {
          Loading: true,
          AllUserChatsData: [],
          ResponseMessage: "",
        },
      };
    }

    case actions.GET_USERCHATS_SUCCESS: {
      return {
        ...state,
        Loading: false,
        AllUserChats: {
          Loading: false,
          AllUserChatsData: action.response,
          ResponseMessage: action.message,
        },
        errorSeverity: "success",
      };
    }

    case actions.GET_USERCHATS_FAIL: {
      return {
        ...state,
        Loading: false,

        AllUserChats: {
          Loading: false,
          AllUserChatsData: [],
          ResponseMessage: action.message,
        },
        errorSeverity: "error",
      };
    }

    case actions.GET_OTOUSERMESSAGES_INIT: {
      return {
        ...state,
        UserOTOMessages: {
          ResponseMessage: action.message,
          UserOTOMessagesData: action.response,
          Loading: true,
        },
        ChatSpinner: true,
      };
    }

    case actions.GET_OTOUSERMESSAGES_SUCCESS: {
      return {
        ...state,
        UserOTOMessages: {
          ResponseMessage: action.message,
          UserOTOMessagesData: action.response,
          Loading: false,
        },
        ChatSpinner: false,
        errorSeverity: "success",
      };
    }

    case actions.GET_OTOUSERMESSAGES_FAIL: {
      return {
        ...state,
        UserOTOMessages: {
          ResponseMessage: action.message,
          UserOTOMessagesData: [],
          Loading: false,
        },
        ChatSpinner: false,
        errorSeverity: "error",
      };
    }

    case actions.GET_OTOUSERUNDELIVEREDMESSAGES_INIT: {
      return {
        ...state,
        // Loading: false,
      };
    }

    case actions.GET_OTOUSERUNDELIVEREDMESSAGES_SUCCESS: {
      return {
        ...state,
        UserOTOUndeliveredMessages: {
          ResponseMessage: action.message,
          UserOTOUndeliveredMessagesData: action.response,
        },
        errorSeverity: "success",
      };
    }

    case actions.GET_OTOUSERUNDELIVEREDMESSAGES_FAIL: {
      return {
        ...state,
        UserOTOUndeliveredMessages: {
          ResponseMessage: action.message,
          UserOTOUndeliveredMessagesData: [],
        },
        errorSeverity: "error",
      };
    }

    case actions.GET_GROUPMESSAGES_INIT: {
      return {
        ...state,
        GroupMessages: {
          ResponseMessage: "",
          GroupMessagesData: [],
          Loading: true,
        },
        ChatSpinner: true,
      };
    }

    case actions.GET_GROUPMESSAGES_SUCCESS: {
      return {
        ...state,
        GroupMessages: {
          ResponseMessage: action.message,
          GroupMessagesData: action.response,
          Loading: false,
        },
        ChatSpinner: false,
        errorSeverity: "success",
      };
    }

    case actions.GET_GROUPMESSAGES_FAIL: {
      return {
        ...state,
        GroupMessages: {
          ResponseMessage: action.message,
          GroupMessagesData: [],
          Loading: false,
        },
        ChatSpinner: false,
        errorSeverity: "error",
      };
    }

    case actions.GET_BROADCASTMESSAGES_INIT: {
      return {
        ...state,
        BroadcastMessages: {
          ResponseMessage: "",
          BroadcastMessagesData: [],
          Loading: true,
        },
        ChatSpinner: true,
      };
    }

    case actions.GET_BROADCASTMESSAGES_SUCCESS: {
      return {
        ...state,
        BroadcastMessages: {
          ResponseMessage: action.message,
          BroadcastMessagesData: action.response,
          Loading: false,
        },
        ChatSpinner: false,
        errorSeverity: "success",
      };
    }

    case actions.GET_BROADCASTMESSAGES_FAIL: {
      return {
        ...state,
        BroadcastMessages: {
          ResponseMessage: action.message,
          BroadcastMessagesData: [],
          Loading: false,
        },
        ChatSpinner: false,
        errorSeverity: "error",
      };
    }

    case actions.GET_ARCHIVEDDATABYUSERID_INIT: {
      return {
        ...state,
        // Loading: false,
      };
    }

    case actions.GET_ARCHIVEDDATABYUSERID_SUCCESS: {
      return {
        ...state,
        ArchivedDataByUserID: {
          ResponseMessage: action.message,
          ArchivedDataByUserIDData: action.response,
        },
        errorSeverity: "success",
      };
    }

    case actions.GET_ARCHIVEDDATABYUSERID_FAIL: {
      return {
        ...state,
        ArchivedDataByUserID: {
          ResponseMessage: action.message,
          ArchivedDataByUserIDData: [],
        },
        errorSeverity: "error",
      };
    }

    case actions.GET_FLAGMESSAGES_INIT: {
      return {
        ...state,
        // Loading: false,
      };
    }

    case actions.GET_FLAGMESSAGES_SUCCESS: {
      return {
        ...state,
        FlagMessages: {
          ResponseMessage: action.message,
          FlagMessagesData: action.response,
        },
        errorSeverity: "success",
      };
    }

    case actions.GET_FLAGMESSAGES_FAIL: {
      return {
        ...state,
        FlagMessages: {
          ResponseMessage: action.message,
          FlagMessagesData: [],
        },
        errorSeverity: "error",
      };
    }

    case actions.GET_FOLLOWMESSAGES_INIT: {
      return {
        ...state,
        // Loading: false,
      };
    }

    case actions.GET_FOLLOWMESSAGES_SUCCESS: {
      return {
        ...state,
        FollowMessages: {
          ResponseMessage: action.message,
          FollowMessagesData: action.response,
        },
        errorSeverity: "success",
      };
    }

    case actions.GET_FOLLOWMESSAGES_FAIL: {
      return {
        ...state,
        FollowMessages: {
          ResponseMessage: action.message,
          FollowMessagesData: [],
        },
        errorSeverity: "error",
      };
    }

    case actions.GET_RECENTTAGS_INIT: {
      return {
        ...state,
        // Loading: false,
      };
    }

    case actions.GET_RECENTTAGS_SUCCESS: {
      return {
        ...state,
        RecentTags: {
          ResponseMessage: action.message,
          RecentTagsData: action.response,
        },
        errorSeverity: "success",
      };
    }

    case actions.GET_RECENTTAGS_FAIL: {
      return {
        ...state,
        RecentTags: {
          ResponseMessage: action.message,
          RecentTagsData: [],
        },
        errorSeverity: "error",
      };
    }

    case actions.GET_TAGSMESSAGES_INIT: {
      return {
        ...state,
        // Loading: false,
      };
    }

    case actions.GET_TAGSMESSAGES_SUCCESS: {
      return {
        ...state,
        TagsMessages: {
          ResponseMessage: action.message,
          TagsMessagesData: action.response,
        },
        errorSeverity: "success",
      };
    }

    case actions.GET_TAGSMESSAGES_FAIL: {
      return {
        ...state,
        TagsMessages: {
          ResponseMessage: action.message,
          TagsMessagesData: [],
        },
        errorSeverity: "error",
      };
    }

    case actions.GET_MESSAGESENTRECEIVETIME_INIT: {
      return {
        ...state,
        // Loading: false,
      };
    }

    case actions.GET_MESSAGESENTRECEIVETIME_SUCCESS: {
      return {
        ...state,
        MessageSentReceiveTime: {
          ResponseMessage: action.message,
          MessageSentReceiveTimeData: action.response,
        },
        errorSeverity: "success",
      };
    }

    case actions.GET_MESSAGESENTRECEIVETIME_FAIL: {
      return {
        ...state,
        MessageSentReceiveTime: {
          ResponseMessage: action.message,
          MessageSentReceiveTimeData: [],
        },
        errorSeverity: "error",
      };
    }

    case actions.GET_RECENTFLAGCOUNT_INIT: {
      return {
        ...state,
        // Loading: false,
      };
    }

    case actions.GET_RECENTFLAGCOUNT_SUCCESS: {
      return {
        ...state,
        RecentFlagCount: {
          ResponseMessage: action.response,
          RecentFlagCountData: action.message,
        },
        errorSeverity: "success",
      };
    }

    case actions.GET_RECENTFLAGCOUNT_FAIL: {
      return {
        ...state,
        RecentFlagCount: {
          ResponseMessage: action.message,
          RecentFlagCountData: [],
        },
        errorSeverity: "error",
      };
    }

    case actions.GET_RECENTFOLLOWDATACOUNT_INIT: {
      return {
        ...state,
        // Loading: false,
      };
    }

    case actions.GET_RECENTFOLLOWDATACOUNT_SUCCESS: {
      return {
        ...state,
        RecentFollowDataCountByUserID: {
          ResponseMessage: action.message,
          RecentFollowDataCountByUserIDData: action.response,
        },
        errorSeverity: "success",
      };
    }

    case actions.GET_RECENTFOLLOWDATACOUNT_FAIL: {
      return {
        ...state,
        RecentFollowDataCountByUserID: {
          ResponseMessage: action.message,
          RecentFollowDataCountByUserIDData: [],
        },
        errorSeverity: "error",
      };
    }

    case actions.GET_ALLRECENTTAGSCOUNT_INIT: {
      return {
        ...state,
        // Loading: false,
      };
    }

    case actions.GET_ALLRECENTTAGSCOUNT_SUCCESS: {
      return {
        ...state,
        AllRecentTagsCount: {
          ResponseMessage: action.message,
          AllRecentTagsCountData: action.response,
        },
        errorSeverity: "success",
      };
    }

    case actions.GET_ALLRECENTTAGSCOUNT_FAIL: {
      return {
        ...state,
        AllRecentTagsCount: {
          ResponseMessage: action.message,
          AllRecentTagsCountData: [],
        },
        errorSeverity: "error",
      };
    }

    case actions.GET_RECENTDATAARCHIVECOUNT_INIT: {
      return {
        ...state,
        // Loading: false,
      };
    }

    case actions.GET_RECENTDATAARCHIVECOUNT_SUCCESS: {
      return {
        ...state,
        RecentDataArchiveCountByUserID: {
          ResponseMessage: action.message,
          RecentDataArchiveCountByUserIDData: action.response,
        },
        errorSeverity: "success",
      };
    }

    case actions.GET_RECENTDATAARCHIVECOUNT_FAIL: {
      return {
        ...state,
        RecentDataArchiveCountByUserID: {
          ResponseMessage: action.message,
          RecentDataArchiveCountByUserIDData: [],
        },
        errorSeverity: "error",
      };
    }

    case actions.GET_BLOCKEDUSERSCOUNT_INIT: {
      return {
        ...state,
        // Loading: false,
      };
    }

    case actions.GET_BLOCKEDUSERSCOUNT_SUCCESS: {
      return {
        ...state,
        BlockedUsersCount: {
          ResponseMessage: action.message,
          BlockedUsersCountData: action.response,
        },
        errorSeverity: "success",
      };
    }

    case actions.GET_BLOCKEDUSERSCOUNT_FAIL: {
      return {
        ...state,
        BlockedUsersCount: {
          ResponseMessage: action.message,
          BlockedUsersCountData: [],
        },
        errorSeverity: "error",
      };
    }

    case actions.GET_BLOCKEDUSERS_INIT: {
      return {
        ...state,
        BlockedUsers: {
          ResponseMessage: "",
          BlockedUsersData: [],
          Loading: true,
        },
      };
    }

    case actions.GET_BLOCKEDUSERS_SUCCESS: {
      return {
        ...state,
        BlockedUsers: {
          ResponseMessage: action.message,
          BlockedUsersData: action.response,
          Loading: false,
        },
        errorSeverity: "success",
      };
    }

    case actions.GET_BLOCKEDUSERS_FAIL: {
      return {
        ...state,
        BlockedUsers: {
          ResponseMessage: action.message,
          BlockedUsersData: [],
          Loading: false,
        },
        errorSeverity: "error",
      };
    }

    case actions.GET_ALLUSERS_INIT: {
      return {
        ...state,
        // Loading: false,
      };
    }

    case actions.GET_ALLUSERS_SUCCESS: {
      return {
        ...state,
        AllUsers: {
          ResponseMessage: action.message,
          AllUsersData: action.response,
        },
        errorSeverity: "success",
      };
    }

    case actions.GET_ALLUSERS_FAIL: {
      return {
        ...state,
        AllUsers: {
          ResponseMessage: action.message,
          AllUsersData: [],
        },
        errorSeverity: "error",
      };
    }

    case actions.GET_ALLUSERSGROUPSROOMSLIST_INIT: {
      return {
        ...state,
        // Loading: false,
      };
    }

    case actions.GET_ALLUSERSGROUPSROOMSLIST_SUCCESS: {
      return {
        ...state,
        AllUsersGroupsRoomsList: {
          ResponseMessage: action.message,
          AllUsersGroupsRoomsListData: action.response,
        },
        errorSeverity: "success",
      };
    }

    case actions.GET_ALLUSERSGROUPSROOMSLIST_FAIL: {
      return {
        ...state,
        AllUsersGroupsRoomsList: {
          ResponseMessage: action.message,
          AllUsersGroupsRoomsListData: [],
        },
        errorSeverity: "error",
      };
    }

    case actions.GET_ACTIVEUSERSBYGROUPID_INIT: {
      return {
        ...state,
        // Loading: false,
      };
    }

    case actions.GET_ACTIVEUSERSBYGROUPID_SUCCESS: {
      return {
        ...state,
        ActiveUsersByGroupID: {
          ResponseMessage: action.response,
          ActiveUsersByGroupIDData: action.message,
        },
        errorSeverity: "success",
      };
    }

    case actions.GET_ACTIVEUSERSBYGROUPID_FAIL: {
      return {
        ...state,
        ActiveUsersByGroupID: {
          ResponseMessage: action.message,
          ActiveUsersByGroupIDData: [],
        },
        errorSeverity: "error",
      };
    }

    case actions.GET_ACTIVEUSERSBYROOMID_INIT: {
      return {
        ...state,
        // Loading: false,
      };
    }

    case actions.GET_ACTIVEUSERSBYROOMID_SUCCESS: {
      return {
        ...state,
        ActiveUsersByRoomID: {
          ResponseMessage: action.message,
          ActiveUsersByRoomIDData: action.response,
        },
        errorSeverity: "success",
      };
    }

    case actions.GET_ACTIVEUSERSBYROOMID_FAIL: {
      return {
        ...state,
        ActiveUsersByRoomID: {
          ResponseMessage: action.message,
          ActiveUsersByRoomIDData: [],
        },
        errorSeverity: "error",
      };
    }

    case actions.GET_ACTIVEUSERSBYBROADCASTID_INIT: {
      return {
        ...state,
        // Loading: false,
      };
    }

    case actions.GET_ACTIVEUSERSBYBROADCASTID_SUCCESS: {
      return {
        ...state,
        ActiveUsersByBroadcastID: {
          ResponseMessage: action.message,
          ActiveUsersByBroadcastIDData: action.response,
        },
        errorSeverity: "success",
      };
    }

    case actions.GET_ACTIVEUSERSBYBROADCASTID_FAIL: {
      return {
        ...state,
        ActiveUsersByBroadcastID: {
          ResponseMessage: action.message,
          ActiveUsersByBroadcastIDData: [],
        },
        errorSeverity: "error",
      };
    }

    case actions.OTO_MESSAGESEND_INIT:
      return {
        ...state,
        MessageSendOTO: {
          ResponseMessage: "",
          MessageSendResponseData: [],
        },
      };

    case actions.OTO_RETRY_FLAG:
      return {
        ...state,
        OtoMessageFlag: action.response,
      };

    case actions.OTO_MESSAGESEND_SUCCESS:
      return {
        ...state,
        MessageSendOTO: {
          ResponseMessage: action.message,
          MessageSendResponseData: action.response,
        },
        errorSeverity: "success",
      };

    case actions.OTO_MESSAGESEND_FAIL:
      return {
        ...state,
        MessageSendOTO: {
          ResponseMessage: action.message,
          MessageSendResponseData: [],
        },
        errorSeverity: "error",
      };

    case actions.PRIVATEGROUP_MESSAGESEND_INIT:
      return {
        ...state,
        MessageSendPrivateGroup: {
          ResponseMessage: "",
        },
      };

    case actions.PRIVATEGROUP_MESSAGESEND_NOTIFICATION:
      return {
        ...state,
        MessageSendPrivateGroup: {
          ResponseMessage: action.message,
        },
      };

    case actions.BLOCK_UNBLOCK_USER_INIT:
      return {
        ...state,
        BlockUnblockUser: {
          ResponseMessage: "",
        },
      };

    case actions.BLOCK_UNBLOCK_USER_NOTIFICATION:
      return {
        ...state,
        BlockUnblockUser: {
          ResponseMessage: action.message,
        },
      };

    case actions.DELETE_SINGLEMESSAGE_INIT: {
      return {
        ...state,
        // Loading: true,
      };
    }
    case actions.DELETE_SINGLEMESSAGE_SUCCESS: {
      return {
        ...state,
        DeleteSingleMessage: {
          DeleteMessageResponse: action.response,
          DeleteMessageResponseMessage: action.message,
        },
        errorSeverity: "success",
      };
    }
    case actions.DELETE_SINGLEMESSAGE_FAIL: {
      return {
        ...state,
        DeleteSingleMessage: {
          DeleteMessageResponse: [],
          DeleteMessageResponseMessage: action.message,
        },
        errorSeverity: "error",
      };
    }

    case actions.BROADCAST_MESSAGESEND_INIT: {
      return {
        ...state,
        MessageSendBroadcast: {
          ResponseMessage: "",
        },
      };
    }

    case actions.BROADCAST_MESSAGESEND_NOTIFICATION: {
      return {
        ...state,
        MessageSendBroadcast: {
          ResponseMessage: action.message,
        },
      };
    }

    case actions.CREATE_PRIVATEGROUP_INIT: {
      return {
        ...state,
        CreatePrivateGroup: {
          CreatePrivateGroupResponse: action.response,
          CreatePrivateGroupResponseMessage: action.message,
        },
      };
    }

    case actions.CREATE_PRIVATEGROUP_NOTIFICATION: {
      return {
        ...state,
        CreatePrivateGroup: {
          CreatePrivateGroupResponse: [],
          CreatePrivateGroupResponseMessage: action.message,
        },
      };
    }

    case actions.UPDATE_PRIVATEGROUP_INIT: {
      return {
        ...state,
        UpdatePrivateGroup: {
          UpdatePrivateGroupResponse: action.response,
          UpdatePrivateGroupResponseMessage: action.message,
        },
      };
    }

    case actions.UPDATE_PRIVATEGROUP_NOTIFICATION: {
      return {
        ...state,
        UpdatePrivateGroup: {
          UpdatePrivateGroupResponse: [],
          UpdatePrivateGroupResponseMessage: action.message,
        },
      };
    }

    case actions.LEAVE_GROUP_INIT: {
      return {
        ...state,
        LeaveGroup: {
          LeaveGroupResponse: action.response,
          LeaveGroupResponseMessage: action.message,
        },
      };
    }

    case actions.LEAVE_GROUP_NOTIFICATION: {
      return {
        ...state,
        LeaveGroup: {
          LeaveGroupResponse: [],
          LeaveGroupResponseMessage: action.message,
        },
      };
    }

    case actions.GET_PRIVATEGROUPMEMBERS_INIT: {
      return {
        ...state,
        // Loading: false,
      };
    }
    case actions.GET_PRIVATEGROUPMEMBERS_SUCCESS: {
      return {
        ...state,
        GetPrivateGroupMembers: {
          GetPrivateGroupMembersResponse: action.response,
          GetPrivateGroupMembersResponseMessage: action.message,
        },
        errorSeverity: "success",
      };
    }
    case actions.GET_PRIVATEGROUPMEMBERS_FAIL: {
      return {
        ...state,
        GetPrivateGroupMembers: {
          GetPrivateGroupMembersResponse: [],
          GetPrivateGroupMembersResponseMessage: action.message,
        },
        errorSeverity: "error",
      };
    }

    case actions.STAR_UNSTAR_MESSAGE_INIT: {
      return {
        ...state,
        MarkStarUnstarMessage: {
          MarkStarUnstarMessageResponseMessage: "",
        },
      };
    }

    case actions.STAR_UNSTAR_MESSAGE_NOTIFICATION: {
      return {
        ...state,

        MarkStarUnstarMessage: {
          MarkStarUnstarMessageResponseMessage: action.message,
        },
      };
    }

    case actions.MQTT_INSERT_OTO_MESSAGE: {
      const d = firstOf(action.response);
      const me = chatNumber(localStorage.getItem("userID"));
      const iSent = d && me === d.senderID;
      const iReceived = d && me === d.receiverID;
      return {
        ...state,
        talkSocketData: {
          socketInsertOTOMessageData: action.response,
          socketInsertGroupMessageData:
            initialState.talkSocketData.socketInsertGroupMessageData,
        },
        AllUserChats:
          iSent || iReceived
            ? withChatList(state, (rows) =>
                upsertChatRow(rows, {
                  id: iSent ? d.receiverID : d.senderID,
                  fullName: iSent ? d.receiverName : d.senderName,
                  messageType: "O",
                  messageBody: d.messageBody,
                  messageDate: d.sentDate,
                  sentDate: d.sentDate,
                  receivedDate: d.receivedDate,
                  seenDate: d.seenDate,
                  attachmentLocation: d.attachmentLocation,
                  senderID: d.senderID,
                  // the unread count of this chat arrives as its own event
                  notiCount: 0,
                }),
              )
            : state.AllUserChats,
      };
    }

    case actions.MQTT_INSERT_PRIVATEGROUP_MESSAGE: {
      // if (
      //   (parseInt(state.activeChatIdData.id) ===
      //     action.response.data[0].receiverID ||
      //     parseInt(state.activeChatIdData.id) ===
      //       action.response.data[0].senderID) &&
      //   state.activeChatIdData.messageType === action.response.data[0].mType
      // ) {
      const d = firstOf(action.response);
      return {
        ...state,
        talkSocketData: {
          socketInsertOTOMessageData:
            initialState.talkSocketData.socketInsertOTOMessageData,
          socketInsertGroupMessageData: action.response,
        },
        AllUserChats: d
          ? withChatList(state, (rows) =>
              upsertChatRow(rows, {
                id: d.receiverID,
                fullName: d.groupName,
                messageType: "G",
                messageBody: d.messageBody,
                messageDate: d.sentDate,
                sentDate: d.sentDate,
                attachmentLocation: d.attachmentLocation,
                senderID: d.senderID,
                admin: d.admin,
                notiCount: 0,
              }),
            )
          : state.AllUserChats,
      };
      // }
    }

    case actions.MQTT_BLOCK_USER: {
      // if (
      //   action.response.message !== 'NEW_ONE_TO_ONE_MESSAGE' &&
      //   action.response.message !== 'NEW_GROUP_MESSAGE'
      // ) {
      const d = firstOf(action.response);
      return {
        ...state,
        talkSocketDataUserBlockUnblock: {
          socketBlockUser: action.response,
          socketUnblockUser: null,
        },
        AllUserChats: d
          ? withChatList(state, (rows) =>
              rows.map((row) =>
                row.messageType === "O" && row.id === d.blockUserID
                  ? { ...row, isBlock: d.isBlock }
                  : row,
              ),
            )
          : state.AllUserChats,
      };
    }
    // }

    case actions.MQTT_UNBLOCK_USER: {
      // if (
      //   action.response.message !== 'NEW_ONE_TO_ONE_MESSAGE' &&
      //   action.response.message !== 'NEW_GROUP_MESSAGE'
      // ) {
      const d = firstOf(action.response);
      return {
        ...state,
        talkSocketDataUserBlockUnblock: {
          socketBlockUser: null,
          socketUnblockUser: action.response,
        },
        AllUserChats: d
          ? withChatList(state, (rows) =>
              rows.map((row) =>
                row.messageType === "O" && row.id === d.blockUserID
                  ? { ...row, isBlock: d.isBlock }
                  : row,
              ),
            )
          : state.AllUserChats,
      };
    }
    // }

    case actions.MQTT_STAR_MESSAGE: {
      return {
        ...state,
        talkSocketDataStarUnstar: {
          socketStarMessage: {
            isFlag: action.response.data[0].isFlag === true ? 1 : 0,
            messageID: action.response.data[0].messageID,
            messageType: action.response.data[0].messageType,
          },
          socketUnstarMessage: null,
        },
      };
    }

    case actions.MQTT_UNSTAR_MESSAGE: {
      return {
        ...state,
        talkSocketDataStarUnstar: {
          socketStarMessage: null,
          socketUnstarMessage: {
            isFlag: action.response.data[0].isFlag === true ? 1 : 0,
            messageID: action.response.data[0].messageID,
            messageType: action.response.data[0].messageType,
          },
        },
      };
    }

    case actions.MQTT_GROUP_CREATED: {
      // The new group is also written into the shared chat list. The Recent
      // Chats / Private Groups components only add it to their own local copy
      // while they are mounted; a user sitting on another tab when the message
      // arrived (e.g. on Private Groups) would otherwise never see it in Recent
      // Chats, which is rebuilt from this list when it is opened.
      const created = action.response?.data?.[0];
      const chatsData = state.AllUserChats.AllUserChatsData;
      let updatedChatsData = chatsData;
      if (created && Array.isArray(chatsData?.allMessages)) {
        const utcNow = new Date()
          .toISOString()
          .replace(/[-:T]/g, "")
          .slice(0, 14);
        const newGroup = {
          id: created.id,
          fullName: created.fullName,
          imgURL: created.imgURL,
          messageBody: created.messageBody,
          messageDate: utcNow,
          notiCount: 0,
          messageType: "G",
          isOnline: false,
          isBlock: 0,
          companyName: "",
          sentDate: "",
          receivedDate: "",
          seenDate: "",
          attachmentLocation: "",
          senderID: 0,
          admin: created.admin,
        };
        updatedChatsData = {
          ...chatsData,
          allMessages: [
            newGroup,
            ...chatsData.allMessages.filter((row) => row.id !== newGroup.id),
          ],
        };
      }
      return {
        ...state,
        AllUserChats: {
          ...state.AllUserChats,
          AllUserChatsData: updatedChatsData,
        },
        // MqttGroupLeftData is never cleared once consumed, and Recent Chats /
        // Private Groups re-apply it every time they mount: a group the user
        // left earlier and was then added to again was removed from both lists
        // on the next mount. Adding the group again makes that leave obsolete.
        MqttGroupLeftData:
          created &&
          Number(state.MqttGroupLeftData?.data?.[0]?.groupID) ===
            Number(created.id)
            ? []
            : state.MqttGroupLeftData,
        talkSocketGroupCreation: {
          groupCreatedData: action.response,
        },
      };
    }

    case actions.MQTT_GROUP_UPDATED: {
      return {
        ...state,
        talkSocketGroupUpdation: {
          groupUpdatedData: action.response,
        },
      };
    }

    case actions.MQTT_UNREAD_MESSAGE_COUNT: {
      const d = firstOf(action.response);
      // the chat that is open on screen has nothing unread (rule of the Recent tab)
      const openChatId = chatNumber(localStorage.getItem("activeOtoChatID"));
      const isOpenChat =
        d && openChatId !== 0 && state.ActiveChatData?.id === d.chatID;
      return {
        ...state,
        talkSocketUnreadMessageCount: {
          unreadMessageData: action.response,
        },
        AllUserChats: d
          ? withChatList(state, (rows) =>
              rows.map((row) =>
                row.id === d.chatID
                  ? { ...row, notiCount: isOpenChat ? 0 : d.chatCount }
                  : row,
              ),
            )
          : state.AllUserChats,
      };
    }

    case actions.RESET_LEAVE_GROUP_MESSAGE: {
      return {
        ...state,
        LeaveGroup: {
          LeaveGroupResponse: [],
          LeaveGroupResponseMessage: "",
        },
      };
    }

    case actions.RESET_GROUP_MODIFY_MESSAGE: {
      return {
        ...state,
        UpdatePrivateGroup: {
          UpdatePrivateGroupResponse: [],
          UpdatePrivateGroupResponseMessage: "",
        },
      };
    }

    case actions.CREATE_SHOUTALL_INIT: {
      return {
        ...state,
        CreateShoutAllList: {
          CreateShoutAllListResponse: [],
          CreateShoutAllListResponseMessage: "",
        },
      };
    }

    case actions.CREATE_SHOUTALL_SUCCESS: {
      return {
        ...state,
        CreateShoutAllList: {
          CreateShoutAllListResponse: action.response,
          CreateShoutAllListResponseMessage: action.message,
        },
        errorSeverity: "success",
      };
    }

    case actions.CREATE_SHOUTALL_FAIL: {
      return {
        ...state,
        CreateShoutAllList: {
          CreateShoutAllListResponse: [],
          CreateShoutAllListResponseMessage: action.message,
        },
        errorSeverity: "error",
      };
    }

    case actions.RESET_SHOUTALL_CREATED_MESSAGE: {
      return {
        ...state,
        CreateShoutAllList: {
          CreateShoutAllListResponse: [],
          CreateShoutAllListResponseMessage: "",
        },
      };
    }

    case actions.MQTT_INSERT_BROADCAST_MESSAGE: {
      return {
        ...state,
        talkSocketInsertBroadcastMessage: {
          MessageSendBroadcastResponseData: action.response,
        },
      };
    }

    case actions.DELETE_SHOUT_INIT: {
      return {
        ...state,
        DeleteShout: {
          DeleteShoutResponse: [],
          DeleteShoutResponseMessage: "",
        },
      };
    }

    case actions.DELETE_SHOUT_SUCCESS: {
      return {
        ...state,
        DeleteShout: {
          DeleteShoutResponse: action.response,
          DeleteShoutResponseMessage: action.message,
        },
        errorSeverity: "success",
      };
    }

    case actions.DELETE_SHOUT_FAIL: {
      return {
        ...state,
        DeleteShout: {
          DeleteShoutResponse: [],
          DeleteShoutResponseMessage: action.message,
        },
        errorSeverity: "error",
      };
    }

    case actions.UPDATE_SHOUTALL_INIT: {
      return {
        ...state,
        UpdateShoutAllData: {
          UpdateShoutAllResponse: [],
          UpdateShoutAllResponseMessage: "",
        },
      };
    }

    case actions.UPDATE_SHOUTALL_SUCCESS: {
      return {
        ...state,
        UpdateShoutAllData: {
          UpdateShoutAllResponse: action.response,
          UpdateShoutAllResponseMessage: action.message,
        },
        errorSeverity: "success",
      };
    }

    case actions.UPDATE_SHOUTALL_FAIL: {
      return {
        ...state,
        UpdateShoutAllData: {
          UpdateShoutAllResponse: [],
          UpdateShoutAllResponseMessage: action.message,
        },
        errorSeverity: "error",
      };
    }

    case actions.INSERT_BULKMESSAGES_INIT: {
      return {
        ...state,
        InsertBulkMessageData: {
          InsertBulkMessageResponse: [],
          InsertBulkMessageResponseMessage: "",
        },
      };
    }

    case actions.INSERT_BULKMESSAGES_SUCCESS: {
      return {
        ...state,
        InsertBulkMessageData: {
          InsertBulkMessageResponse: action.response,
          InsertBulkMessageResponseMessage: action.message,
        },
        errorSeverity: "success",
      };
    }

    case actions.INSERT_BULKMESSAGES_FAIL: {
      return {
        ...state,
        InsertBulkMessageData: {
          InsertBulkMessageResponse: [],
          InsertBulkMessageResponseMessage: action.message,
        },
        errorSeverity: "error",
      };
    }

    case actions.DOWNLOAD_CHAT_INIT: {
      return {
        ...state,
        DownloadChatData: {
          DownloadChatResponse: [],
          DownloadChatResponseMessage: "",
        },
      };
    }

    case actions.DOWNLOAD_CHAT_SUCCESS: {
      return {
        ...state,
        DownloadChatData: {
          DownloadChatResponse: action.response,
          DownloadChatResponseMessage: action.message,
        },
        errorSeverity: "success",
      };
    }

    case actions.DOWNLOAD_CHAT_FAIL: {
      return {
        ...state,
        DownloadChatData: {
          DownloadChatResponse: [],
          DownloadChatResponseMessage: action.message,
        },
        errorSeverity: "error",
      };
    }

    case actions.EMAIL_CHAT_INIT: {
      return {
        ...state,
        EmailChatData: {
          EmailChatResponse: [],
          EmailChatResponseMessage: "",
        },
      };
    }

    case actions.EMAIL_CHAT_SUCCESS: {
      return {
        ...state,
        EmailChatData: {
          EmailChatResponse: action.response,
          EmailChatResponseMessage: action.message,
        },
        errorSeverity: "success",
      };
    }

    case actions.EMAIL_CHAT_FAIL: {
      return {
        ...state,
        EmailChatData: {
          EmailChatResponse: [],
          EmailChatResponseMessage: action.message,
        },
        errorSeverity: "error",
      };
    }

    case actions.MQTT_MESSAGE_STATUS_UPDATE: {
      const d = firstOf(action.response);
      return {
        ...state,
        MessageStatusUpdateData: {
          MessageStatusUpdateResponse: action.response,
        },
        AllUserChats: d
          ? withChatList(state, (rows) =>
              rows.map((row) =>
                row.messageType === "O" && row.id === d.receiverID
                  ? {
                      ...row,
                      sentDate: d.sentDate,
                      receivedDate: d.receivedDate,
                      seenDate: d.seenDate,
                    }
                  : row,
              ),
            )
          : state.AllUserChats,
      };
    }

    case actions.GET_ACTIVE_CHAT: {
      return {
        ...state,
        ActiveChatData: action.response,
      };
    }

    case actions.PUSH_MESSAGE_DATA: {
      return {
        ...state,
        PushMessageData: action.response,
      };
    }

    case actions.PUSH_CHAT_DATA: {
      return {
        ...state,
        PushChatData: action.response,
      };
    }

    case actions.FILE_UPLOAD_DATA: {
      return {
        ...state,
        FileUploadData: action.response,
      };
    }

    case actions.ACTIVE_MESSAGE_DATA: {
      return {
        ...state,
        ActiveMessageData: action.response,
      };
    }

    case actions.GET_ALL_STARRED_MESSAGES_INIT: {
      return {
        ...state,
        AllStarMessagesData: {
          AllStarMessagesResponse: [],
          AllStarMessagesResponseMessage: "",
          Loading: true,
        },
      };
    }

    case actions.GET_ALL_STARRED_MESSAGES_SUCCESS: {
      return {
        ...state,
        AllStarMessagesData: {
          AllStarMessagesResponse: action.response,
          AllStarMessagesResponseMessage: action.message,
          Loading: false,
        },
        errorSeverity: "success",
      };
    }

    case actions.GET_ALL_STARRED_MESSAGES_FAIL: {
      return {
        ...state,
        AllStarMessagesData: {
          AllStarMessagesResponse: [],
          AllStarMessagesResponseMessage: action.message,
          Loading: false,
        },
        errorSeverity: "error",
      };
    }

    case actions.MQTT_MESSAGE_DELETED: {
      return {
        ...state,
        MqttMessageDeleteData: action.response,
      };
    }

    case actions.DOWNLOAD_CHAT_EMPTY: {
      return {
        ...state,
        DownloadChatData: {
          DownloadChatResponse: action.response,
          DownloadChatResponseMessage: "",
        },
      };
    }

    case actions.GET_ALL_MESSAGES_INIT: {
      return {
        ...state,
        Loading: true,
      };
    }

    case actions.GET_ALL_MESSAGES_SUCCESS: {
      return {
        ...state,
        AllMessagesData: action.response,
        Loading: false,
        errorSeverity: "success",
      };
    }

    case actions.GET_ALL_MESSAGES_FAIL: {
      return {
        ...state,
        AllMessagesData: action.response,
        Loading: false,
        errorSeverity: "error",
      };
    }

    case actions.MQTT_GROUP_LEFT: {
      const groupIDToRemove = action.response.data[0].groupID;
      const chatsData = state.AllUserChats.AllUserChatsData;

      // Before the chat list has loaded AllUserChatsData is [] and has no
      // allMessages; reading .filter on it threw and the event was lost. In that
      // case the list is left exactly as it is (replacing the [] with {} would
      // break every consumer that checks `.length`).
      const updatedChatsData = Array.isArray(chatsData?.allMessages)
        ? {
            ...chatsData,
            // remove the matching record
            allMessages: chatsData.allMessages.filter(
              (message) => message.id !== groupIDToRemove,
            ),
          }
        : chatsData;

      // Return the updated state
      return {
        ...state,
        AllUserChats: {
          ...state.AllUserChats,
          AllUserChatsData: updatedChatsData,
          ResponseMessage: action.message,
        },
        MqttGroupLeftData: action.response,
      };
    }

    case actions.MQTT_GROUP_MEMBER_LEFT: {
      const loaded = state.GetPrivateGroupMembers?.GetPrivateGroupMembersResponse;
      const users = loaded?.groupUsers;
      if (!Array.isArray(users)) return state;
      return {
        ...state,
        GetPrivateGroupMembers: {
          ...state.GetPrivateGroupMembers,
          GetPrivateGroupMembersResponse: {
            ...loaded,
            groupUsers: users.filter(
              (user) =>
                !(
                  Number(user.userID) === Number(action.userID) &&
                  Number(user.groupID ?? action.groupID) ===
                    Number(action.groupID)
                ),
            ),
          },
        },
      };
    }

    case actions.MQTT_GROUP_MEMBER_ADDED: {
      const loaded = state.GetPrivateGroupMembers?.GetPrivateGroupMembersResponse;
      const users = loaded?.groupUsers;
      const added = action.members || [];
      if (!Array.isArray(users) || users.length === 0 || added.length === 0) {
        return state;
      }
      const sample = users[0];
      const groupID = Number(added[0].groupID);
      // only when the group whose info is loaded is the one that changed
      const sameGroup =
        sample.groupID !== undefined && sample.groupID !== null
          ? Number(sample.groupID) === groupID
          : sample.name === added[0].groupName;
      if (!sameGroup) return state;

      const newUsers = added
        .filter(
          (member) =>
            !users.some((user) => Number(user.userID) === Number(member.userID)),
        )
        .map((member) => ({
          ...sample,
          userID: member.userID,
          userName: member.userName,
          groupID: member.groupID,
          name: member.groupName ?? sample.name,
        }));
      if (newUsers.length === 0) return state;

      return {
        ...state,
        GetPrivateGroupMembers: {
          ...state.GetPrivateGroupMembers,
          GetPrivateGroupMembersResponse: {
            ...loaded,
            groupUsers: [...users, ...newUsers],
          },
        },
      };
    }

    case actions.DELETE_MULTIPLE_MESSAGES_INIT: {
      return {
        ...state,
        // Loading: true,
      };
    }

    case actions.DELETE_MULTIPLE_MESSAGES_SUCCESS: {
      return {
        ...state,
        MultipleMessagesDeletedData: {
          MultipleMessagesDeletedResponse: action.response,
          MultipleMessagesDeletedResponseMessage: action.message,
        },
        errorSeverity: "success",
      };
    }

    case actions.DELETE_MULTIPLE_MESSAGES_FAIL: {
      return {
        ...state,
        MultipleMessagesDeletedData: {
          MultipleMessagesDeletedResponse: [],
          MultipleMessagesDeletedResponseMessage: action.message,
        },
        errorSeverity: "error",
      };
    }

    case actions.LAST_MESSAGE_DELETION: {
      const d = firstOf(action.response);
      return {
        ...state,
        LastMessageDeletionObject: action.response,
        AllUserChats:
          d && d.chatID !== undefined
            ? withChatList(state, (rows) =>
                d.messageBody === ""
                  ? // the chat has no message left: it leaves the list
                    rows.filter((row) => row.id !== d.chatID)
                  : rows.map((row) =>
                      row.id === d.chatID
                        ? {
                            ...row,
                            messageBody: d.messageBody,
                            senderID: d.senderID,
                            sentDate: d.sentDate,
                            receivedDate: d.receivedDate,
                            seenDate: d.seenDate,
                          }
                        : row,
                    ),
              )
            : state.AllUserChats,
      };
    }

    case actions.GET_IMAGE_DATA: {
      return {
        ...state,
        imageData: action.response,
      };
    }

    default:
      return { ...state };
  }
};
export default talkReducer;
