import { validationResult } from "express-validator";
import apiResponse from "../helpers/apiResponse";
import { authenticateJWT, authenticateJWTSocket } from "../middlewares/jwt";
import responseCode from "../helpers/response";
import chatModel from "../models/chatModel";
import * as randomstring from "randomstring";
import s3 from "../helpers/S3";
import { response } from "express";

class ChatController {
  constructor() {}

  public getChatRoomList(socket, userId, allDbUsers) {
    try {
      // Extract the validation errors from a request.
      chatModel.getChatRoomList(
        userId,
        allDbUsers,
        function (error: boolean, code: any, data: any) {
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
 
  public updateUnreadCount(socket, data, userId) {
    let chatRoomId = data.chatRoomId;

    chatModel.updateUnreadCount(chatRoomId, userId, function (err, code, data) {
      if (err) {
        socket.emit("errorHandler", {
          error: true,
          data: null,
        });
      } else {
        socket.emit("updateUnreadCount", {
          error: false,
          data: data,
        });
      }
    });
  }

  public getMessageByChatRoomId(socket, messageData, userId) {
    try {
      // Extract the validation errors from a request.
      chatModel.getMessageByChatRoomId(
        messageData.chatRoomId,
        function (error: boolean, code: any, data: any) {
          if (!error) {
            socket.emit("getMessageByChatRoomIdSuccess", {
              error: false,
              data: data,
              messageData: messageData,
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

  public sendMessageToChatRoom(
    io,
    socket,
    messageData,
    userId,
    onlineUsersSocketArray,
    allDbUsers
  ) {
    try {
      // Extract the validation errors from a request.
      chatModel.sendMessageToChatRoom(messageData, userId, allDbUsers, function (error: boolean, code: any, data: any) {
          if (!error) {
            socket.join(data.chatRoomId);

            let recieverIds: number[] = isNaN(messageData.recieverId)
              ? messageData.recieverId.split(",")
              : [messageData.recieverId];

            if (recieverIds.length > 0) {
              recieverIds.forEach((recieverId) => {
                recieverId > 0 &&
                  onlineUsersSocketArray[recieverId] &&
                  onlineUsersSocketArray[recieverId].socket.join(
                    data.chatRoomId
                  );
                 // console.log(onlineUsersSocketArray[recieverId]);
              });
            }
            
            socket.to(data.chatRoomId).emit("sendMessageToChatRoom", {
              error: false,
              data: data,
              msg: responseCode[code].msg,
              code: responseCode[code].code,
            });
            socket.emit("sendMessageToSender", {
              error: false,
              data: data,
              msg: responseCode[code].msg,
              code: responseCode[code].code,
            });
          } else {
            socket.emit("errorHandler", {
              error: true,
              data: null,
              msg: code ? responseCode[code].msg : responseCode["GEN0004"].msg,
              code: code
                ? responseCode[code].code
                : responseCode["GEN0004"].code,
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

  public async searchUserToChat(socket, search) {
    try {
      // Extract the validation errors from a request.
      chatModel.searchUserToChat(
        search,
        function (error: boolean, code: any, data: any) {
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

  public leaveChatRoom(socket, data, userId, onlineUsersSocketArray): any {
    let userSocketId =
      onlineUsersSocketArray[userId] && onlineUsersSocketArray[userId].socket;
    socket.in(userSocketId).socketsLeave(data.chatRoomId);
  }

  public sendFilesInChatRoom(
    socket,
    files,
    userId,
    onlineUsersSocketArray
  ): any {
    try {
      chatModel.saveChatRoomFilesToS3(
        files,
        userId,
        function (error: boolean, code: any, data) {
          if (!error) {
            files.recieverId != "" &&
              onlineUsersSocketArray[files.recieverId] &&
              onlineUsersSocketArray[files.recieverId].socket.join(
                data.chatRoomId
              );
            socket.broadcast.to(data.chatRoomId).emit("success");

            socket.emit("saveChatRoomFilesToS3Success", {
              error: false,
              data: data.data,
              msg: responseCode["GEN0001"].msg,
              code: responseCode["GEN0001"].code,
            });

            chatModel.saveChatFilesToRedis(
              userId,
              files,
              data.data,
              function (err, code, response) {
                if (!err) {
                  socket.emit("saveChatFilesToRedisSuccess", {
                    error: false,
                    data: response,
                    msg: responseCode[code].msg,
                    code: responseCode[code].code,
                  });
                }
              }
            );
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
    } catch (err) {
      return socket.emit("errorHandler", {
        error: true,
        data: null,
        msg: responseCode["GEN0004"].msg,
        code: responseCode["GEN0004"].code,
      });
    }
  }

  public onlineUsersList(io, socket, onlineUsers) {
    try {
      // Extract the validation errors from a request.

      socket.broadcast("onlineUsersList", {
        error: false,
        data: onlineUsers,
        msg: responseCode["CHAT0011"].msg,
        code: responseCode["CHAT0011"].code,
        onlineUsers: onlineUsers,
      });
      //  else {
      //     socket.emit("errorHandler", {
      //       error: true,
      //       data: null,
      //       msg: responseCode["GEN0004"].msg,
      //       code: responseCode["GEN0004"].code,
      //     });
      //   }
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

  public async allDbUsers(callback: Function): Promise<any> {
    try {
      chatModel.allDbUsers(function (err, code, data) {
        if (!err) return callback(false, code, data);
        return callback(true, code, null);
      });
    } catch (error) {
      callback(true, "GEN0004", null);
    }
  }

  public createNewGroup(io, socket, userId, data, allDbUsers, onlineUsersSocketArray) {
    try {
      // Extract the validation errors from a request.

      chatModel.createNewGroup(userId, data, allDbUsers, onlineUsersSocketArray, function (error, code, data) {
        if (!error) {
          
          socket.join(data.chatRoomId);
          console.log(io.sockets.adapter.rooms.get(data.chatRoomId));
          console.log(data.chatRoomId);
          io.sockets.to(data.chatRoomId).emit("createNewGroup", {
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

  public addUserInChatGroup(io, socket, userId, data, allDbUsers, onlineUsersSocketArray) {
    try {
      // Extract the validation errors from a request.
      chatModel.addUsersInGroupChat(data.data, data.chatRoomId, userId, allDbUsers, onlineUsersSocketArray, function (error, code, response) {
        if (!error) {
          console.log(data.chatRoomId)
          console.log(io.sockets.adapter.rooms.get(data.chatRoomId));
          io.sockets.to(data.chatRoomId).emit("addUserInChatGroup", {
            error: false,
            data: {data: response, chatRoomId: data.chatRoomId},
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

  public removeUserFromChatGroup(io, socket, data, onlineUsersSocketArray) {
    try {
      // Extract the validation errors from a request.
      chatModel.removeUserFromChatGroup(data, function (error, code, data) {
        if (!error) {
          let userSocketId = onlineUsersSocketArray[data.userId] && onlineUsersSocketArray[data.userId].socket;
        
          io.sockets.to(data.chatRoomId).emit("removeUserFromChatGroup", {
            error: false,
            data: data,
            msg: responseCode[code].msg,
            code: responseCode[code].code,
          });
          //socket.in(userSocketId).socketsLeave(data.chatRoomId);
          userSocketId.leave(data.chatRoomId);
        } else {
          socket.emit("errorHandler", {
            error: true,
            data: null,
            msg: responseCode[code].msg,
            code: responseCode[code].code,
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

  public changeChatGroupName(io, socket, data) {
    try {
      // Extract the validation errors from a request.
      chatModel.changeChatGroupName(data.chatRoomId, data.chatRoomName, function (error, code, chatGroupName) {
        if (!error) {
          console.log('****', data.chatRoomId)
          console.log('----',io.sockets.adapter.rooms.get(data.chatRoomId));
          io.sockets.to(data.chatRoomId).emit("changeChatGroupName", {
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

  public getGroupCreatedBy(socket, chatRoomId) {
    try {
      // Extract the validation errors from a request.
      chatModel.getGroupCreatedBy(chatRoomId, function (error, code, data) {
        if (!error) {
          socket.emit("getGroupCreatedBy", {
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

  public changeGroupImage(io, socket, data, userId) {
    try {
      chatModel.changeGroupImage(data, userId, function (error, code, result) {
        if (!error) {
            console.log(result)
            console.log(result.chatRoomIcon.chatRoomId)
          io.sockets.to(result.chatRoomIcon.chatRoomId).emit("changeGroupImage", {
            error: false,
            data: result,
            msg: responseCode[code].msg,
            code: responseCode[code].code,
          });
        } else {
          console.log('errorHandler', error)
          socket.emit("errorHandler", {
            error: true,
            data: null,
            msg: responseCode[code].msg,
            code: responseCode[code].code,
          });
        }
      });
    } catch (error) {
      console.log('in errr')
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
