//import * as express from 'express';
/* GET home page. */

import ChatController from '../controllers/chatController';
import { authenticateJWTSocket } from "../middlewares/jwt";


class Chat{

    private chatController;

	constructor(){
		this.chatController = new ChatController();
	}

        public connection(io): any {
        io.sockets.on('connection', function (socket) {
            // socket.on('username', function (username) {
            //     socket.username = username;
            //     io.emit('is_online', '🔵 <i>' + socket.username + ' join the chat..</i>');
            // });
            console.log('socket server started');


            socket.on("userList", function(data) {
                authenticateJWTSocket(socket),

                this.chatController.userList(socket, data);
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
