import { validationResult } from "express-validator";
import apiResponse from "../helpers/apiResponse";
import { authenticateJWT, authenticateJWTSocket } from "../middlewares/jwt";
import responseCode from "../helpers/response";
import chatModel from "../models/chatModel";
import * as randomstring from "randomstring";
import s3 from "../helpers/S3";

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

  public async usersList(socket, onlineUsers) {
    try {
      // Extract the validation errors from a request.
      chatModel.usersList(onlineUsers, function (error: boolean, data: any) {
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

  public getChatRoomList(socket, userId, onlineUsers) {
    try {
      // Extract the validation errors from a request.
      chatModel.getChatRoomList(
        userId,
        function (error: boolean, code: any, data: any) {
          if (!error) {
            socket.emit("getChatRoomList", {
              error: false,
              data: data,
              msg: responseCode[code].msg,
              code: responseCode[code].code,
              onlineUsers: onlineUsers,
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

  public getMessageByChatRoomId(socket, messageData, userId) {
    try {
      // Extract the validation errors from a request.
      chatModel.getMessageByChatRoomId(messageData.chatRoomId,
        function (error: boolean, code: any, data: any) {
          if (!error) {

            chatModel.updateUnreadCount(messageData.chatRoomId, userId, function (err, code, data) {
              if (err) {
                console.log('update errorrrr')
                socket.emit("errorHandler", {
                  error: true,
                  data: null,
                  msg: responseCode[code].msg,
                  code: responseCode[code].code,
                });
              }
            })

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

  public sendMessageToChatRoom(
    socket,
    messageData,
    userId,
    onlineUsersSocketArray
  ) {
    try {
      // Extract the validation errors from a request.
      chatModel.sendMessageToChatRoom(
        socket,
        messageData,
        userId,
        function (error: boolean, data: any, msg: any) {
          if (!error) {
            messageData.recieverId != "" &&
              onlineUsersSocketArray[messageData.recieverId] &&
              onlineUsersSocketArray[messageData.recieverId].socket.join(
                data.chatRoomId
              );
            socket.broadcast.to(data.chatRoomId).emit(data.message);
            socket.emit("sendMessageToChatRoomSuccess", {
              error: false,
              data: data,
              msg: responseCode["GEN0001"].msg,
              code: responseCode["GEN0001"].code,
            });
          } else {
            socket.emit("errorHandler", {
              error: true,
              data: null,
              msg: msg ? responseCode[msg].msg : responseCode["GEN0004"].msg,
              code: msg ? responseCode[msg].code : responseCode["GEN0004"].code,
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

  // public sendFilesInChatRoom(socket, file, userId, roomId): any {

  //   try {

  //       console.log('1111111111')
  //       let subFolderName = randomstring.generate({
  //         length: 6,
  //         charset: 'alphabetic'
  //       });

  //       s3.fileUploadOnLocal('uploadChatRoomDoc', subFolderName, file, 'response'  , ['images'], function (err) {
  //         if (err) {
  //           console.log(err, '222222222')

  //           return socket.emit("errorHandler", {
  //             error: true,
  //             data: null,
  //             msg: responseCode["GEN0004"].msg,
  //             code: responseCode["GEN0004"].code,
  //           });
  //         } else {
  //           s3.resizeImage('uploadChatRoomDoc', subFolderName, 4, 3, function (err) {
  //             console.log('3333333333333')
  //             if (err) {
  //               return ;
  //             } else {
  //               s3.uploadFilesS3('chat/images', 'uploadChatRoomDoc/resize', subFolderName, roomId, function (err, docName) {
  //                 if (err) {
  //                   return
  //                 } else {
  //                   console.log('4444444444444')
  //                   let files = [];
  //                   let responseData = [];
  //                   docName.forEach(function (name, index) {
  //                     files.push({
  //                       "crId": roomId,
  //                       //"file_name": request.files[index] && request.files[index].originalname ? request.files[index].originalname : '',
  //                       "file_path": name,
  //                       "status": 1,
  //                     //  "default": (request.files[index].originalname.toLowerCase().indexOf(process.env.BULK_DEFAULT_IMAGE_NAME) != -1) ? 1 : 0,
  //                       "created_by": userId || 0,
  //                     });
  //                   });
  //                   console.log(files,'filessssssss')
  //                   chatModel.saveImageToRedis(files, userId roomId, function (error: boolean, data) {

  //                     if (!error) {
  //                       data.forEach(element => {

  //                       });
  //                       return //apiResponse.successResponseWithData(response, "PLANT0016", responseData);
  //                   }

  //                     return //apiResponse.unauthorizedResponse(response, "PLANT0002");
  //                   })
  //                 }
  //               });
  //             }
  //           });
  //         }

  //       })

  //   } catch (err) {
  //     return
  //   }

  // }
}

export default ChatController;
