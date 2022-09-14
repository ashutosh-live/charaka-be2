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

	public async updateUserChatStatus(userId, callback: Function): Promise<any> {
		try {

			//let error = true;
			await this.users.update({
				isUserOnline: 1
			},
				{
					where: {
						id: userId
					}
				}
			);

			return callback(false, 'User online status updated');
		} catch (error) {
			console.log(error)
			return callback(true, null)
		}
	}


	public async activeUsersList(userId, callback: Function): Promise<any> {
		try {

			let error = true;
			let userList = await this.users.findAll({
				where: { isUserOnline: 1 }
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


}


export default new Chat();