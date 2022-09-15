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
				crId: {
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
			}, {
					timestamps: false
			});
	
		
		this.chatRoomUsers.hasOne(this.chatRooms, { as: 'chat_rooms', foreignKey: 'chatRoomId' })
		this.chatRooms.hasMany(this.chatRoomUsers, { as: 'chat_room_user', foreignKey: 'crId' })
		}


	public async userList(callback: Function): Promise<any> {
		try {

			let error = true;
			let userList = await this.users.findAll({
				attributes: [
					'first_name',
					'last_name',
					'isUserOnline'
				],
				where: {
					status: 1
				}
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


	public async activeUsersList(callback: Function): Promise<any> {
		try {

			let error = true;
			let userList = await this.users.findAll({
				where:{ isUserOnline: 1 },
				order: { isUserOnline: 'desc' }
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


	public async getChatRoom(userId, callback: Function): Promise<any> {
		try {

			let error = true;
			let chatRoomList = await this.chatRooms.findAll({
				attributes: [
					'crId',
					'chatRoomName',
					'chatRoomStatus',
					'chatRoomType',
					'chatRoomPic',
					'latestMessage',
					'lastUsedDate',
					[Sequelize.col('chat_room_user.cruId'), 'cruId'],
					[Sequelize.col('chat_room_user.userid'), 'userId']
				],
				include: [{
					model: this.chatRoomUsers,
					as: 'chat_room_user',
					attributes: [],
					required: false
				}],
				where: {
					"$chat_room_user.userId$": userId
				}
			});

			chatRoomList = JSON.stringify(chatRoomList);

			if (chatRoomList.length > 0) {
				error = false;
			}
			return callback(error, chatRoomList	);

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


}


export default new Chat();