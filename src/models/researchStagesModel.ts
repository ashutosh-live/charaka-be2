import { DataTypes, Op,Sequelize } from 'sequelize';
import db from '../helpers/databaseConfig';

class ResearchStages {

	private researchStages;

	constructor() {
		this.researchStages = db.define("research_stages", {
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
			status: {
				type: DataTypes.INTEGER,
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

	}

	public async researchStageIdIsExist(id: number, callback: Function): Promise<any> {
		try {
			let check = false;
			let queryObject = { id: id ,status:1};


			let categoryData = await this.researchStages.findOne({
				where: queryObject
			})

			if (categoryData !== null) {
				check = true;
			}
			return callback(check, null)

		} catch (error) {
			return callback(true, error)
		}
	}
}

export default new ResearchStages();