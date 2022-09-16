import { Request, Response } from 'express';
import { DataTypes, Op, Sequelize, where } from 'sequelize';
import db from '../helpers/databaseConfig';

import * as moment from 'moment';
import * as _ from 'lodash';
import { log } from 'util';

class Chat {

	private chatRooms;
	private chatRoomUsers;
	private users;
	private usersProfiles;

	constructor() {

		this.chatRooms = db.define("chatRooms", {
			crId: {
				type: DataTypes.INTEGER,
				allowNull: false,
				autoIncrement: true,
				primaryKey: true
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
				defaultValue: 0
			},
			chatRoomType: {
				type: DataTypes.INTEGER,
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
			}
		}),

			this.chatRoomUsers = db.define("chatRoomUsers", {
				cruId: {
					type: DataTypes.INTEGER,
					allowNull: false,
					autoIncrement: true,
					primaryKey: true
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
					defaultValue: null
				}
			})

			this.users = db.define("users", {
				id: {
					type: DataTypes.INTEGER,
					allowNull: false,
					autoIncrement: true,
					primaryKey: true
				},
				email: {
					type: DataTypes.STRING,
					allowNull: false
				},
				first_name: {
					type: DataTypes.STRING,
					allowNull: false
				},
				last_name: {
					type: DataTypes.STRING
				},
				password: {
					type: DataTypes.STRING,
					allowNull: false
				},
				status: {
					type: DataTypes.INTEGER,
					allowNull: false,
					defaultValue: 0
				},
				created_at: {
					type: DataTypes.DATE,
					allowNull: false,
					defaultValue: DataTypes.NOW
				},
				created_by: {
					type: DataTypes.INTEGER,
					allowNull: false,
				},
				updated_at: {
					type: DataTypes.DATE
				},
				updated_by: {
					type: DataTypes.INTEGER,
				},
				isUserOnline: {
					type: DataTypes.INTEGER,
					defaultValue: 0
				}
			}, {
				timestamps: false
			});

			this.usersProfiles = db.define("users_profiles", {
				id: {
					type: DataTypes.INTEGER,
					allowNull: false,
					autoIncrement: true,
					primaryKey: true
				},
				user_id: {
					type: DataTypes.INTEGER,
					allowNull: false
				},
				profile_image: {
					type: DataTypes.STRING
				},
				avatar: {
					type: DataTypes.STRING
				},
				country_code: {
					type: DataTypes.INTEGER
				},
				phone: {
					type: DataTypes.INTEGER,
				},
				address: {
					type: DataTypes.STRING
				},
				created_at: {
					type: DataTypes.DATE,
					allowNull: false,
					defaultValue: DataTypes.NOW
				},
				created_by: {
					type: DataTypes.INTEGER,
					allowNull: false,
				},
				updated_at: {
					type: DataTypes.DATE
				},
				updated_by: {
					type: DataTypes.INTEGER,
				},
			}, {
					timestamps: false
			});


		this.chatRoomUsers.hasOne(this.chatRooms, { as: 'chat_rooms', foreignKey: 'crId', sourceKey: 'chatRoomId' })
		this.users.hasOne(this.chatRoomUsers, { as: 'chatRoomUsers', foreignKey: 'userId', sourceKey: 'id' })

		//this.chatRooms.belongsTo(this.chatRoomUsers, { as: 'chat_room_user', foreignKey: 'chatRoomId', targetKey: 'crId' });
		this.users.hasOne(this.usersProfiles,{as:'usersProfiles',foreignKey: 'user_id'});

	}


		public async updateUserChatStatus(userId, status, callback: Function): Promise<any> {
		try {
			let error = true;

			if (userId) {
				await this.users.update({
					isUserOnline: status
				},
					{
						where: {
							id: userId
						}
					}
				);
				error = false;
				return callback(error, 'User status updated');
			}
			return callback(error, 'user is not online');


		} catch (error) {
			console.log(error)
			return callback(true, null)
		}
	}


	public async usersList(callback: Function): Promise<any> {
		try {

			let error = true;
			let userList = await this.users.findAll({
				order: [
					['isUserOnline','DESC']]	
			});

			userList = JSON.stringify(userList);

			if (userList.length > 0) {
				error = false;
			}
			return callback(error, userList);

		} catch (error) {
			console.log(error)
			return callback(true, null)
		}
	}


	public async getChatRoomList(userId, callback: Function): Promise<any> {
		try {
			let [chatRoomUsers, metaData] = await db.query(
				"Select userId, crId as chatRoomId, latestMessage, lastUsedDate, unreadCount, '' AS  firstName, '' AS lastName,  '' AS profilePic, 0 AS isUserOnline from chatRoomUsers join chatRooms on crId = chatRoomUsers.chatRoomId where userId != " +
				userId +
				" and chatRoomId in (Select chatRoomId from chatRoomUsers where userId = " +
				userId +
				")"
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
						id: { [Op.ne]: userId }
					}

				},
				order: [["isUserOnline", "DESC"]],
			});

			userList = JSON.parse(JSON.stringify(userList));

			let chatRoomList = [];

			if (Object.keys(chatRoomUsers).length) {
				chatRoomUsers.forEach((data) => {
					data['lastUsedDate'] = moment(data['lastUsedDate']).format("DD/MM/YYYY[T]HH:mm:ss")
					console.log(data,'--')

					chatRoomList.push(data);
				});
			}
			//moment(new Date(+request.body.lastUpdatedPeriod[0])).format("YYYY-MM-DD") + " 00:00:00"
			if (Object.keys(userList).length) {
				userList.forEach((data) => {
					let userIndex = chatRoomList.findIndex((item) => item.userId === data.userId);
					//console.log(userIndex);
					if (userIndex > -1) {
						chatRoomList[userIndex].firstName = data.firstName
						chatRoomList[userIndex].lastName = data.lastName
						chatRoomList[userIndex].profilePic = data.profilePic
						//console.log(chatRoomList[userIndex])
					} else {
						chatRoomList.push(data);
					}

				});
			}
			return callback(false, chatRoomList);

		} catch (error) {
			console.log(error)
			return callback(true, null)
		}
	}

	public async sendMessage(data, userId, callback: Function): Promise<any> {
		try {

			let error = true;
			let chatRoom = await this.chatRooms.findOne({
				where: { userId: userId }
			});
			chatRoom = JSON.stringify(chatRoom);

			let chatRoom1 = await this.chatRooms.findOne({
				where: {
					[Op.and]: {
						userId: data.senderId,
						chatRoomId: data.chatRoomId
					}

				}
			});
			chatRoom1 = JSON.stringify(chatRoom1);


			if(chatRoom1 || chatRoom) {

			}

			// userList = JSON.stringify(userList);

			// if (userList.length > 0) {
			// 	error = false;
			// }
			// return callback(error, userList);

		} catch (error) {
			console.log(error)
			return callback(true, null)
		}
	}

	public async createChatRoom(data, userId, callback: Function): Promise<any> {
		try {

			let error = true;
			

		} catch (error) {
			console.log(error)
			return callback(true, null)
		}
	}


	public async sendMessageToChatRoom(data, userId, callback: Function): Promise<any> {
		try {
			if (data.body && data.body.chatRoomId) {
				data.body.createdBy = data.body.createdBy || userId;

			}
			let error = true;
			

		} catch (error) {
			console.log(error)
			return callback(true, null)
		}
	}


}


export default new Chat();