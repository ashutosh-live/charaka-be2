import { Request, Response } from 'express';
import { DataTypes, Op, Sequelize, where } from 'sequelize';
import db from '../helpers/databaseConfig';

import * as moment from 'moment';
import * as _ from 'lodash';
import { log } from 'util';

class Chat {

	private chatRooms;
	private chatRoomUsers;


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
	
		
		this.chatRoomUsers.hasOne(this.chatRooms, { as: 'chat_rooms', foreignKey: 'chatRoomId' })
		this.chatRooms.hasMany(this.chatRoomUsers, { as: 'chat_room_user', foreignKey: 'crId' })
		}

	// 	this.plants.hasOne(this.plantsTasks, { as: 'plants_task', foreignKey: 'plant_id' });
	// 	this.plantsTasks.belongsTo(this.plants, { foreignKey: 'id' });

	// 	this.status.hasMany(this.plants, { foreignKey: 'id' });
	// 	this.plants.belongsTo(this.status, { as: 'statusTable', foreignKey: 'status' });

	// 	this.users.hasMany(this.plantsTasks, { as: 'plants_task', foreignKey: 'id' });
	// 	this.plantsTasks.belongsTo(this.users, { as: 'usersTable', foreignKey: 'updated_by' });

	// 	this.users.hasMany(this.plantsTasks, { as: 'plants_task1', foreignKey: 'id' });
	// 	this.plantsTasks.belongsTo(this.users, { as: 'usersTable1', foreignKey: 'created_by' });

	// 	this.users.hasMany(this.plantsTasks, { as: 'plants_task2', foreignKey: 'id' });
	// 	this.plantsTasks.belongsTo(this.users, { as: 'usersTable2', foreignKey: 'assigned_to' });

	// 	this.users.hasOne(this.usersProfiles, { as: 'usersProfiles', foreignKey: 'user_id' });
	// 	this.usersProfiles.belongsTo(this.users, { foreignKey: 'id' });

	// 	this.plants.hasMany(this.plantsImages, { as: 'plantsImages', foreignKey: 'plant_id' });
	// 	this.plantsImages.belongsTo(this.plants, { foreignKey: 'id' });

	// 	this.plants.hasOne(this.source, { as: 'sources', foreignKey: 'id', sourceKey: 'source_database' });
	// 	this.source.belongsTo(this.plants, { as: 'plants', foreignKey: 'source_database', targetKey: 'source_database' });

	// 	this.plants.hasOne(this.plantsFunctionalities, { as: 'plantsFunctionalities', foreignKey: 'plant_id', targetKey: 'id' });
	// 	this.plantsFunctionalities.belongsTo(this.plants, { as: 'plants', foreignKey: 'id', sourceKey: 'id' });

	// 	this.plantsFunctionalities.hasOne(this.plants, { as: 'plants1', foreignKey: 'id', sourceKey: 'plant_id' });
	// 	this.plants.belongsTo(this.plantsFunctionalities, { as: 'plantsFunctionalities1', foreignKey: 'plant_id', targetKey: 'plant_id' });


	// 	this.plantsFunctionalities.hasOne(this.functionalities, { as: 'functionalities', foreignKey: 'id', sourceKey: 'functionality_id' });
	// 	this.functionalities.belongsTo(this.plantsFunctionalities, { as: 'plantsFunctionalities2', foreignKey: 'functionality_id', targetKey: 'functionality_id' });

	// 	this.plantsFunctionalities.hasOne(this.plantsParts, { as: 'plantsParts', foreignKey: 'id', sourceKey: 'plant_part_id' });
	// 	this.plantsParts.belongsTo(this.plantsFunctionalities, { as: 'plantsFunctionalities2', foreignKey: 'plant_part_id', targetKey: 'plant_part_id' });

	// 	this.plantsFunctionalities.hasOne(this.source, { as: 'sources', foreignKey: 'id', sourceKey: 'source_id' });
	// 	this.source.belongsTo(this.plantsFunctionalities, { as: 'plantsFunctionalities2', foreignKey: 'source_id', targetKey: 'source_id' });

	// 	this.plantsExtraction.hasOne(this.plants, { as: 'plants', foreignKey: 'id', sourceKey: 'plant_id' });
	// 	this.plants.belongsTo(this.plantsExtraction, { as: 'plantsExtraction', foreignKey: 'plant_id', targetKey: 'plant_id' });

	// 	this.plantsExtraction.hasOne(this.forms, { as: 'forms', foreignKey: 'id', sourceKey: 'form_id' });
	// 	this.forms.belongsTo(this.plantsExtraction, { as: 'plantsExtraction', foreignKey: 'form_id', targetKey: 'form_id' });

	// 	this.plantsExtraction.hasOne(this.subParts, { as: 'subParts', foreignKey: 'id', sourceKey: 'plant_sub_part_id' });
	// 	this.subParts.belongsTo(this.plantsExtraction, { as: 'plantsExtraction', foreignKey: 'plant_sub_part_id', targetKey: 'plant_sub_part_id' });


	// 	this.plantsPartsForms.hasOne(this.forms, { as: 'forms', foreignKey: 'id', sourceKey: 'form_id' });
	// 	this.forms.belongsTo(this.plantsExtraction, { as: 'plantsPartsForms', foreignKey: 'form_id', targetKey: 'form_id' });

	// 	this.plantsPartsForms.hasOne(this.plantsParts, { as: 'plantsParts', foreignKey: 'id', sourceKey: 'plant_part_id' });
	// 	this.plantsParts.belongsTo(this.plantsExtraction, { as: 'plantsPartsForms', foreignKey: 'plant_part_id', targetKey: 'plant_part_id' });


	public async saveChatRoomDetails(socket, body, callback: Function): Promise<any> {
		try {
			let error = true;
			let userId = socket.headers.userId;
			let userIdList =  body.chatRoomRequest.getChatUserId;
			
			if (userIdList != null && userIdList.length > 0) {
				if (!userIdList.includes(userId)) {
					userIdList.push(userId);
				}
			} else {
				if (!userIdList.includes(userId)) {
					userIdList.push(userId);
				}
			}

			let chatRoomUserDetail : { [k: string]: any } = {};
			chatRoomUserDetail =  this.checkUniqueChatRooms(userIdList);
			
			let dbSet : { [k: string]: any } = {};

			if (chatRoomUserDetail != null) {
				dbSet.newChatRoom = false;
				dbSet.chatRoomId = chatRoomUserDetail[0].parseInt().toString();
				dbSet.chatRoomName = chatRoomUserDetail[3].toString();
				dbSet.chatRoomTypeId = chatRoomUserDetail[4].parseInt().toString();
				dbSet.chatRoomTypeName = chatRoomUserDetail[4].toString();

				return dbSet
			}

			dbSet.createdDate = new Date();
			dbSet.createdBy = userId;

			
			dbSet.chatRoomName = body.chatRoomName;
			dbSet.updatedDate =  new Date();
			dbSet.updatedBy = userId;
			dbSet.chatRoomType = 0;    //set in env file
			dbSet.chatRoomStatus = 0; //set in env file

			// if (chatRoomRequest.getChatRoomStatus() == null) {
			// 	chatRoomsModel.setChatRoomStatus(lookUpStatusRepository.findOne(StatusEnum.STATUS_ACTIVE.getStatusId()));
			// } else {
			// 	chatRoomsModel.setChatRoomStatus(lookUpStatusRepository.findOne(chatRoomRequest.getChatRoomStatus()));
			// }
			// if (chatRoomRequest.getChatRoomType() == null) {
			// 	chatRoomsModel
			// 			.setChatRoomType(lookUpChatRoomTypesRepository.findOne(ChatRoomTypeEnum.INDIVIDUAL.getValue()));
			// } else {
			// 	chatRoomsModel.setChatRoomType(lookUpChatRoomTypesRepository.findOne(chatRoomRequest.getChatRoomType()));
			// }

			let chatRoom = this.chatRooms.create(dbSet);
			error = false;

			return callback(error, chatRoom);

		} catch (error) {

			return callback(true, error)
		}
	}

	public async updateChatRoomStatus(chatRoomId, chatRoomStatus,userId ,request, callback: Function): Promise<any> {
		try {
			let error = true;
			

			let todayDate = new Date();

			// let userTimeZone = userRepository.getTimeZoneByUserId(userId); //curent time 

			// let lastUsedDate = TimeUtil.getDateTimeFormateAccordingTimeZoneToEpoch(todayDate.getTime(), userTimeZone,
			// 	"yyyy-MM-dd HH:mm:ss");
			

			let updateStatus = await this.chatRooms.update({
				chatRoomStatus: chatRoomStatus,
				//lastUsedDate: lastUsedDate,
				todayDate: todayDate,
			},
				{
					where: {
						chatRoomId: chatRoomId
					}
				}
			);
			error = false;

			return callback(error, chatRoomId)

		} catch (error) {

			return callback(error,null)
		}
	}

	public async getChatRoomDetail(chatRoomId, handshake, test, callback: Function): Promise<any> {
		
		let error = true;

		try {
			let chatRoomDetail = await this.chatRooms.findOne({
				where: { crId: chatRoomId }
			});

			let chatRoomUserDetails = await this.chatRoomUsers.findOne({
				where: { chatRoomId: chatRoomId }
			});


			if (chatRoomDetail && chatRoomUserDetails) {
				error = false;
				return callback(error, {chatRoomDetail, chatRoomUserDetails});				
			} 
		} catch (error) {

			return callback(error, null)
		}
	}


	public async getChatRoomList(socket, body, callback: Function): Promise<any> {
		try {
			let error = true;
			let userId = socket.headers.userId;

			let chatRoomList = await this.chatRooms.findAll();


			//getLoggedInUserChatRooms
			
			if (true) {
				let error = false;
				return callback(error, null, null);				
			} 
		} catch (error) {

			return callback(true, error,null)
		}
	}

	public async saveChatRoomUsersDetails(socket, body, callback: Function): Promise<any> {
		try {
			let error = true;
			let chatRoomId = body.chatRoomId;
			
			let chatRoomUsers = await this.chatRoomUsers.findAll();
			
			let chatRoomUsersByChatId = await this.chatRoomUsers.findAll({
				where: { chatRoomId: chatRoomId }
			});


			if (chatRoomUsersByChatId != null) {
				chatRoomUsersByChatId.map(chatRoom => {
					chatRoom.split(",")
				})

				while (chatRoomUsers.hasNext()) {
					let userId = chatRoomUsers.next();
					if (chatRoomUsers.contains(userId)) {
						chatRoomUsers.remove();
					}
				}
			}


			let chatRoomUsersData: { [k: string]: any } = {};
			if (!chatRoomUsers) {
				let todayDate = new Date();
				chatRoomUsers.forEach(chatRoomUser => {
					chatRoomUsersData.chatRoomId = chatRoomId;
					chatRoomUsersData.userId = chatRoomUser.id;
					chatRoomUsersData.unreadCount = 0;
					chatRoomUsersData.chatRoomUserStatus = 0;  //StatusEnum.STATUS_ACTIVE.getStatusId()));
					chatRoomUsersData.createdDate = todayDate;
					chatRoomUsersData.updatedDate = todayDate;
				})
			}

			if (Object.keys(chatRoomUsersData).length > 0) {
				error = false;
				return callback(error, chatRoomUsersData,);
			}

		} catch (error) {

			return callback(true, error)
		}
	}

	public async updateChatRoomUserStatus(chatRoomUserStatus, socket, body,callback: Function): Promise<any> {
		try {
			let error = true;

			if (true) {
				let error = false;
				return callback(error, null, null);				
			} 
		} catch (error) {

			return callback(true, error,null)
		}
	}

	public async updateChatRoomUnreadCount(socket, data, callback: Function): Promise<any> {
		try {
			let error = true;

			if (true) {
				let error = false;
				return callback(error, null, null);				
			} 
		} catch (error) {

			return callback(true, error,null)
		}
	}

	public async getChatRooms(socket, userId , callback: Function): Promise<any> {
		try {
			let error = true;

			if (true) {
				let error = false;
				return callback(error, null, null);				
			} 
		} catch (error) {

			return callback(true, error,null)
		}
	}

	public async updateChatRoomPic(callback: Function): Promise<any> {
		try {
			let error = true;

			if (true) {
				let error = false;
				return callback(error, null, null);				
			} 
		} catch (error) {

			return callback(true, error,null)
		}
	}

	public async updateChatRoomDetails(chatRoomId, socket, body,callback: Function): Promise<any> {
		try {
			let error = true;

			if (true) {
				let error = false;
				return callback(error, null, null);				
			} 
		} catch (error) {

			return callback(true, error,null)
		}
	}

	public async updateUserChatStatus(iuserId, callback: Function): Promise<any> {
		try {
			let error = true;

			if (true) {
				let error = false;
				return callback(error, null, null);				
			} 
		} catch (error) {

			return callback(true, error,null)
		}
	}

	public async getUserChatStatus(userId, socket, callback: Function): Promise<any> {
		try {
			let error = true;

			if (true) {
				let error = false;
				return callback(error, null, null);				
			} 
		} catch (error) {

			return callback(true, error,null)
		}
	}

	public async sendChatNotification( sendTextNotification,socket, chatRoomId, message, CreatedDate, auctionId, callback: Function): Promise<any> {
		try {
			let error = true;

			if (true) {
				let error = false;
				return callback(error, null);				
			} 
		} catch (error) {

			return callback(true, error)
		}
	}


	public async getTeamMemberList(callback: Function): Promise<any> {
		try {
			let error = true;

			if (true) {
				let error = false;
				return callback(error, null, null);				
			} 
		} catch (error) {

			return callback(true, error,null)
		}
	}

	public async getLoggedInChatRoomMembers(userId, socket, callback: Function): Promise<any> {
		try {
			let error = true;

			if (true) {
				let error = false;
				return callback(error, null, null);
			}
		} catch (error) {

			return callback(true, error, null)
		}
	}

	public async docusignAPIHit(plantId, callback: Function): Promise<any> {
		try {
			let error = true;

			if (true) {
				let error = false;
				return callback(error, null, null);				
			} 
		} catch (error) {

			return callback(true, error,null)
		}
	}


	public async checkUniqueChatRooms(userIdList ){
		try {
			let error = true;
			let chatRoomUsersCountList;
			let chatRoomUsersList;
			//chatRoomUsersCountList = chatRoomUsersRepository.getChatRoomUsers(userIdList.length());
			chatRoomUsersCountList = await this.chatRoomUsers.findAll({
				where: {
					userId: { [Op.in]: userIdList }
				}
			})


			let chatRoomUserDetail: { [k: string]: any } = {};

			for (let chatRoomUser in chatRoomUsersCountList) {
				let chatRoomUsers = chatRoomUser[1].toString();
				// chatRoomUsersList = chatRoomUsers.map(user => {

				// });
				let userCounter = 0;
				for (let userId in userIdList) {
					if (chatRoomUsersList.includes(userId)) {
						userCounter += 1;
					}
				}
				if (userCounter == userIdList.length) {
					return chatRoomUser;
				}
			}

			return chatRoomUserDetail;

		} catch (error) {

			return error;
		}
	}


	public async convertChatRoomRequest(plantId, callback: Function): Promise<any> {
		try {
			let error = true;

			if (true) {
				let error = false;
				return callback(error, null, null);				
			} 
		} catch (error) {

			return callback(true, error,null)
		}
	}


}



export default new Chat();