//import * as express from 'express';
/* GET home page. */

//import ChatController from '../controllers/chatController';
import ChatController from '../controllers/chatController'
import { authenticateJWTSocket } from "../middlewares/jwt";


class Chat{



    constructor() {
    }


    public connection(io): any {
        io.on('connection', (socket) => {
            let chatController = new ChatController();

            authenticateJWTSocket(socket);

            let userId = socket.handshake.query.userId;

            if (socket.handshake.query.isUserOnline == 0) {
                chatController.updateUserChatStatus(socket, userId, 1);
            }

            if (socket.handshake.query.userId) {

                chatController.getChatRoomList(socket, userId);
                //chatController.usersList(socket);
                socket.emit('connected', { "error": false, "msg": "connected" });
            }

            socket.on('sendMessageToChatRoom', function (data) {

                chatController.sendMessageToChatRoom(socket, data, userId)
            });

            socket.on('getMessageByChatRoomId', function (data) {
                chatController.getMessageByChatRoomId(socket, data)
            });

            socket.on('searchUserToChat', function (data) {
                chatController.searchUserToChat(socket, data.search)
            });

            socket.on('disconnect', function (username) {
                chatController.updateUserChatStatus(socket, userId, 0);
                chatController.usersList(socket);

                console.log('socket server disconnect')

            })

        });
    }
}

export default Chat;
