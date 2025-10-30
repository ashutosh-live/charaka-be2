import { DataTypes, Op,Sequelize } from 'sequelize';
import db from '../helpers/databaseConfig';

class AiSearchLogModel{
	
	public searchLog;

	constructor() {
		this.searchLog = db.define("ai_search_log", {
			id:{
				type: DataTypes.INTEGER,
				allowNull: false,
				autoIncrement:true,
				primaryKey: true
			},
			search_term:{
				type: DataTypes.STRING,
				allowNull: false,
			},
			question:{
				type: DataTypes.STRING,
				allowNull: false,
			},
			answer:{
				type: DataTypes.STRING,
				allowNull: false,
			},
			module:{
				type: DataTypes.STRING,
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
		
	}

}

export default new AiSearchLogModel();