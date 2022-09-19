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
            
            let userId = socket.handshake.query.userId ;

            console.log('------' , userId);

            if(socket.handshake.query.userId ) {
                chatController.updateUserChatStatus(socket, userId, 1);
                chatController.getChatRoomList(socket, userId);
                //chatController.usersList(socket);
                socket.emit('connected', { "error": false, "msg": "connected" });
            }
            
            socket.on('sendMessageToChatRoom', function (data) {
                console.log(userId, '******');
                chatController.sendMessageToChatRoom(socket, data, userId)
            });

            socket.on('getMessageByChatRoomId', function (data) {
                chatController.getMessageByChatRoomId(socket, data)
            });

            // socket.on('createChatRoom', function (data) {
            //     chatController.createChatRoom(socket, data, userId)
            // });
    

            socket.on('disconnect', function (username) {
                chatController.updateUserChatStatus(socket, userId, 0);
                chatController.usersList(socket);

                console.log('socket server disconnect')

            })

            // socket.on('chat_message', function (message) {
            //     io.emit('chat_message', '<strong>' + socket.username + '</strong>: ' + message);
            // });

        });
    }
}

export default Chat;
