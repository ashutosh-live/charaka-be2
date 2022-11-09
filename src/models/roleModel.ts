import { DataTypes, Op,Sequelize } from 'sequelize';
import db from '../helpers/databaseConfig';
import {UserMapWithRole} from '../interface/auth';

class RoleModel{
	
	private roles;
	private users_roles;

	constructor() {
		this.roles = db.define("roles", {
			id:{
				type: DataTypes.INTEGER,
				allowNull: false,
				autoIncrement:true,
				primaryKey: true
			},
			name:{
				type: DataTypes.STRING,
				allowNull: false,
			},
			status:{
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			created_at:{
				type: DataTypes.DATE,
				allowNull: false,
				defaultValue: DataTypes.NOW
			},
			created_by:{
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			updated_at:{
				type: DataTypes.DATE
			},
			updated_by:{
				type: DataTypes.INTEGER,
			},
		}, {
			timestamps: false
		});
		
		this.users_roles = db.define("users_roles", {
			id:{
				type: DataTypes.INTEGER,
				allowNull: false,
				autoIncrement:true,
				primaryKey: true
			},
			user_id:{
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			role_id:{
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			created_at:{
				type: DataTypes.DATE,
				allowNull: false,
				defaultValue: DataTypes.NOW
			},
			created_by:{
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			updated_at:{
				type: DataTypes.DATE
			},
			updated_by:{
				type: DataTypes.INTEGER,
			},
		}, {
			timestamps: false
		});

		this.users_roles.hasOne(this.roles, { as: 'roles', foreignKey: 'id', sourceKey: "role_id"  });

	}

	public async userMapWithRole(data: UserMapWithRole, callback: Function) : Promise<any>{
		try {
			let error = true;
			let roleIdExist = await this.roles.findOne({where: {id:data.roleId, status:1} });

			if(roleIdExist === null){
				return callback(error,'AUTH0003')
			}

			let userIdExistWithSameRole = await this.users_roles.findOne({where: {role_id:data.roleId, user_id:data.userId} });

			if(userIdExistWithSameRole !== null){
				return callback(error,'AUTH0004')
			}

			const assignRole = await this.users_roles.create({
				user_id : data.userId,
				role_id: data.roleId,
				created_by : data.userId
			});

			if(assignRole.id){
				error = false;	
			}
			return callback(error,null);

		} catch (error) {
			return callback(true,error)
		}
	}

	public async findRoleNameId(user_id:number, callback: Function): Promise<any>{		
		let roleIdList = await this.users_roles.findAll({
			attributes:[
				'role_id',
				[Sequelize.col('roles.name'), 'role_name'],
			],
			include: [{
				model: this.roles,
				as:"roles",
				attributes:[],
				required:false
			}],
			where: {user_id: user_id} ,
		});

		roleIdList = JSON.parse(JSON.stringify(roleIdList));
		let rolesArr =[];
		let rolesNameArr =[];
		roleIdList.forEach(element => {
			rolesArr.push(element.role_id);
			rolesNameArr.push(element.role_name.toLowerCase());
		});

		return callback({rolesArr,rolesNameArr})
	}


	public async findRoleId(user_id:number, callback: Function): Promise<any>{
		let roleIdList = await this.users_roles.findAll({where: {user_id: user_id} ,attributes:['role_id']});
		roleIdList = JSON.parse(JSON.stringify(roleIdList));
		let rolesArr =[];
		roleIdList.forEach(element => {
			rolesArr.push(element.role_id);
		});
		return callback(rolesArr)
	}



}

export default new RoleModel();