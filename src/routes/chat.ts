//import * as express from 'express';
/* GET home page. */

//import ChatController from '../controllers/chatController';
import ChatController from "../controllers/chatController";
import { authenticateJWTSocket } from "../middlewares/jwt";

let onlineUsersSocketArray: { [k: number]: any } = {};
let onlineUserArray = [];
let allDbUsers: any[];

class Chat {
  constructor() {}

  public connection(io): any {
    io.on("connection", (socket) => {
      let chatController = new ChatController();

      authenticateJWTSocket(socket);

      let userId = socket.handshake.query.userId;

      if (userId) {
        if (!onlineUsersSocketArray[userId]) {
          onlineUsersSocketArray[userId] = { userId: userId, socket: socket };
          onlineUserArray.push(userId);
          // io.sockets.on("getChatRoomListOneTime", function (data) {
          chatController.allDbUsers(function (error, code, data) {
            if (!error) allDbUsers = data;
          });
          // });
        }

        socket.emit("connected", { error: false, msg: "connected" });
      }

      io.sockets.emit("onlineUsersList", {
        error: false,
        data: onlineUserArray,
      });

      socket.on("updateUnreadCount", function (data) {
        chatController.updateUnreadCount(socket, data, userId);
      });

      socket.on("getChatRoomList", function (data) {
        chatController.getChatRoomList(socket, userId, allDbUsers);
      });

      socket.on("joinRoom", function (data) {
        data.chatRoomId && socket.join(data.chatRoomId);
        console.log("I have joined");
      });

      socket.on("sendMessageToChatRoom", function (data) {
        chatController.sendMessageToChatRoom(
          io,
          socket,
          data,
          userId,
          onlineUsersSocketArray,
          allDbUsers
        );
      });

      socket.on("getMessageByChatRoomId", function (data) {
        chatController.getMessageByChatRoomId(socket, data, userId);
      });

      socket.on("searchUserToChat", function (data) {
        chatController.searchUserToChat(socket, data.search);
      });

      socket.on("createNewGroup", function (data) {
        console.log(data,'000000000');
        chatController.createNewGroup(io,socket, userId, data, allDbUsers, onlineUsersSocketArray);
      });

      socket.on("addUserInChatGroup", function (data) {
        chatController.addUserInChatGroup(io, socket, userId, data, allDbUsers, onlineUsersSocketArray);
      });

      socket.on("removeUserFromChatGroup", function (data) {
        chatController.removeUserFromChatGroup(io, socket, data, onlineUsersSocketArray);
      });

      socket.on("changeChatGroupName", function (data) {
        chatController.changeChatGroupName(io, socket, data);
      });

      socket.on("getGroupCreatedBy", function (data) {
        chatController.getGroupCreatedBy(socket, data.chatRoomId);
      });

      socket.on("changeGroupImage", function (data) {
        chatController.changeGroupImage(io, socket, data, userId);
      });

      socket.on("leaveRoom", function (data) {
        chatController.leaveChatRoom(
          socket,
          data,
          userId,
          onlineUsersSocketArray
        );
      });

      socket.on("upload", function (files) {
        chatController.sendFilesInChatRoom(
          socket,
          files,
          userId,
          onlineUsersSocketArray
        );
      });

      socket.on("disconnect", function () {
        delete onlineUsersSocketArray[userId];

        const index = onlineUserArray.indexOf(userId);
        if (index !== -1) return onlineUserArray.splice(index, 1)[0];
        console.log("socket server disconnect");
      });
    });
  }
}

export default Chat;
