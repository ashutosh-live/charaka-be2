//import * as express from 'express';
/* GET home page. */

//import ChatController from '../controllers/chatController';
import ChatController from "../controllers/chatController";
import { authenticateJWTSocket } from "../middlewares/jwt";

let onlineUsersSocketArray: { [k: number]: any } = {};
let onlineUserArray = [];

class Chat {
  constructor() {}

  public connection(io): any {
    io.on("connection", (socket) => {
      let chatController = new ChatController();

      authenticateJWTSocket(socket);

      let userId = socket.handshake.query.userId;
      // if (!onlineUsersSocketArray[userId]) {
      //   onlineUsersSocketArray[userId] = { userId: userId, socket: socket };
      //   onlineUserArray.push(userId);
      // }

      if (userId) {
        if (!onlineUsersSocketArray[userId]) {
          onlineUsersSocketArray[userId] = { userId: userId, socket: socket };
          onlineUserArray.push(userId);
          chatController.getChatRoomList(io, socket, userId, onlineUserArray);
        }
        //chatController.getChatRoomList(io, socket, userId, onlineUserArray);


        socket.emit("connected", { error: false, msg: "connected" });
      }

      socket.on("onlineUsersList", function (data) {
        chatController.onlineUsersList(io, socket, onlineUserArray);
      });

      socket.on(" getChatRoomList", function (data) {
        chatController.getChatRoomList(io, socket, userId, onlineUserArray);
      });

      socket.on("joinRoom", function (data) {
        data.chatRoomId && socket.join(data.chatRoomId);
      });

      socket.on("sendMessageToChatRoom", function (data) {
        chatController.sendMessageToChatRoom(
          socket,
          data,
          userId,
          onlineUsersSocketArray,
          onlineUserArray
        );
      });

      socket.on("getMessageByChatRoomId", function (data) {
        chatController.getMessageByChatRoomId(socket, data, userId);
      });

      socket.on("searchUserToChat", function (data) {
        chatController.searchUserToChat(socket, data.search);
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

        chatController.getChatRoomList(io, socket, userId, onlineUserArray);

        console.log("socket server disconnect");
      });
    });
  }
}

export default Chat;
