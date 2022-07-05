import { DataTypes, Op,Sequelize } from 'sequelize';
import * as bcrypt from 'bcrypt';
import * as _ from  'lodash';
import * as randomstring from 'randomstring';
import * as moment from 'moment';
import db from '../helpers/databaseConfig';
import { Registration, Login, UpdatePassword, CreateUser, UpdateProfile, updateUserStatus } from '../interface/auth';
import roleModel from './roleModel';
import * as mailer from "../helpers/mailer";

class UserModel {

	private users;
	private usersProfiles;
	private usersRoles;
	private roles;

	constructor() {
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

		this.usersRoles = db.define("users_roles", {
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
			role_id: {
				type: DataTypes.INTEGER,
				allowNull: false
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

		this.roles = db.define("roles", {
			id: {
				type: DataTypes.INTEGER,
				allowNull: false,
				autoIncrement: true,
				primaryKey: true
			},
			name: {
				type: DataTypes.STRING
			},
			status: {
				type: DataTypes.INTEGER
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

		this.users.hasOne(this.usersProfiles,{as:'usersProfiles',foreignKey: 'user_id'});

		this.usersRoles.hasOne(this.roles, { as: 'roles', foreignKey: 'id' , sourceKey: 'role_id' });

	}

	public getUserModel() {
		return this.users;
	}

	public async emailIsExist(email: string, withStatus: boolean, callback: Function): Promise<any> {
		try {
			let check = false;
			let queryObject = { email: email };

			if (withStatus) {
				queryObject[Op.not] = { status: 0 }
			}

			let userData = await this.users.findOne({
				where: queryObject
			})

			return callback(userData ? null: 'Not found', userData);

		} catch (error) {
			return callback(error, null)
		}
	}

	public async registration(userData: Registration, callback: Function): Promise<any> {
		try {
			let error = true;
			userData.password = await bcrypt.hashSync(userData.password, 10);
			const data = await this.users.create({ first_name: userData.firstName, last_name: userData.lastName, email: userData.email, password: userData.password, status: userData.status, created_at: userData.createdAt, created_by: userData.createdBy });
			if (data.id) {
				roleModel.userMapWithRole({ userId: data.id, roleId: parseInt(process.env.DEFAULT_ROLE_ID) }, function (err, code) {

					if (!err) {
						error = false;
					}
					return callback(error);
				})

			} else {
				return callback(error);
			}
		} catch (error) {
			return callback(true);
		}
	}

	public async login(userData: Login, callback: Function): Promise<any> {
		try {
			let userSet = {};
			let userDetail = await this.users.findOne({ 
				attributes: [
					'id',
					'email',
					'first_name',
					'last_name',
					'password',
					[Sequelize.col('usersProfiles.phone'),'phone'],
					[Sequelize.col('usersProfiles.address'), 'address'],
					[Sequelize.col('usersProfiles.avatar'), 'avatar']
				],
				include: [{
					model: this.usersProfiles,
					as:"usersProfiles",
					attributes:[],
					required:false
				}],
				order:[
					["id", "DESC"]
				],				
				where: { email: userData.email, [Op.not]: { status: 0 } } 
			});

			if (userDetail === null) {
				return callback(true, "AUTH0008", null);
			}
			userDetail = JSON.parse(JSON.stringify(userDetail));
			if (!bcrypt.compareSync(userData.password, userDetail.password)) {
				callback(true, "AUTH0006", null);
			} else {

				roleModel.findRoleId(userDetail.id, function (roleIdList) {
					userSet = {
						id: userDetail.id,
						email: userDetail.email,
						firstName: userDetail.first_name,
						lastName: userDetail.last_name,
						phone: userDetail.phone,
						address: userDetail.address,
						avatar: userDetail.avatar,  //remove after getting user profile image
						roleIds: roleIdList
					}
					return callback(false, null, userSet);
				});
			}

		} catch (error) {
			console.log(error);
			
			return callback(true, 'GEN0007', error);
		}
	}

	public async passwordValidation(email: string, password: string, callback: Function): Promise<any> {
		try {

			let userDetail = await this.users.findOne({ where: { email: email } });
			if (userDetail == null) {
				return callback(true, 'VAL0004')
			}

			if (userDetail.status != 0) {
				
				if (!bcrypt.compareSync(password, userDetail.password)) {					
					callback(false, null);
				} else {
					callback(true, "VAL0010");
				}
			} else {
				return callback(true, "VAL0006")
			}

		} catch (error) {
			return callback(true, "GEN0004")
		}
	}

	public async passwordIsExist(userData: UpdatePassword, callback: Function): Promise<any> {
		try {
			let userDetail = await this.users.findOne({ where: { id: userData.userId } });
			if (userDetail == null) {
				return callback(true, 'VAL0004')
			}

			if (userDetail.status != 0) {
				if (!bcrypt.compareSync(userData.password, userDetail.password)) {
					callback(true, "VAL0005");
				} else {
					callback(false, null);
				}
			} else {
				return callback(true, "VAL0006")
			}

		} catch (error) {
			return callback(true, "GEN0004")
		}
	}

	public async updatePassword(userData: UpdatePassword, callback: Function): Promise<any> {
		try {
			userData.password = await bcrypt.hashSync(userData.password, 10);
			let userDetailUpdated = await this.users.update({ password: userData.password }, {
				where: {
					id: userData.userId
				}
			});

			if (userDetailUpdated) {
				return callback(false, "AUTH0009");
			}
			return callback(true, "GEN0004");

		} catch (error) {
			return callback(true, "GEN0004")
		}
	}

	public async updateProfile(userData: UpdateProfile, callback: Function): Promise<any> {
		try {
			let userAlreadyExist = await this.usersProfiles.findOne({ where: { user_id: userData.userId } });
			if (userAlreadyExist === null) {
				let userSet: { [k: string]: any } = {};
				userSet.user_id = userData.userId;
				if (userData.phone) {
					userSet.phone = userData.phone;
				}
				if (userData.address) {
					userSet.address = userData.address;
				}
				if (userData.avatar) {
					userSet.avatar = userData.avatar;
				}
				userSet.created_at = userData.updatedAt;
				userSet.created_by = userData.updatedBy;
				userSet.updated_at = userData.updatedAt;
				userSet.updated_by = userData.updatedBy;

				await this.usersProfiles.create(userSet);
			} else {
				let userSet: { [k: string]: any } = {};
				if (userData.phone !== null) {
					userSet.phone = userData.phone;
				}
				if (userData.address !== null) {
					userSet.address = userData.address;
				}
				if (userData.avatar !== null) {
					userSet.avatar = userData.avatar;
				}
				userSet.updated_at = userData.updatedAt;
				userSet.updated_by = userData.updatedBy;
				
				await this.usersProfiles.update(userSet, {
					where: {
						user_id: userData.userId
					}
				});
			}
			let userSetUpdate: { [k: string]: any } = {};

			if(userData.firstName){
				userSetUpdate.first_name = userData.firstName;
			}
			
			if(userData.lastName !== null){
				userSetUpdate.last_name = userData.lastName;
			}

			if(userData.status !== null){
				userSetUpdate.status = userData.status;
			}

			if(!_.isEmpty(userSetUpdate)){
				userSetUpdate.updated_at = userData.updatedAt;
				userSetUpdate.updated_by = userData.updatedBy;

				await this.users.update(userSetUpdate, {
					where: {
						id: userData.userId
					}
				});
			}
			if(userData.roles && userData.roles.length){
				
				let roleSet=[];
				await this.usersRoles.destroy({
					where:{user_id:userData.userId}
				});
				userData.roles.forEach(element => {
					roleSet.push({
						user_id: userData.userId,
						role_id: element
					});
				});
				await this.usersRoles.bulkCreate(roleSet);
			}

			callback(false, "AUTH0010");

		} catch (error) {
			console.log(error);

			return callback(true, "GEN0004")
		}
	}

	public async createUser(userData: CreateUser, callback: Function): Promise<any> {
		try {
			let error = true;
			let userDataSet: {[key: string]: any} = {};
			let userProfileDataSet: {[key: string]: any} = {};
			let randomPass = randomstring.generate({ length: 6, charset: 'alphabetic' });
			let password = await bcrypt.hashSync(randomPass, 10);
			let userName = `${userData.firstName}${userData.lastName ? " " + userData.lastName: ""}`;

			userDataSet.email = userData.email;
			userDataSet.first_name = userData.firstName;
			userDataSet.status = userData.status;
			userDataSet.password = password;
			userData.lastName ? userDataSet.last_name = userData.lastName : null;
			userData.createdBy ? userDataSet.created_by = userData.createdBy : null;

			let userDetail = await this.users.create(userDataSet);
			
			if(userDetail === null){
				return callback(error);		
			}

			let message = `Hi ${userName}, \n
			Your account is active, Please check the blow button to access your account. \n
			Your temporary login information in blow. \n
			Username: ${userData.email} \n
			Password: ${randomPass} \n
			Thank you`;

			mailer.send(process.env.EMAIL_ADDRESS, userDataSet.email, 'CHARAKA LOGIN DETAILS', message, (err, result) => {
			});

			error = false;
			userData.phone ? userProfileDataSet.phone = userData.phone : null;
			userData.address ? userProfileDataSet.address = userData.address : null;
			userData.avatar ? userProfileDataSet.avatar = userData.avatar : null;

			if(Object.keys(userProfileDataSet).length){
				userData.createdBy ? userProfileDataSet.created_by = userData.createdBy : null;
				userProfileDataSet.user_id = userDetail.id;
				await this.usersProfiles.create(userProfileDataSet);
			}

			if(!userData.roleIds || userData.roleIds.length == 0){
				userData.roleIds = [process.env.DEFAULT_ROLE_ID];
			}

			let roleSet=[];
			userData.roleIds.forEach(element => {
				roleSet.push({
					user_id: userDetail.id,
					role_id: element
				});
			});
			await this.usersRoles.bulkCreate(roleSet);

			
			return callback(error);

		} catch (error) {
			console.log(error);
			
			return callback(true);
		}
	}


	public async updateUserStatus(userData: updateUserStatus, callback: Function): Promise<any> {
		try {
			let userStatusUpdated = await this.users.update({ status: userData.statusId }, {
				where: {
					id: userData.userId
				}
			});

			if (userStatusUpdated) {
				return callback(false, "AUTH0011");
			}
			return callback(true, "GEN0004");

		} catch (error) {
			return callback(true, "GEN0004")
		}
	}

	public async deleteUser(userId: number, callback: Function): Promise<any> {
		try {
			let userStatusUpdated = await this.users.update({ status: process.env.DELETE_USER_STATUS_ID }, {
				where: {
					id: userId
				}
			});

			if (userStatusUpdated) {
				return callback(false, "AUTH0011");
			}
			return callback(true, "GEN0004");

		} catch (error) {
			return callback(true, "GEN0004")
		}
	}

	public async userIsExist(userId: number, callback: Function): Promise<any> {
		try {
			let check = false;

			let userData = await this.users.findOne({
				where: { id: userId }
			})
			
			if (userData === null) {
				check = true;
			}
			return callback(check, null)

		} catch (error) {
			
			return callback(true, error)
		}
	}

	public async getUserDetail(userId: number, callback: Function): Promise<any> {
		try {
			let userSet = {};
			let userData = await this.users.findOne({ 
				attributes: [
					'id',
					'email',
					'first_name',
					'last_name',
					'password',
					'status',
					[Sequelize.col('usersProfiles.phone'),'phone'],
					[Sequelize.col('usersProfiles.address'), 'address'],
					[Sequelize.col('usersProfiles.avatar'), 'avatar']
				],
				include: [{
					model: this.usersProfiles,
					as:"usersProfiles",
					attributes:[],
					required:false
				}],
				order:[
					["id", "DESC"]
				],				
				where: { id: userId} 
			});

			userData = JSON.parse(JSON.stringify(userData));
			
			if (userData !== null) {
				roleModel.findRoleId(userId, function (roleIdList) {
					userSet = {
						id: userData.id,
						email: userData.email,
						firstName: userData.first_name,
						lastName: userData.last_name,
						phone: userData.phone,
						address: userData.address,
						avatar: userData.avatar,  //remove after getting user profile image
						roleIds: roleIdList
					}
					return callback(false, userSet,"AUTH0013");
				});
			}else{
				return callback(true, userSet,"GEN0007")
			}

		} catch (error) {
			console.log(error);
			
			return callback(true, null,"GEN0004")
		}
	}

	public async getUserList(callback: Function): Promise<any> {
		try {
			let check = false;
			
			let userData = await this.users.findAll({
				attributes: ["id","email",["first_name","firstName"],["last_name","lastName"],"status",[Sequelize.col('users_profiles.phone'), 'phone'],[Sequelize.col('users_profiles.address'), 'address']],
				include: [{
					model: this.usersProfiles,
					attributes:[],
					required:false
				}]
			});

			userData = JSON.parse(JSON.stringify(userData));
			
			if (userData === null) {
				check = true;
			}
			return callback(check, userData,"AUTH0013")

		} catch (error) {
			
			return callback(true, null,"GEN0004")
		}
	}

	public async updateUserProfile(userData: UpdateProfile, callback: Function): Promise<any> {
		try {
			let userAlreadyExist = await this.usersProfiles.findOne({ where: { user_id: userData.userId } });
			if (userAlreadyExist === null) {
				let userSet: { [k: string]: any } = {};
				userSet.user_id = userData.userId;
				userSet.country_code = userData.countryCode;
				userSet.phone = userData.phone;
				if (userData.address) {
					userSet.address = userData.address;
				}
				if (userData.avatar) {
					userSet.profile_image = userData.avatar;
				}
				userSet.created_by = userData.updatedBy;
				userSet.updated_by = userData.updatedBy;

				await this.usersProfiles.create(userSet);
			} else {
				let userSet: { [k: string]: any } = {};
				userSet.phone = userData.phone;
				userSet.country_code = userData.countryCode;
				if (userData.address) {
					userSet.address = userData.address;
				}
				if (userData.avatar) {
					userSet.profile_image = userData.avatar;
				}
				userSet.updated_by = userData.updatedBy;

				await this.usersProfiles.update(userSet, {
					where: {
						user_id: userData.userId
					}
				});
			}
			let userSetUpdate: { [k: string]: any } = {};

			if(userData.firstName){
				userSetUpdate.first_name = userData.firstName;
			}

			if(userData.lastName){
				userSetUpdate.last_name = userData.lastName;
			}
			if (Object.keys(userSetUpdate).length > 0) {
				userSetUpdate.updated_by = userData.updatedBy;

				await this.users.update(userSetUpdate, {
					where: {
						id: userData.userId
					}
				});
			}
			await this.getUserDetailWithProfileImage(userData.userId, function (error: boolean, data: any, code: string) {
				if (error) {
					return callback(true, "GEN0004");
				} else {
					callback(false, "AUTH0010", data);
				}
			});

		} catch (error) {
			return callback(true, "GEN0004")
		}
	}

	public async getUserDetailWithProfileImage(userId: number, callback: Function): Promise<any> {
		try {
			let check = false;
			
			let userData = await this.users.findOne({
				where: { id: userId },
				attributes: ["id", "email", ["first_name", "firstName"], ["last_name", "lastName"], "status", [Sequelize.col('usersProfiles.country_code'), 'countryCode'], [Sequelize.col('usersProfiles.phone'), 'phone'], [Sequelize.col('usersProfiles.address'), 'address'], [Sequelize.col('usersProfiles.avatar'), 'avatar']],
				include: [{
					model: this.usersProfiles,
					as: "usersProfiles",
					attributes:[],
					required:true
				}]
			});

			userData = JSON.parse(JSON.stringify(userData));
			
			if (userData === null) {
				check = true;
			}
			return callback(check, userData,"AUTH0013")

		} catch (error) {	
			return callback(true, null,"GEN0004")
		}
	}


	public async getUserRoleCount(callback: Function): Promise<any> {
		try {

			let usersRolesCount = await this.usersRoles.findAll({
				attributes: [
					['role_id', 'roleId'],
					[Sequelize.col('roles.name'), 'roleName'],
					[Sequelize.fn("COUNT", "users_roles.id"), "count"]
				],
				include: [{
					model: this.roles,
					as: "roles",
					attributes: [],
					required: true
				}],
				group: ['users_roles.role_id']
			});
			const totalCount = await this.usersRoles.count();


			usersRolesCount = JSON.parse(JSON.stringify(usersRolesCount));

			usersRolesCount.forEach(data => {
				data.percentage = ((data.count / totalCount) * 100).toFixed(2);
			});

			return callback(false, usersRolesCount, "USER0001")

		} catch (error) {
			console.log(error);

			return callback(true, null, "GEN0004")
		}
	}

	public async getUserFilterList(callback: Function): Promise<any> {
		try {
			let check = false;
			let filterOptionsMap: { [k: string]: any } = {};

				filterOptionsMap.status = { options: [
					{
						value: 0,
						label: "Inactive"
					},
					{
						value: 1,
						label: "Active"
					},
					{
						value: 2,
						label: "Deleted"
					}
				] }

			let roles = await this.roles.findAll({
				attributes: [
					["id", 'value'],
					["name", "label"],
				]
			});

			roles = JSON.parse(JSON.stringify(roles));

			if (roles !== null) {
				filterOptionsMap.role = { options: roles }
			}

			let lastUpdatedBy = await this.users.findAll({
				attributes: [
					[Sequelize.fn('DISTINCT', Sequelize.col('id')), 'value'],				
					[Sequelize.fn("CONCAT", Sequelize.fn('COALESCE', Sequelize.col('users.first_name'), ""), " ", Sequelize.fn('COALESCE', Sequelize.col('users.last_name'), "")), "label"],
				],
				where:{
					updated_by:{
					  [Op.not]: null
					} 
				}
			});

			lastUpdatedBy = JSON.parse(JSON.stringify(lastUpdatedBy));

			if (lastUpdatedBy !== null) {
				filterOptionsMap.lastUpdatedBy = { options: lastUpdatedBy }
			}


			return callback(check, { filterOptionsMap }, "USER0002")

		} catch (error) {
			console.log(error);

			return callback(true, null, "GEN0007")
		}
	}

	public async getUserRolesList(callback: Function): Promise<any> {
		try {

			let rolesData = await this.roles.findAll({
				attributes:[
					["id","value"],
					["name","label"]
				]
			});

			rolesData = JSON.parse(JSON.stringify(rolesData));

			return callback(false, rolesData)

		} catch (error) {
			console.log(error);

			return callback(true, error)
		}
	}

}
export default new UserModel();