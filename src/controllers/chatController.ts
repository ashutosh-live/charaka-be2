import { validationResult } from "express-validator";
import apiResponse from "../helpers/apiResponse";
import { authenticateJWT, authenticateJWTSocket } from "../middlewares/jwt";
import responseCode from "../helpers/response";
import chatModel from "../models/chatModel";

class ChatController {
  constructor() {}

  public updateUserChatStatus(socket, userId, status) {
    try {
      // Extract the validation errors from a request.
      chatModel.updateUserChatStatus(
        userId,
        status,
        function (error: boolean, code: any, data: any) {
          if (!error) {
            socket.emit("userList", {
              error: false,
              data: data,
              msg: responseCode[code].msg,
              code: responseCode[code].code,
            });
          } else {
            socket.emit("errorHandler", {
              error: true,
              data: null,
              msg: responseCode["GEN0004"].msg,
              code: responseCode["GEN0004"].code,
            });
          }
        }
      );
    } catch (error) {
      //throw error in json response with status 500.
      socket.emit("errorHandler", {
        error: true,
        data: null,
        msg: responseCode["GEN0004"].msg,
        code: responseCode["GEN0004"].code,
      });
    }
  }

  public usersList(socket) {
    try {
      // Extract the validation errors from a request.
      chatModel.usersList(function (error: boolean, data: any) {
        if (!error) {
          socket.emit("usersList", {
            error: false,
            data: data,
            msg: responseCode["CHAT0001"].msg,
            code: responseCode["CHAT0001"].code,
          });
        } else {
          socket.emit("errorHandler", {
            error: true,
            data: null,
            msg: responseCode["GEN0004"].msg,
            code: responseCode["GEN0004"].code,
          });
        }
      });
    } catch (error) {
      //throw error in json response with status 500.
      socket.emit("errorHandler", {
        error: true,
        data: null,
        msg: responseCode["GEN0004"].msg,
        code: responseCode["GEN0004"].code,
      });
    }
  }

  public getChatRoomList(socket, userId) {
    try {
      // Extract the validation errors from a request.
      chatModel.getChatRoomList(userId, function (error: boolean, code: any, data: any) {
        if (!error) {
          socket.emit("getChatRoomList", {
            error: false,
            data: data,
            msg: responseCode[code].msg,
            code: responseCode[code].code,
          });
        } else {
          socket.emit("errorHandler", {
            error: true,
            data: null,
            msg: responseCode["GEN0004"].msg,
            code: responseCode["GEN0004"].code,
          });
        }
      });
    } catch (error) {
      //throw error in json response with status 500.
      socket.emit("errorHandler", {
        error: true,
        data: null,
        msg: responseCode["GEN0004"].msg,
        code: responseCode["GEN0004"].code,
      });
    }
  }

  public getMessageByChatRoomId(socket, data) {
    try {
      // Extract the validation errors from a request.
      chatModel.getMessageByChatRoomId(data.chatRoomId, function (error: boolean,code :any, data: any) {
          if (!error) {
              socket.emit("getMessageByChatRoomIdSuccess", {
                  error: false,
                  data: data,
                  msg: responseCode[code].msg,
                  code: responseCode[code].code,
              });
          } else {
              socket.emit("errorHandler", {
                  error: true,
                  data: null,
                  msg: responseCode[code].msg,
                  code: responseCode[code].code,
              });
          }
      }
      );
    } catch (error) {
      //throw error in json response with status 500.
      socket.emit("errorHandler", {
        error: true,
        data: null,
        msg: responseCode["GEN0004"].msg,
        code: responseCode["GEN0004"].code,
      });
    }
  }

    public sendMessageToChatRoom(socket, data, userId) {
        try {
            // Extract the validation errors from a request.
            chatModel.sendMessageToChatRoom(socket, data, userId, function (error: boolean, code: any, data: any) {
                if (!error) {
                    socket.emit("sendMessageToChatRoomSuccess",
                        {
                            error: false,
                            data: data,
                            msg: responseCode[code].msg,
                            code: responseCode[code].code,
                        });
                } else {
                    socket.emit("errorHandler",
                        {
                            error: true,
                            data: null,
                            msg: code ? responseCode[code].msg : responseCode["GEN0004"].msg,
                            code: code ? responseCode[code].code : responseCode["GEN0004"].code,
                        });
                }
            }
            );
        } catch (error) {
            //throw error in json response with status 500.
            socket.emit("errorHandler",
                {
                    error: true,
                    data: null,
                    msg: responseCode["GEN0004"].msg,
                    code: responseCode["GEN0004"].code,
                });
        }
    }


    public async searchUserToChat(socket, search) {
        try {
          // Extract the validation errors from a request.
          chatModel.searchUserToChat(search, function (error: boolean, code: any, data: any) {
              if (!error) {
                  socket.emit("searchUserToChat", {
                      error: false,
                      data: data,
                      msg: responseCode[code].msg,
                      code: responseCode[code].code,
                  });
              } else {
                  socket.emit("errorHandler", {
                      error: true,
                      data: null,
                      msg: responseCode["GEN0004"].msg,
                      code: responseCode["GEN0004"].code,
                  });
              }
          }
          );
        } catch (error) {
            //throw error in json response with status 500.
            socket.emit("errorHandler", {
                error: true,
                data: null,
                msg: responseCode["GEN0004"].msg,
                code: responseCode["GEN0004"].code,
          });
        }
      }
}

export default ChatController;
