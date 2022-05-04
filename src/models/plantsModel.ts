import { DataTypes, Op,Sequelize } from 'sequelize';
import db from '../helpers/databaseConfig';
import { AddPlant, UpdatePlant } from '../interface/plant';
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
				part_of_the_plant: plantSet.partOfThePlant,
				species: plantSet.species,
				genus: plantSet.genus,
				family: plantSet.family,
				edible_rating: plantSet.edibleRating,
				description: plantSet.description,
				edible_parts: plantSet.edibleParts,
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
					return callback(error,plantData.id);
				})
			}else{
				return callback(error,null)

			}

		} catch (error) {
			
			return callback(true, error)
		}
	}

	public async updatePlants(plantSet:UpdatePlant, callback: Function): Promise<any> {
		try {
			let error = false;

			
			let dbSet: { [k: string]: any } = {
				updated_at:plantSet.updatedAt,
				updated_by:plantSet.updatedBy
			}

			if(plantSet.commonName){
				dbSet.name = plantSet.commonName; 
			}

			if(plantSet.scientificName){
				dbSet.scientific_name = plantSet.scientificName; 
			}

			if(plantSet.partOfThePlant){
				dbSet.part_of_the_plant = plantSet.partOfThePlant; 
			}

			if(plantSet.species){
				dbSet.species = plantSet.species; 
			}

			if(plantSet.genus){
				dbSet.genus = plantSet.genus; 
			}

			if(plantSet.family){
				dbSet.family = plantSet.family; 
			}

			if(plantSet.edibleRating){
				dbSet.edible_rating = plantSet.edibleRating; 
			}

			if(plantSet.edibleParts){
				dbSet.edible_parts = plantSet.edibleParts; 
			}

			if(plantSet.status){
				dbSet.status = plantSet.status; 
			}
			
			await this.plants.update(dbSet, {
				where: {
					id: plantSet.plantId
				}
			});

			
			return callback(error,plantSet.plantId);

		} catch (error) {
			console.log(error);

			return callback(true, error)
		}
	}

	public async getPlantDetail(plantId: number, callback: Function): Promise<any> {
		try {
			let check = false;
			
			let plantData = await this.plants.findOne({
				where: { id: plantId }
			});

			plantData = JSON.parse(JSON.stringify(plantData));
			
			if (plantData === null) {
				check = true;
			}
			return callback(check, plantData,"PLANT0004")

		} catch (error) {
			console.log(error);
			
			return callback(true, null,"GEN0004")
		}
	}

	public async getPlantList(callback: Function): Promise<any> {
		try {
			let check = false;
			
			let plantsData = await this.plants.findAll();

			plantsData = JSON.parse(JSON.stringify(plantsData));
			
			if (plantsData === null) {
				check = true;
			}
			return callback(check, plantsData,"PLANT0005")

		} catch (error) {
			
			return callback(true, null,"GEN0004")
		}
	}
}

export default new FoodCategory();