import { DataTypes, Op,Sequelize } from 'sequelize';
import db from '../helpers/databaseConfig';

class Functionalities {

	private functionalities;

	constructor() {
		this.functionalities = db.define("functionalities", {
			id: {
				type: DataTypes.INTEGER,
				allowNull: false,
				autoIncrement: true,
				primaryKey: true
			},
			name: {
				type: DataTypes.STRING,
				allowNull: false
			},
			description: {
				type: DataTypes.STRING,
			},
			status: {
				type: DataTypes.INTEGER,
				defaultValue:0
			},
			created_at: {
				type: DataTypes.DATE,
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

	}

	public getFunctionalitiesModel() {
		return this.functionalities;
	}

	public async functionalityIsExist(id: number, callback: Function): Promise<any> {
		try {
			let check = false;
			let queryObject = { id: id,status:1};


			let functionalitiesData = await this.functionalities.findOne({
				where: queryObject
			})

			if (functionalitiesData !== null) {
				check = true;
			}
			return callback(check, null)

		} catch (error) {
			return callback(true, error)
		}
	}

	public async getFunctionalitiesList(callback: Function): Promise<any> {
		try {
			let check = false;
			
			let plantData = await this.functionalities.findAll({
				attributes: [
					['id',"value"],
					['name',"label"]
				],
				where:{status:1}
			});

			plantData = JSON.parse(JSON.stringify(plantData));
			
			if (plantData === null) {
				check = true;
			}
			return callback(check, plantData,"PLANT0041")

		} catch (error) {
			console.log(error);
			
			return callback(true, null,"PLANT0002")
		}
	}
}

export default new Functionalities();