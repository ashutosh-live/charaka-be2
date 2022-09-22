import { Request, Response } from "express";
import { DataTypes, Op, Sequelize, where } from "sequelize";
import db from "../helpers/databaseConfig";
import responseCode from "../helpers/response";
import Redis from "../helpers/redis";
import * as fs from 'fs';
import s3 from "../helpers/S3";

import * as moment from "moment";
import * as _ from "lodash";
import { log } from "util";

class Chat {
  private chatRooms;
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
            allowNull: false,
          },
          chatRoomDescription: {
            type: DataTypes.STRING,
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
            type: DataTypes.DATE,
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
        isUserOnline: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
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

  public async updateUserChatStatus(
    userId,
    status,
    callback: Function
  ): Promise<any> {
    try {
      let error = true;

      if (userId) {
        await this.users.update(
          {
            isUserOnline: status,
          },
          {
            where: {
              id: userId,
            },
          }
        );
        error = false;
        return callback(error, "CHAT0007", "User status updated");
      }
    } catch (error) {
      console.log(error);
      return callback(true, "GEN0004", null);
    }
  }

  public async usersList(onlineUsers, callback: Function): Promise<any> {
    try {
      let error = true;
      let userList = await this.users.findAll({
        order: [["isUserOnline", "DESC"]],
      });

      userList = JSON.parse(JSON.stringify(userList));

      let onlineUserList = [];

      if (userList.length > 0) {
        error = false;

        for (var [key, value] of Object.entries(onlineUsers)) {
          if (Object.keys(userList).length) {
            userList.forEach((user) => {
              if (user.id == value) {
                onlineUserList.push(value);
              }
            });
          }
        }
        onlineUserList = _.uniq(onlineUserList);

        if (onlineUserList.length > 0) {
          await this.users.update(
            { isUserOnline: 1 },
            {
              where: {
                id: { [Op.in]: onlineUserList },
              },
            }
          );
        }
      }

      return callback(error, userList);
    } catch (error) {
      return callback(true, null);
    }
  }

  public async getChatRoomList(userId, callback: Function): Promise<any> {
    try {
      let [chatRoomUsers, metaData] = await db.query(
        "Select userId, crId as chatRoomId, latestMessage, IF(lastUsedDate IS NOT NULL, DATE_FORMAT(lastUsedDate,'%c/%e/%Y %h:%i %p'), NULL ) AS lastUsedDate ,unreadCount, '' AS  firstName, '' AS lastName,  '' AS profilePic, 0 AS isUserOnline from chatRoomUsers join chatRooms on crId = chatRoomUsers.chatRoomId where userId != " +
          userId +
          " and chatRoomId in (Select chatRoomId from chatRoomUsers where userId = " +
          userId +
          ")" +
          " order by chatRooms.lastUsedDate desc"
      );
      chatRoomUsers = JSON.parse(JSON.stringify(chatRoomUsers));

      let userList = await this.users.findAll({
        attributes: [
          ["id", "userId"],
          ["first_name", "firstName"],
          ["last_name", "lastName"],
          ["isUserOnline", "isUserOnline"],
          [Sequelize.col("usersProfiles.profile_image"), "profilePic"],
          [Sequelize.literal("''"), "chatRoomId"],
          [Sequelize.literal("''"), "latestMessage"],
          [Sequelize.literal("''"), "lastUsedDate"],
          [Sequelize.literal("''"), "unreadCount"],
        ],
        include: [
          {
            model: this.usersProfiles,
            as: "usersProfiles",
            attributes: [[Sequelize.col("profile_image"), "profilePic"]],
            required: false,
          },
        ],
        where: {
          [Op.and]: {
            status: { [Op.eq]: 1 },
            id: { [Op.ne]: userId },
          },
        },
        order: [["isUserOnline", "DESC"]],
      });

      userList = JSON.parse(JSON.stringify(userList));

      let chatRoomList = [];

      if (Object.keys(chatRoomUsers).length) {
        chatRoomUsers.forEach((data) => {
          //data["lastUsedDate"] = moment(data["lastUsedDate"]).format("DD/MM/YYYY HH:mm:ss");
          chatRoomList.push(data);
        });
      }

      if (Object.keys(userList).length) {
        userList.forEach((data) => {
          let userIndex = chatRoomList.findIndex(
            (item) => item.userId === data.userId
          );
          if (userIndex > -1) {
            chatRoomList[userIndex].firstName = data.firstName;
            chatRoomList[userIndex].lastName = data.lastName;
            chatRoomList[userIndex].profilePic = data.profilePics;
            chatRoomList[userIndex].isUserOnline = data.isUserOnline;
          } else {
            chatRoomList.push(data);
          }
        });
      }

      return callback(false, "CHAT0006", chatRoomList);
    } catch (error) {
      console.log(error);
      return callback(true, "GEN0004", null);
    }
  }

  public async getMessageByChatRoomId(chatRoomId, callback: Function): Promise<any> {
    try {

      await this.redis.getChatRoomFromCache(chatRoomId, function (err, data) {
        if (err) return callback(true, 'CHAT0005', null);
        return callback(false, 'CHAT0004', JSON.parse(JSON.stringify(data)));
      });

    } catch (error) {
      return callback(true, "GEN0004", null);
    }
  }

  public async sendMessageToChatRoom(
    socket,
    data,
    userId,
    callback: Function
  ): Promise<any> {
    try {
      let error = true;

      let lastUsedDate = moment(new Date()).format("YYYY-MM-DD HH:mm:ss");
      data.createdBy = data.createdBy ? data.createdBy : userId;

      if (data && data.chatRoomId) {
        let chatRoom = await this.chatRooms.findOne({
          where: {
            crId: data.chatRoomId,
          },
        });
        if (!chatRoom) callback(true, "CHAT0008", null);
      } else {
        let chatRoomName = "Room_Name" + userId + data.recieverId;

        let newChatRoom = await this.chatRooms.create({
          chatRoomName: chatRoomName,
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
          userId: data.recieverId,
          chatRoomUserStatus: 1,
        };

        userChatRoom.push(loggedInUser, recieverUser);

        await this.chatRoomUsers.bulkCreate(userChatRoom);

        data.chatRoomId = newChatRoom.crId;
      }


      await this.chatRoomUsers.update(
        {
          unreadCount: Sequelize.literal("unreadCount + 1"),
        },
        {
          where: {
            [Op.and]: {
              //Updating unread count for reciever
              chatRoomId: data.chatRoomId,
              userId: data.recieverId
            },
          }
        }
      );

      await this.chatRooms.update(
        {
          lastUsedDate: lastUsedDate,
          latestMessage: data.message,
        },
        {
          where: {
            crId: data.chatRoomId,
          },
        }
      );

      await this.redis.saveDataInCache(
        userId,
        data.message,
        data.chatRoomId,
        function (err, result) {
          if (err) return callback(error, "CHAT0002", null);
          //socket.to(data.chatRoomId).emit('', data.message);
          return callback(false, "CHAT0004", result);
        }
      );

      // await this.redis.getChatRoomFromCache(data.chatRoomId, (err, data) => {
      //   if (err) return callback(true, "CHAT0002", null);

      //   return callback(false, 'CHAT0004', data);
      // });
    } catch (error) {
      return callback(true, "GEN0004", null);
    }
  }

  public async searchUserToChat(searchKey, callback: Function): Promise<any> {
    try {
      let error = true;

      let userList = await this.users.findAll({
        where: {
          [Op.or]: {
            first_name: Sequelize.where(
              Sequelize.fn("LOWER", Sequelize.col("first_name")),
              "LIKE",
              "%" + searchKey.toLowerCase() + "%"
            ),
            last_name: Sequelize.where(
              Sequelize.fn("LOWER", Sequelize.col("last_name")),
              "LIKE",
              "%" + searchKey.toLowerCase() + "%"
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
      return callback(true, "GEN0004", null);
    }
  }

  // public async saveImageToRedis(files, callback: Function): Promise<any> {
  //   try {
  //     let error = true;

  //     let uploadFile = () => {
  //       fs.readFile(files, (err, data) => {
  //          if (err) throw err;
  //          const params = {
  //              Bucket: 'uploadChatRoomDoc', // pass your bucket name
  //              Key: 'contacts.csv', // file will be saved as testBucket/contacts.csv
  //              Body: JSON.stringify(data, null, 2)
  //          };
  //          s3.uploadImageToChat(params, function(s3Err, data) {
  //              if (s3Err) throw s3Err
  //              console.log(`File uploaded successfully at ${data.Location}`)
  //          });
  //       });
  //     };
      
  //     uploadFile();
  //   } catch (error) {
  //     return callback(true, "GEN0004", null);
  //   }
  // }

   public async updateUnreadCount(chatRoomId, userId, callback: Function): Promise<any> {
    try {
      
      await this.chatRoomUsers.update({ unreadCount: 0 },
        {
          where: {
            [Op.and]: {
              chatRoomId: chatRoomId,
              userId: userId
            }
          }
        }
      )
      return callback(false,'CHAT0010', 'Success');


    } catch (error) {
      return callback(true, "CHAT0009", null);
    }
  }

  
}

export default new Chat();
