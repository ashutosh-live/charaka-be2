import { validationResult } from "express-validator";
import apiResponse from "../helpers/apiResponse";
import { authenticateJWT, authenticateJWTSocket } from "../middlewares/jwt";
import responseCode from '../helpers/response';
import chatModel from "../models/chatModel";


class ChatController {

    constructor() {

    }

    public userList(socket, data) {
        try {
            // Extract the validation errors from a request.
            chatModel.userList(function (error: boolean, data: any) {
                if (!error) {
                    socket.emit('userList', { error: false, data: data, msg: responseCode['CHAT0001'].msg, code: responseCode['CHAT0001'].code })
                }

                socket.emit('errorHandler', { error: true, data: null, msg: responseCode['GEN0004'].msg, code: responseCode['GEN0004'].code })
            })

        } catch (error) {
            //throw error in json response with status 500.
            socket.emit('errorHandler', { error: true, data: null, msg: responseCode['GEN0004'].msg, code: responseCode['GEN0004'].code })
        }

    }

    public updateUserChatStatus(socket, userId, status) {
        try {
            // Extract the validation errors from a request.
            chatModel.updateUserChatStatus(userId, status, function (error: boolean, data: any) {
                if (!error) {
                    socket.emit('userList', { error: false, data: data, msg: responseCode['CHAT0001'].msg, code: responseCode['CHAT0001'].code })
                }

                socket.emit('errorHandler', { error: true, data: null, msg: responseCode['GEN0004'].msg, code: responseCode['GEN0004'].code })
            })

        } catch (error) {
            //throw error in json response with status 500.
            socket.emit('errorHandler', { error: true, data: null, msg: responseCode['GEN0004'].msg, code: responseCode['GEN0004'].code })
        }

    }

    public activeUsersList(socket) {
        try {
            // Extract the validation errors from a request.
            chatModel.activeUsersList(function (error: boolean, data: any) {
                if (!error) {
                    console.log(data,'data')
                    socket.emit('activeUsersList', { error: false, data: data, msg: responseCode['CHAT0001'].msg, code: responseCode['CHAT0001'].code })
                }

                socket.emit('errorHandler', { error: true, data: null, msg: responseCode['GEN0004'].msg, code: responseCode['GEN0004'].code })
            })

        } catch (error) {
            //throw error in json response with status 500.
            socket.emit('errorHandler', { error: true, data: null, msg: responseCode['GEN0004'].msg, code: responseCode['GEN0004'].code })
        }

    }
    
    public getChatRoom(socket, userId) {
        try {
            // Extract the validation errors from a request.
            chatModel.getChatRoom(userId, function (error: boolean, data: any) {
                if (!error) {
                    socket.emit('userList', { error: false, data: data, msg: responseCode['CHAT0001'].msg, code: responseCode['CHAT0001'].code })
                }

                socket.emit('errorHandler', { error: true, data: null, msg: responseCode['GEN0004'].msg, code: responseCode['GEN0004'].code })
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
                    socket.emit('userList', { error: false, data: data, msg: responseCode['CHAT0001'].msg, code: responseCode['CHAT0001'].code })
                }

                socket.emit('errorHandler', { error: true, data: null, msg: responseCode['GEN0004'].msg, code: responseCode['GEN0004'].code })
            })

        } catch (error) {
            //throw error in json response with status 500.
            socket.emit('errorHandler', { error: true, data: null, msg: responseCode['GEN0004'].msg, code: responseCode['GEN0004'].code })
        }

    }


}

export default ChatController;