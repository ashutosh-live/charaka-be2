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

           console.log( socket.handshake.query.token,'socket.query')

            let userId = ( socket.handshake.query) ? socket.handshake.query.token : null;
            authenticateJWTSocket(socket);

            console.log('socket server started');

            if(userId) {
                chatController.updateUserChatStatus(socket, userId);
            }
            
            socket.on('message', function (id) {
                chatController.sendMessage(socket, userId, id)
                io.emit('is_online', '🔵 <i>' + socket.username + ' join the chat..</i>');
            });

            socket.on("userList", function(data) {
                authenticateJWTSocket(socket),
                chatController.userList(socket, data);
            });

            socket.on('disconnect', function (username) {
                //io.emit('is_online', '🔴 <i>' + socket.username + ' left the chat..</i>');
                console.log('socket server disconnect')

            })

            // socket.on('chat_message', function (message) {
            //     io.emit('chat_message', '<strong>' + socket.username + '</strong>: ' + message);
            // });

        });
    }
}

export default Chat;
