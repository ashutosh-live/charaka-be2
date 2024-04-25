import { Request, Response } from "express";
import { DataTypes, Op, Sequelize, where } from "sequelize";
import db from "../helpers/databaseConfig";
import responseCode from "../helpers/response";
import Redis from "../helpers/redis";
import * as fs from "fs";
import s3 from "../helpers/S3";

import * as moment from "moment";
import * as _ from "lodash";
import { log } from "util";
import { result } from "lodash";
import { ChatRoomList, ChatGroupUser } from "src/interface/chat";
import * as logger from "../lib/logger";
import { IS_ACTIVE } from "../helpers/constant";

class Chat {
  public chatRooms;
  private chatRoomUsers;
  private users;
  private usersProfiles;
  private redis;
  constructor() {
    (this.redis = new Redis()),
      (this.chatRooms = db.define(
        "chatRooms",
        {
          crId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
          },
          chatRoomName: {
            type: DataTypes.STRING,
          },
          chatRoomDescription: {
            type: DataTypes.STRING,
            allowNull: false,
          },
          chatRoomStatus: {
            type: DataTypes.INTEGER,
            defaultValue: 0,
          },
          chatRoomType: {
            type: DataTypes.INTEGER,
            defaultValue: 0,
          },
          chatRoomPic: {
            type: DataTypes.STRING,
          },
          latestMessage: {
            type: DataTypes.STRING,
          },
          lastUsedDate: {
            type: DataTypes.INTEGER,
            allowNull: false,
            //defaultValue: DataTypes.NOW
          },
          createdDate: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
            allowNull: false,
          },
          updatedDate: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
            allowNull: false,
          },
          createdBy: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
          updatedBy: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
        },
        {
          timestamps: false,
        }
      )),
      (this.chatRoomUsers = db.define(
        "chatRoomUsers",
        {
          cruId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
          },
          chatRoomId: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
          userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
          chatRoomUserStatus: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
          createdDate: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
          },
          updatedDate: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
          },
          unreadCount: {
            type: DataTypes.INTEGER,
            defaultValue: 0,
          },
        },
        {
          timestamps: false,
        }
      ));

    this.users = db.define(
      "users",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        email: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        first_name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        last_name: {
          type: DataTypes.STRING,
        },
        password: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
        updated_by: {
          type: DataTypes.INTEGER,
        },
        company_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
      },
      {
        timestamps: false,
      }
    );

    this.usersProfiles = db.define(
      "users_profiles",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        user_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        profile_image: {
          type: DataTypes.STRING,
        },
        avatar: {
          type: DataTypes.STRING,
        },
        country_code: {
          type: DataTypes.INTEGER,
        },
        phone: {
          type: DataTypes.INTEGER,
        },
        address: {
          type: DataTypes.STRING,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
        updated_by: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
      }
    );

    this.chatRoomUsers.hasOne(this.chatRooms, {
      as: "chat_rooms",
      foreignKey: "crId",
      sourceKey: "chatRoomId",
    });
    this.users.hasOne(this.chatRoomUsers, {
      as: "chatRoomUsers",
      foreignKey: "userId",
      sourceKey: "id",
    });

    //this.chatRooms.belongsTo(this.chatRoomUsers, { as: 'chat_room_user', foreignKey: 'chatRoomId', targetKey: 'crId' });
    this.users.hasOne(this.usersProfiles, {
      as: "usersProfiles",
      foreignKey: "user_id",
    });
  }

  public async getChatRoomList(userId, userList, callback: Function): Promise<any> {
    try {
      if(userId){

        let [chatRoomUsers, metaData] = await db.query(
          "Select userId, crId as chatRoomId, chatRoomType, latestMessage, createdBy, chatRoomUserStatus, chatRoomName, chatRoomPic, createdBy, IF(lastUsedDate IS NOT NULL, lastUsedDate, NULL ) AS lastUsedDate ,unreadCount, '' AS  firstName, '' AS profilePic  from chatRoomUsers join chatRooms on crId = chatRoomUsers.chatRoomId where " +
            "chatRoomId in (Select DISTINCT(chatRoomId) from chatRoomUsers where userId = " +
            userId +
            " and chatRoomUserStatus = 1) and chatRoomUserStatus = 1 " +
            " order by chatRooms.lastUsedDate desc"
        );

        let chatRoomList: ChatGroupUser[] = [];

        if (Object.keys(chatRoomUsers).length) {
          chatRoomUsers.forEach((data: ChatGroupUser) => {
            chatRoomList.push(data);
          });
        }
      
        if (userList && Object.keys(userList).length) {
          userList.forEach((data: ChatGroupUser) => {
            let chatRoomIndex = chatRoomList.findIndex(
              (item) => item.userId === data.userId && item.chatRoomType != 1
            );
            if (chatRoomIndex > -1) {
              chatRoomList[chatRoomIndex].firstName = data.firstName;
              chatRoomList[chatRoomIndex].profilePic = data.profilePic;
            } else {
              data.chatGroupUser = [];
              data.chatRoomName = '';
              data.chatRoomPic = '';
              data.createdBy = '';
              chatRoomList.push(data);
            }
          });
        }
    
        let chatRoomList1: ChatGroupUser[] = [];
        let loggedInUser: ChatGroupUser[] = [];

        chatRoomList.forEach((data: ChatGroupUser) => {
          let userIndex = userList && userList.findIndex((item) => item.userId === data.userId);
          if (data.userId === userId) {
            data.firstName =
              userList[userIndex].firstName && userList[userIndex].firstName
                ? userList[userIndex].firstName
                : "";
            data.profilePic =
              userList[userIndex].profilePic && userList[userIndex].profilePic
                ? userList[userIndex].profilePic
                : "";
            loggedInUser.push(data);
          } else if (data.chatRoomType != 1 && data.userId != userId) {
            chatRoomList1.push(data);
          } else {
            let chatRoomIndex =
              chatRoomList1 &&
              chatRoomList1.findIndex(
                (item) => item.chatRoomId === data.chatRoomId
              );

            if (chatRoomIndex > -1 && userIndex > -1 && chatRoomList1[chatRoomIndex].firstName != "" ) {
              chatRoomList1[chatRoomIndex].firstName =
                chatRoomList1[chatRoomIndex].firstName +
                "," +
                userList[userIndex].firstName;
              chatRoomList1[chatRoomIndex].userId =
                chatRoomList1[chatRoomIndex].userId +
                "," +
                userList[userIndex].userId;
              chatRoomList1[chatRoomIndex].chatGroupUser
                ? chatRoomList1[chatRoomIndex].chatGroupUser.push(
                    userList[userIndex]
                  )
                : (chatRoomList1[chatRoomIndex].chatGroupUser = []);
            } else if (
              chatRoomIndex > -1 && userIndex > -1 && chatRoomList1[chatRoomIndex].firstName == ""
            ) {
              chatRoomList1[chatRoomIndex].firstName = userList[userIndex].firstName;
              chatRoomList1[chatRoomIndex].userId = chatRoomList1[chatRoomIndex].userId +
                "," +
                userList[userIndex].userId;
              chatRoomList1[chatRoomIndex].chatGroupUser
                ? chatRoomList1[chatRoomIndex].chatGroupUser.push(
                    userList[userIndex]
                  )
                : (chatRoomList1[chatRoomIndex].chatGroupUser = []);
            } else {
              data.firstName = (userIndex > -1 && userList[userIndex].firstName) ? userList[userIndex].firstName : ''
              data.chatGroupUser = (userIndex > -1 ) ? [userList[userIndex]] : []
              chatRoomList1.push(data);
            }
          }
        });
        //to add the duplicate user in the user object
        loggedInUser.forEach((data) => {
          const index =
            chatRoomList1 &&
            chatRoomList1.findIndex(
              (item) => item.chatRoomId === data.chatRoomId
            );
          if (index > -1) {
            let userIndex =
              userList &&
              userList.findIndex((item) => item.userId === data.userId);
            chatRoomList1[index].unreadCount = data.unreadCount;
            chatRoomList1[index].chatGroupUser
              ? chatRoomList1[index].chatGroupUser.push(userList[userIndex])
              : (chatRoomList1[index].chatGroupUser = []);
          } else {
            data.chatGroupUser = [];
            chatRoomList1.push(data);
          }
        });
        //console.log(chatRoomList1);
        return callback(false, "CHAT0006", chatRoomList1);
                
    }
    } catch (error) {
      this.createLog(error, 'getChatRoomList', null);
      return callback(true, "GEN0004", null);
    }
  }

  public async getMessageByChatRoomId(chatRoomId, messageData, callback: Function): Promise<any> {
    try {
      await this.redis.getChatRoomFromCache(chatRoomId, function (err, data) {
        if (err) return callback(true, "CHAT0005", null);
        return callback(false, "CHAT0004", JSON.parse(JSON.stringify(data)));
      });
    } catch (error) {
      this.createLog(error, 'getMessageByChatRoomId', { "chatRoomId": chatRoomId, "messageData": messageData });
      return callback(true, "GEN0004", null);
    }
  }

  public async sendMessageToChatRoom(data, userId, allDbUsers, callback: Function): Promise<any> {
    try {
      let error = true;
      let fileDataArrayOutput: { [k: string]: any } = {};

      //let lastUsedDate = moment(new Date()).format("YYYY-MM-DD HH:mm:ss").getTime();

      let lastUsedDate = moment().toDate().getTime();
      data.createdAt = lastUsedDate;

      data.createdBy = data.createdBy ? data.createdBy : userId;
      if (data && data.message == undefined) data.message = "";

      await this.createOrValidateChatRoom(
        data.chatRoomId,
        userId,
        data.recieverId,
        data.chatRoomName,
        function (err, code, res) {
          if (!err) {
            data.chatRoomId = res;
          } else {
            callback(true, "CHAT0008", null);
          }
        }
      );

      if (data && data.chatRoomFiles && data.chatRoomFiles.length > 0) {
        let s3Data: any;

        await this.saveChatRoomFilesToS3(data, userId, function (err, code, data) {
            if (err) return callback(true, code, null);

            s3Data = data;
          }
        );

        let images = [];
        let files = [];
        data.chatRoomFiles.forEach((file, index) => {
          let fileData: { [k: string]: any } = {
            fileExtention: file.type.split("/").pop(),
            originalName: file.name,
            fileType: file.type.split("/")[0].toLowerCase(),
            fileName: s3Data.data[index],
            fileSize: file.size,
          };

          if (
            fileData.fileExtention == "jpeg" ||
            fileData.fileExtention == "png" ||
            fileData.fileExtention == "jpg" ||
            fileData.fileExtention == "gif"
          ) {
            images.push(fileData);
          } else {
            files.push(fileData);
          }
        });

        fileDataArrayOutput.images = images;
        fileDataArrayOutput.files = files;
      }

      let recieverIds: number[] = isNaN(data.recieverId)
        ? data.recieverId.split(",")
        : data.recieverId;

      await this.chatRoomUsers.update(
        { unreadCount: Sequelize.literal("unreadCount + 1") },
        {
          where: {
            //Updating unread count for reciever
            chatRoomId: data.chatRoomId,
            userId: recieverIds,
          },
        }
      );

      await this.chatRooms.update(
        {
          lastUsedDate: lastUsedDate,
          latestMessage: data.message
            ? data.message
            : fileDataArrayOutput.images[fileDataArrayOutput.images.length - 1]
            ? fileDataArrayOutput.images[fileDataArrayOutput.images.length - 1]
                .originalName
            : fileDataArrayOutput.files[fileDataArrayOutput.files.length - 1] &&
              fileDataArrayOutput.files[fileDataArrayOutput.files.length - 1]
                .originalName,
        },
        {
          where: {
            crId: data.chatRoomId,
          },
        }
      );

      await this.redis.saveDataInCache(
        userId,
        data,
        JSON.stringify(fileDataArrayOutput),
        function (err, result) {
          if (err) return callback(error, "CHAT0002", null);
          allDbUsers.find((user) => {
            if (user.userId == userId)
              result.profilePic = user.profilePic ? user.profilePic : null;
          });

          return callback(false, "CHAT0003", result);
        }
      );
    } catch (error) {
      this.createLog(error, 'sendMessageToChatRoom', data);      
      return callback(true, "GEN0004", null);
    }
  }

  public async searchUserToChat(data, callback: Function): Promise<any> {
    try {
      let error = true;

      let userList = await this.users.findAll({
        where: {
          [Op.or]: {
            first_name: Sequelize.where(
              Sequelize.fn("LOWER", Sequelize.col("first_name")),
              "LIKE",
              "%" + data.searchKey.toLowerCase() + "%"
            ),
            last_name: Sequelize.where(
              Sequelize.fn("LOWER", Sequelize.col("last_name")),
              "LIKE",
              "%" + data.searchKey.toLowerCase() + "%"
            ),
          },
        },
      });

      if (userList.length > 0) {
        error = false;
        userList = JSON.parse(JSON.stringify(userList));
        return callback(error, "CHAT0001", userList);
      }
    } catch (error) {
      this.createLog(error, 'searchUserToChat', data);      
      return callback(true, "GEN0004", null);
    }
  }

  public async saveChatRoomFilesToS3(files, userId, callback: Function): Promise<any> {
    try {
      let chatRoomId = files.chatRoomId;

      await s3.uploadImageToChat(
        files.chatRoomFiles,
        chatRoomId,
        function (err, data) {
          if (err) return callback(true, "GEN0010", data);
          return callback(false, "GEN0013", { data, chatRoomId });
        }
      );
    } catch (error) {
      this.createLog(error, 'updateUnreadCount', files);
      return callback(true, "GEN0004", null);
    }
  }

  public async updateUnreadCount(data, userId, callback: Function): Promise<any> {
    try {

      await this.chatRoomUsers.update(
        { unreadCount: 0 },
        {
          where: {
            chatRoomId: data.chatRoomId,
            userId: userId,
          },
        }
      );
      return callback(false, "CHAT0010", "Success");
    } catch (error) {
      this.createLog(error, 'updateUnreadCount', data);
      return callback(true, "CHAT0009", null);
    }
  }


  public async createOrValidateChatRoom(chatRoomId, userId, recieverId, chatRoomName,callback: Function): Promise<any> {
    try {
      let lastUsedDate = moment().toDate().getTime();

      if (chatRoomId) {
        let chatRoom = await this.chatRooms.findOne({
          where: {
            crId: chatRoomId,
          },
        });

        if (!chatRoom) return callback(true, "CHAT0008", null);
      } else {
        chatRoomName = chatRoomName ? chatRoomName : ''
        let chatRoomDescription = "Room_Users_" + userId + recieverId

        let newChatRoom = await this.chatRooms.create({
          chatRoomName: chatRoomName,
          chatRoomDescription: chatRoomDescription,
          createdBy: userId,
          updatedBy: userId,
          lastUsedDate: lastUsedDate,
        });

        newChatRoom = JSON.parse(JSON.stringify(newChatRoom));

        let userChatRoom = [];

        let loggedInUser: { [k: string]: any } = {
          chatRoomId: newChatRoom.crId,
          userId: userId,
          chatRoomUserStatus: 1,
        };

        let recieverUser: { [k: string]: any } = {
          chatRoomId: newChatRoom.crId,
          userId: recieverId,
          chatRoomUserStatus: 1,
        };

        userChatRoom.push(loggedInUser, recieverUser);

        await this.chatRoomUsers.bulkCreate(userChatRoom);

        let chatRoomId = newChatRoom.crId;

        return callback(false, "", chatRoomId);
      }

      return callback(false, "", chatRoomId);
    } catch (error) {
      this.createLog(error, 'createOrValidateChatRoom', {"chatRoomId": chatRoomId, "userId": userId, "recieverId": recieverId, "chatRoomName": chatRoomName });
      return callback(true, "CHAT0009", null);
    }
  }

  public async allDbUsers(callback: Function): Promise<any> {
    try {
      let error = true;

      let userList = await this.users.findAll({
        attributes: [
          ["id", "userId"],
          [
            Sequelize.fn(
              "CONCAT",
              Sequelize.fn("COALESCE", Sequelize.col("first_name"), ""),
              " ",
              Sequelize.fn("COALESCE", Sequelize.col("last_name"), "")
            ),
            "firstName",
          ],
          [Sequelize.col("usersProfiles.profile_image"), "profilePic"],
          [Sequelize.literal("''"), "chatRoomId"],
          [Sequelize.literal("''"), "latestMessage"],
          [Sequelize.literal("''"), "lastUsedDate"],
          [Sequelize.literal("0"), "unreadCount"],
          [Sequelize.literal("''"), "createdBy"],
          [Sequelize.literal("''"), "chatRoomUserStatus"],
          [Sequelize.literal("''"), "chatRoomPic"],
        ],
        include: [
          {
            model: this.usersProfiles,
            as: "usersProfiles",
            attributes: [],
            required: false,
          },
        ],
        where: {
          [Op.and]: {
            status: { [Op.eq]: 1 },
          },
        },
        order: [["first_name", "ASC"]],
      });

      userList = JSON.parse(JSON.stringify(userList));

      if (userList.length > 0) {
        let error = false;
        return callback(error, "CHAT0011", userList);
      }
      return callback(error, "CHAT0012", null);
    } catch (error) {
      this.createLog(error, 'allDbUsers', null);
      return callback(true, "GEN0004", null);
    }
  }

  public async addPeopleInRoom(usersToAdd, chatRoomId, callback: Function): Promise<any> {
    try {
      let error = true;
      let newUser: { [k: string]: any } = {};

      if (usersToAdd && Array.isArray(usersToAdd) && usersToAdd.length) {
        usersToAdd.forEach((user) => {
          newUser = {
            chatRoomId: chatRoomId,
            userId: user.userId,
            chatRoomUserStatus: 1,
          };

          callback(false, "CHAT0014", newUser);
        });
      } else {
        return callback(true, "VAL0004", null);
      }
    } catch (error) {
      this.createLog(error, 'addPeopleInRoom', { usersToAdd: usersToAdd, chatRoomId: chatRoomId });
      return callback(true, "GEN0004", null);
    }
  }

  public async createNewGroup(userId, data, allDbUsers, onlineUsersSocketArray, callback: Function): Promise<any> {

    try {
      let error = true;
      let userChatRoom = [];
      let chatRoomUsers: any;

      let lastUsedDate = moment().toDate().getTime();

      let chatRoomDescription = "Room_Users_";

      data.forEach((user: any) => {
        chatRoomDescription += user.userId;
      });

      let createNewChatRoom = await this.chatRooms.create({
        chatRoomName: data.chatRoomGroupName ? data.chatRoomGroupName : '',
        chatRoomDescription: chatRoomDescription,
        createdBy: userId,
        updatedBy: userId,
        lastUsedDate: lastUsedDate,
        chatRoomType: 1,
      });

      if (!createNewChatRoom) return callback(true, "CHAT0016", null);

      createNewChatRoom = JSON.parse(JSON.stringify(createNewChatRoom));

      let loggedInUser: { [k: string]: any } = {
        chatRoomId: createNewChatRoom.crId,
        userId: userId,
        chatRoomUserStatus: 1,
      };

      userChatRoom.push(loggedInUser);

      this.addPeopleInRoom(
        data,
        createNewChatRoom.crId,
        function (error, code, data) {
          if (!error) userChatRoom.push(data);
        }
      );

      if (userChatRoom.length > 0) {
        chatRoomUsers = await this.chatRoomUsers.bulkCreate(userChatRoom);
      }

      if (chatRoomUsers.length > 0) {
        const groupChat = {
          chatRoomType: 1,
          chatRoomId: "",
          chatRoomName: "",
          firstName: "",
          lastUsedDate: lastUsedDate,
          latestMessage: "",
          profilePic: "",
          unreadCount: 0,
          userId: "",
          chatGroupUser: [],
          createdBy: userId
        };
        groupChat.chatRoomId = createNewChatRoom.crId;
        data.length > 0 &&
          data.forEach((obj) => {
            data.chatGroupUser = [];
            groupChat.firstName = groupChat.firstName == "" ? obj.firstName : groupChat.firstName + "," + obj.firstName;
            groupChat.userId = groupChat.userId == "" ? obj.userId : groupChat.userId + "," + obj.userId;
            groupChat.chatGroupUser.push(obj);
            onlineUsersSocketArray[obj.userId] &&
                  onlineUsersSocketArray[obj.userId].socket.join(createNewChatRoom.crId);
          });

          let allDbUserIndex =  allDbUsers.findIndex(
            (item) => item.userId === userId
          );
          allDbUserIndex > -1 && groupChat.chatGroupUser.push(allDbUsers[allDbUserIndex]);

        return callback(false, "CHAT0013", groupChat);
      }

      return callback(error, "CHAT0015", null);
    } catch (error) {
      this.createLog(error, 'createNewGroup', data);
      return callback(true, "GEN0004", null);
    }
  }

  public async addUsersInGroupChat(usersToAdd, chatRoomId, userId, allDbUsers, onlineUsersSocketArray, data, callback: Function): Promise<any> {
    try {

      let error = true;
      let chatRoomValidated = false;
      let chatRoomUsers = [];
      let chatRoomName = ''
      if (!chatRoomId) return callback(error, "CHAT0008", null);

      await this.createOrValidateChatRoom(chatRoomId, userId, null, null, function (error, data) {
          if (error) return callback(error, "CHAT0008", null);
          chatRoomValidated = true;
        }
      );

      if (chatRoomValidated) {
        this.addPeopleInRoom(
          usersToAdd,
          chatRoomId,
          function (error, code, data) {
            if (error) return callback(error, code, null);
            chatRoomUsers.push(data);
          }
        );
      }

      let addedUsers = await this.chatRoomUsers.bulkCreate(chatRoomUsers);

      if (!addedUsers) return callback(error, "CHAT0015", null);
      let responseData = [];

      usersToAdd.forEach((user) => {
        let userIndex = allDbUsers.findIndex(
          (data) => data.userId == user.userId
        );
        if (userIndex > -1) responseData.push(allDbUsers[userIndex]);
        chatRoomName += user.userId 
        onlineUsersSocketArray[user.userId] &&
                  onlineUsersSocketArray[user.userId].socket.join(chatRoomId);

      });

      await this.chatRooms.update({
        chatRoomDescription: Sequelize.fn('CONCAT', Sequelize.col("chatRoomDescription"),chatRoomName),
      },
        {
          where: {
            crId: chatRoomId
          }
        }
      )

      //update chatRoom for the description
      //

      if (responseData.length > 0) return callback(false, "CHAT0014", responseData);
      return callback(error, "CHAT0015", null);

    } catch (error) {
      this.createLog(error, 'addUsersInGroupChat', data);
      return callback(true, "GEN0004", null);
    }
  }

  public async removeUserFromChatGroup(data, callback: Function): Promise<any> {
    try {
      if (!data.chatRoomId && !data.userId) return callback(true, "CHAT0017", null);
      let validateChatRoom = false;

      await this.createOrValidateChatRoom(data.chatRoomId, null, null, null, function (error, data) {
        if (error) return callback(true, "CHAT0008", null);
        validateChatRoom = true;
        }
      );

      if (validateChatRoom) {
        let removeUser = await this.chatRoomUsers.destroy(
          {
            where: {
              chatRoomId: data.chatRoomId,
              userId: data.userId,
            },
          }
        );

        if (!removeUser) return callback(true, "CHAT0018", null);
        return callback(false, "CHAT0019", data);
      }

      return callback(true, "CHAT0008", null);
    } catch (error) {
			this.createLog(error, 'removeUserFromChatGroup', data);
           
      return callback(true, "GEN0004", null);
    }
  }

  public async changeChatGroupName(chatRoomId,chatRoomName, data, callback: Function): Promise<any> {
    try {
      if (!chatRoomId) return callback(true, "CHAT0008", null);

      let updateGroupName = await this.chatRooms.update(
        {
          chatRoomName: chatRoomName,
        },
        {
          where: {
            crId: chatRoomId,
          },
        }
      );

      if (!updateGroupName) return callback(true, "CHAT0020", null);

      return callback(false, "CHAT0021", chatRoomName);
    } catch (error) {
      this.createLog(error, 'changeChatGroupName', data);       
      return callback(true, "GEN0004", null);
    }
  }

  public async getGroupCreatedBy(data, callback: Function): Promise<any> {
    try {
      if (!data.chatRoomId) return callback(true, "CHAT0008", null);

      let createdBy = await this.chatRooms.findAll({
        attributes: ["createdBy"],
        where: {
          crId: data.chatRoomId,
        },
      });

      if (createdBy.length == 0) return callback(true, "CHAT0008", null);
      createdBy = JSON.stringify(createdBy);

      return callback(false, "CHAT0022", createdBy);

    } catch (error) {
      this.createLog(error, 'getGroupCreatedBy', data);       
      return callback(true, "GEN0004", null);
    }
  }

  public async createLog(error, functionName, data): Promise<any> {
		logger.loggerError({
			message: responseCode["GEN0004"].msg,
			error: error,
      generatedOn: new Date().toISOString().replace('T', ' ').substring(0, 19),
			function: functionName,
			file: "chatModel",
			payload: data,
		}, () => { });
	}


  public async changeGroupImage(data, userId, callback: Function): Promise<any> {
    try {

      if (!data.chatRoomIcon || !data.chatRoomIcon.file || !data.chatRoomIcon.chatRoomId || !data.chatRoomIcon.name) return callback(true, 'CHAT025', null);
      let imagePath;

      await this.createOrValidateChatRoom(data.chatRoomIcon.chatRoomId, null, null, null, function (error, validate) {
        if (!validate) return callback(true, 'CHAT0008', null);
      });

      let ifUserAuthorize = await this.chatRoomUsers.findAll({
        where: {
          chatRoomId: data.chatRoomIcon.chatRoomId,
          userId: userId
        }
      });

      if (!ifUserAuthorize) return callback(true, 'GEN0005', null);
      
      await s3.uploadGroupImageToS3(data.chatRoomIcon.file, data.chatRoomIcon.chatRoomId, data.chatRoomIcon.name, async function (error, code, resposne) {
        if (error) return callback(true, code, null);
        imagePath = resposne
      });

      let updateChatRoomImage = await this.chatRooms.update({
        chatRoomPic: imagePath
      },
        {
          where:{
            crId: data.chatRoomIcon.chatRoomId,
            chatRoomType : 1
          }
        }
      );

      if (!updateChatRoomImage) return callback(true, 'CHAT0023', null);
      data.changeGroupImage = imagePath
      return callback(false, 'CHAT024', data);


    } catch (error) {
      this.createLog(error, 'changeGroupImage', data);       
      return callback(true, "GEN0004", null);
    }
  };

  public async createGroupForProduct(userList: Array<any>, productId: number, productName: string, userId: number, callback: Function): Promise<any> {
    try {

      let error = false;

      if (userList.length) {

        let chatRoomDescription = "Room_Users_";

        userList = _.uniq(userList);

        userList.forEach((user: any) => {
          chatRoomDescription += user;
        });

        let chatRoomData: { [k: string]: any } = {
          chatRoomName: productName,
          chatRoomDescription: `Product_id_${productId}`,
          createdBy: userId,
          updatedBy: userId,
          chatRoomType: 1,
          lastUsedDate: Date.now()
        };  

        let chatRoom = await this.chatRooms.create(chatRoomData).catch(error => console.log(error));

        chatRoom = JSON.parse(JSON.stringify(chatRoom));

        let userToAddInChatRoom = [];

        userList.forEach((user) => {
          let obj = {
            chatRoomId: chatRoom.crId,
            userId: user,
            chatRoomUserStatus: IS_ACTIVE
          };

          userToAddInChatRoom.push(obj);
        });

        if (userToAddInChatRoom.length) {
          let chatRoomUser = await this.chatRoomUsers.bulkCreate(userToAddInChatRoom).catch(error => console.log(error));
          chatRoomUser = JSON.parse(JSON.stringify(chatRoomUser));
          if (!chatRoomUser.length) {
            error = true;
          }
        }
      };

      return callback(error);

    } catch (error) {
      this.createLog(error, 'createGroupForProduct', userList);       
      return callback(true, "GEN0004", null);
    }
  };

  //Function used for add users in already created group for product;

  public async editUserForProductGroup(userList: Array<any>, chatRoomId: number, userId: number, callback: Function): Promise<any> {
    try {

      let error = false;
      let userToAddInChatRoom = [];
      userList = _.uniq(userList);

      let chatRoomUserValidation = await this.chatRoomUsers.findAll({
        attributes: [["userId","userId"]],
        where: {
          chatRoomId: chatRoomId,
          userId: {
            [Op.in] : userList
          }
        }
      }).catch(err => console.log(err));

      chatRoomUserValidation = JSON.parse(JSON.stringify(chatRoomUserValidation));
      let userFinalList
      if (chatRoomUserValidation.length) {
        let duplicateUser = chatRoomUserValidation.map((user: any) => {
          return user.userId
        });

        userFinalList = userList.filter((user) => !duplicateUser.includes(user));
      }

      if (!userFinalList) {
        userFinalList = userList
      }

      userFinalList.forEach((user) => {
        let obj = {
          chatRoomId: chatRoomId,
          userId: user,
          chatRoomUserStatus: IS_ACTIVE
        };

        userToAddInChatRoom.push(obj);
      });

      if (userToAddInChatRoom.length) {
        let chatRoomUser = await this.chatRoomUsers.bulkCreate(userToAddInChatRoom).catch(error => console.log(error));
        chatRoomUser = JSON.parse(JSON.stringify(chatRoomUser));
        if (!chatRoomUser.length) {
          error = true;
        }
      };

    return callback(error);

    } catch (error) {
      this.createLog(error, 'editUserForProductGroup', userList);       
      return callback(true, "GEN0004", null);
    }
  };
}

export default new Chat();
