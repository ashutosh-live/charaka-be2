import { validationResult } from "express-validator";
import apiResponse from "../helpers/apiResponse";
import { authenticateJWT, authenticateJWTSocket } from "../middlewares/jwt";
import responseCode from "../helpers/response";
import chatModel from "../models/chatModel";
import * as logger from "../lib/logger";

class ChatController {
  constructor() {}

  public getChatRoomList(socket, userId, allDbUsers) {
    try {
      // Extract the validation errors from a request.
      chatModel.getChatRoomList(userId, allDbUsers, function (error: boolean, code: any, data: any) {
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
      this.createLog(error, "getChatRoomList", null);
    }
  }
 
  public updateUnreadCount(socket, data, userId) {

    try {
      chatModel.updateUnreadCount(data, userId, function (err, code, data) {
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
    } catch (error) {
      socket.emit("errorHandler", {
        error: true,
        data: null,
        msg: responseCode["GEN0004"].msg,
        code: responseCode["GEN0004"].code,
      });
      this.createLog(error, "updateUnreadCount", data);
    }

  }

  public getMessageByChatRoomId(socket, messageData, userId) {
    try {
      // Extract the validation errors from a request.
      chatModel.getMessageByChatRoomId(messageData.chatRoomId, messageData, function (error: boolean, code: any, data: any) {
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
      this.createLog(error, "getMessageByChatRoomId", messageData);
    }
  }

  public sendMessageToChatRoom(io, socket, messageData, userId, onlineUsersSocketArray, allDbUsers) {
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
      this.createLog(error, "sendMessageToChatRoom", messageData);
    }
  }

  public async searchUserToChat(socket, data) {
    try {
      // Extract the validation errors from a request.
      chatModel.searchUserToChat(data, function (error: boolean, code: any, data: any) {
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
      this.createLog(error, "searchUserToChat", data);
    }
  }

  public leaveChatRoom(socket, data, userId, onlineUsersSocketArray): any {
    let userSocketId =
      onlineUsersSocketArray[userId] && onlineUsersSocketArray[userId].socket;
    socket.in(userSocketId).socketsLeave(data.chatRoomId);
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
      this.createLog(error, "onlineUsersList", onlineUsers);

    }
  }

  public async allDbUsers(callback: Function): Promise<any> {
    try {
      chatModel.allDbUsers(function (err, code, data) {
        if (!err) return callback(false, code, data);
          return callback(true, code, null);
      });
    } catch (error) {
      this.createLog(error, "allDbUsers", null);
      callback(true, "GEN0004", null);
    }
  }

  public createNewGroup(io, socket, userId, groupdata, allDbUsers, onlineUsersSocketArray) {
    try {
      // Extract the validation errors from a request.

      chatModel.createNewGroup(userId, groupdata, allDbUsers, onlineUsersSocketArray, function (error, code, data) {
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
      this.createLog(error, "createNewGroup", groupdata);
    }
  }

  public addUserInChatGroup(io, socket, userId, data, allDbUsers, onlineUsersSocketArray) {
    try {
      // Extract the validation errors from a request.
      chatModel.addUsersInGroupChat(data.data, data.chatRoomId, userId, allDbUsers, onlineUsersSocketArray, data, function (error, code, response) {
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
      this.createLog(error, "addUserInChatGroup", data);
    }
  }

  public removeUserFromChatGroup(io, socket, userData, onlineUsersSocketArray) {
    try {
      // Extract the validation errors from a request.
      chatModel.removeUserFromChatGroup(userData, function (error, code, data) {
        if (!error) {
          let userSocketId = onlineUsersSocketArray[data.userId] && onlineUsersSocketArray[data.userId].socket;
        
          io.sockets.to(data.chatRoomId).emit("removeUserFromChatGroup", {
            error: false,
            data: data,
            msg: responseCode[code].msg,
            code: responseCode[code].code,
          });
          //socket.in(userSocketId).socketsLeave(data.chatRoomId);
          console.log(data.chatRoomId,'data.chatRoomId');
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
      this.createLog(error, "removeUserFromChatGroup", userData);
    }
  }

  public changeChatGroupName(io, socket, data) {
    try {
      // Extract the validation errors from a request.
      chatModel.changeChatGroupName(data.chatRoomId, data.chatRoomName, data, function (error, code, chatGroupName) {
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
      this.createLog(error, "changeChatGroupName", data);
    }
  }

  public getGroupCreatedBy(socket, roomInfo) {
    try {
      // Extract the validation errors from a request.
      chatModel.getGroupCreatedBy(roomInfo, function (error, code, data) {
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
      this.createLog(error, "getGroupCreatedBy", roomInfo);
    }
  }

  public async createLog(error, functionName, data) {
		logger.loggerError({
			message: responseCode["GEN0004"].msg,
			error: error.stack ? error.stack : error.message,
      generatedOn: new Date().toISOString().replace('T', ' ').substring(0, 19),
			function: functionName,
			file: "chatController",
			payload: data,
		}, () => { });
	}


  public changeGroupImage(io, socket, data, userId) {
    try {
      chatModel.changeGroupImage(data, userId, function (error, code, result) {
        if (!error) {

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
