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
      if (!onlineUsersSocketArray[userId]) {
        onlineUsersSocketArray[userId] = { userId: userId, socket: socket };
        onlineUserArray.push(userId);
      }

      //  if (socket.handshake.query.isUserOnline == 0) {
      //chatController.updateUserChatStatus(socket, userId, 1);
      //  }

      if (socket.handshake.query.userId) {
        //chatController.usersList(socket, onlineUsers);
        chatController.getChatRoomList(socket, userId, onlineUserArray);

        socket.emit("connected", { error: false, msg: "connected" });
      }

      socket.on("getChatRoomList", function (data) {
        chatController.getChatRoomList(socket, userId, onlineUserArray);
      });

      socket.on("joinRoom", function (data) {
        var socketId =
          onlineUsersSocketArray[userId] &&
          onlineUsersSocketArray[userId].socket;
        socketId.join(data.chatRoomId);
      });

      socket.on("sendMessageToChatRoom", function (data) {
        chatController.sendMessageToChatRoom(
          socket,
          data,
          userId,
          onlineUsersSocketArray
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

      // socket.on('upload', function (files) {
      //     console.log(files.files,'-----------')
      //     chatController.sendFilesInChatRoom(socket, files.files, userId, files.roomId)
      //     // io.socket.request({
      //     //     method: 'get',
      //     //     url: '/chatRoom/',
      //     //     data: {
      //     //         limit: files
      //     //     },
      //     //     headers: {
      //     //         'x-csrf-token': 'ji4brixbiub3'
      //     //     }
      //     // }, function (resData, jwres) {
      //     //     if (jwres.error) {
      //     //         console.log(jwres.statusCode); // => e.g. 403
      //     //         return;
      //     //     }

      //     //     console.log(jwres.statusCode); // => e.g. 200

      //     // });
      // })

      socket.on("disconnect", function () {
        //  chatController.updateUserChatStatus(socket, userId, 0);
        delete onlineUsersSocketArray[userId];

        const index = onlineUserArray.indexOf(userId);
        if (index !== -1) return onlineUserArray.splice(index, 1)[0];

        console.log("socket server disconnect");
      });
    });
  }
}

export default Chat;
