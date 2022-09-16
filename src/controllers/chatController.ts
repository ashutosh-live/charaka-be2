import { validationResult } from "express-validator";
import apiResponse from "../helpers/apiResponse";
import { authenticateJWT, authenticateJWTSocket } from "../middlewares/jwt";
import responseCode from '../helpers/response';
import chatModel from "../models/chatModel";


class ChatController {

    constructor() {

    }


    public updateUserChatStatus(socket, userId, status) {
        try {
            // Extract the validation errors from a request.
            chatModel.updateUserChatStatus(userId, status, function (error: boolean, data: any) {
                if (!error) {
                    socket.emit('userList', { error: false, data: data, msg: responseCode['CHAT0001'].msg, code: responseCode['CHAT0001'].code })
                }
                else {
                    socket.emit('errorHandler', { error: true, data: null, msg: responseCode['GEN0004'].msg, code: responseCode['GEN0004'].code })
                }
})

        } catch (error) {
            //throw error in json response with status 500.
            socket.emit('errorHandler', { error: true, data: null, msg: responseCode['GEN0004'].msg, code: responseCode['GEN0004'].code })
        }

    }

    public usersList(socket) {
        try {
            // Extract the validation errors from a request.
            chatModel.usersList(function (error: boolean, data: any) {
                if (!error) {
                    socket.emit('usersList', { error: false, data: data, msg: responseCode['CHAT0001'].msg, code: responseCode['CHAT0001'].code })
                }
                else{
                    socket.emit('errorHandler', { error: true, data: null, msg: responseCode['GEN0004'].msg, code: responseCode['GEN0004'].code })
                }
            })

        } catch (error) {
            //throw error in json response with status 500.
            socket.emit('errorHandler', { error: true, data: null, msg: responseCode['GEN0004'].msg, code: responseCode['GEN0004'].code })
        }

    }
    
    public getChatRoomList(socket, userId) {
        try {
            // Extract the validation errors from a request.
            chatModel.getChatRoomList(userId, function (error: boolean, data: any) {
                if (!error) {
                    socket.emit('getChatRoomList', { error: false, data: data, msg: responseCode['CHAT0001'].msg, code: responseCode['CHAT0001'].code })
                }
                else {
                    socket.emit('errorHandler', { error: true, data: null, msg: responseCode['GEN0004'].msg, code: responseCode['GEN0004'].code })
                }
            })

        } catch (error) {
            //throw error in json response with status 500.
            socket.emit('errorHandler', { error: true, data: null, msg: responseCode['GEN0004'].msg, code: responseCode['GEN0004'].code })
        }

    }

    public sendMessage(socket, data, userId) {
        try {
            // Extract the validation errors from a request.
            chatModel.sendMessage(data, userId, function (error: boolean, data: any) {
                if (!error) {
                    socket.emit('sendMessage', { error: false, data: data, msg: responseCode['CHAT0001'].msg, code: responseCode['CHAT0001'].code })
                }
                else {
                    socket.emit('errorHandler', { error: true, data: null, msg: responseCode['GEN0004'].msg, code: responseCode['GEN0004'].code })
                }
            })

        } catch (error) {
            //throw error in json response with status 500.
            socket.emit('errorHandler', { error: true, data: null, msg: responseCode['GEN0004'].msg, code: responseCode['GEN0004'].code })
        }

    }

    public createChatRoom(socket, data, userId) {
        try {
            // Extract the validation errors from a request.
            chatModel.createChatRoom(data, userId, function (error: boolean, data: any) {
                if (!error) {
                    socket.emit('createChatRoom', { error: false, data: data, msg: responseCode['CHAT0001'].msg, code: responseCode['CHAT0001'].code })
                } 
                else {
                    socket.emit('errorHandler', { error: true, data: null, msg: responseCode['GEN0004'].msg, code: responseCode['GEN0004'].code })
                }
            })

        } catch (error) {
            //throw error in json response with status 500.
            socket.emit('errorHandler', { error: true, data: null, msg: responseCode['GEN0004'].msg, code: responseCode['GEN0004'].code })
        }

    }

    public sendMessageToChatRoom(socket, data, userId) {
        try {
            // Extract the validation errors from a request.
            chatModel.sendMessageToChatRoom(socket, data, userId, function (error: boolean, msg: any, data: any) {
                if (error) {
                    socket.emit('errorHandler', { error: true, data: null, msg: msg ? responseCode[msg].msg : responseCode['GEN0004'].msg, code: msg ? responseCode[msg].code : responseCode['GEN0004'].code })
                }
            })

        } catch (error) {
            //throw error in json response with status 500.
            socket.emit('errorHandler', { error: true, data: null, msg: responseCode['GEN0004'].msg, code: responseCode['GEN0004'].code })
        }

    }


}

export default ChatController;