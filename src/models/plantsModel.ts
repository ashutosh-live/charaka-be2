import { DataTypes, Op,Sequelize } from 'sequelize';
import db from '../helpers/databaseConfig';
import { AddPlant } from '../interface/plant';
import foodCategoryModel from './foodCategoryModel';

class FoodCategory {

	private plants;

	constructor() {
		this.plants = db.define("plants", {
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
			scientific_name: {
				type: DataTypes.STRING,
				allowNull: false
			},
			part_of_the_plant: {
				type: DataTypes.STRING,
			},
			species: {
				type: DataTypes.STRING,
			},
			image_link: {
				type: DataTypes.TEXT,
			},
			genus: {
				type: DataTypes.STRING,
			},
			family: {
				type: DataTypes.STRING,
			},
			edible_rating: {
				type: DataTypes.STRING,
			},
			description: {
				type: DataTypes.STRING,
			},
			edible_parts: {
				type: DataTypes.STRING,
			},
			source_database: {
				type: DataTypes.STRING,
			},
			source_database_id: {
				type: DataTypes.STRING,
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

	}


	public async addPlants(plantSet:AddPlant, callback: Function): Promise<any> {
		try {
			let error = true;

			let dbSet = {
				name: plantSet.commonName,
				scientific_name: plantSet.scientificName,
				family: plantSet.family,
				foodSubGroup: plantSet.foodSubGroup,
				enable_rating: plantSet.enableRating,
				enable_parts: plantSet.enableParts,
				use: plantSet.use,
				source_database: plantSet.sourceDatabase,
				description: plantSet.description,
				status: plantSet.status,
				created_by: plantSet.createdBy,
				created_at: plantSet.createdAt
			}

			let plantData = await this.plants.create(dbSet);

			if (plantData.id) {
				foodCategoryModel.plantMapWithFoodCat({ plantId: plantData.id, foodCategoryId: plantSet.foodCategoryId,  createdBy: plantSet.createdBy,createdAt: plantSet.createdAt}, function (err, code) {

					if (!err) {
						error = false;
					}
					return callback(error);
				})
			}else{
				return callback(error)

			}

		} catch (error) {
			
			return callback(true, error)
		}
	}
}

export default new FoodCategory();