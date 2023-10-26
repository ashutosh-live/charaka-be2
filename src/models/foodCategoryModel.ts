import { DataTypes, Op,Sequelize } from 'sequelize';
import db from '../helpers/databaseConfig';
import { PlantMapWithFoodCat } from '../interface/plant';
import { AdditivesMapWithFoodCat } from '../interface/additives';

class FoodCategory {

	private foodCategory;
	private plantsFoodCategories;
	private additivesFoodCategories;

	constructor() {
		this.foodCategory = db.define("food_categories", {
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

		this.plantsFoodCategories = db.define("plants_food_categories", {
			id: {
				type: DataTypes.INTEGER,
				allowNull: false,
				autoIncrement: true,
				primaryKey: true
			},
			plant_id: {
				type: DataTypes.INTEGER,
				allowNull: false
			},
			food_category_id: {
				type: DataTypes.INTEGER,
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

		this.additivesFoodCategories = db.define("additives_food_categories", {
			id: {
				type: DataTypes.INTEGER,
				allowNull: false,
				autoIncrement: true,
				primaryKey: true
			},
			additive_id: {
				type: DataTypes.INTEGER,
				allowNull: false
			},
			food_category_id: {
				type: DataTypes.INTEGER,
			},
			status: {
				type: DataTypes.INTEGER,
				allowNull: false,
				defaultValue: 0
			},
			created_at: {
				type: DataTypes.DATE,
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

	public async foodCategoryIsExist(id: number, callback: Function): Promise<any> {
		try {
			let check = false;
			let queryObject = { id: id ,status:1};


			let categoryData = await this.foodCategory.findOne({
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

	public async plantMapWithFoodCat(data: PlantMapWithFoodCat, callback: Function) : Promise<any>{
		try {
			let error = true;
			let foodCategoryExist = await this.foodCategory.findOne({where: {id:data.foodCategoryId, status:1} });

			if(foodCategoryExist === null){
				return callback(error,'VAL0007')
			}


			const mapId = await this.plantsFoodCategories.create({plant_id:data.plantId,food_category_id:data.foodCategoryId, status:1,created_by: data.createdBy});

			if(mapId.id){
				error = false;	
			}
			return callback(error,null);

		} catch (error) {
			
			return callback(true,error)
		}
	}


	public async additivesMapWithFoodCat(data: AdditivesMapWithFoodCat, callback: Function) : Promise<any>{
		try {
			let error = true;
			let foodCategoryExist = await this.foodCategory.findOne({where: {id:data.foodCategoryId, status:1} });

			if(foodCategoryExist === null){
				return callback(error,'VAL0007')
			}


			const mapId = await this.additivesFoodCategories.create({additive_id:data.additivesId,food_category_id:data.foodCategoryId,status:1,created_by: data.createdBy,created_at: data.createdAt});

			if(mapId.id){
				error = false;	
			}
			return callback(error,null);

		} catch (error) {
			
			return callback(true,error)
		}
	}

	public async getFoodCategoriesList(callback: Function): Promise<any> {
		try {
			let check = false;

			let foodCategoriesData = await this.foodCategory.findAll({where:{status:1}});
			foodCategoriesData = JSON.parse(JSON.stringify(foodCategoriesData));
			if (foodCategoriesData === null) {
				check = true;
			}
			return callback(check, foodCategoriesData, "PRODUCT0011")
		} catch (error) {
			return callback(true, null, "GEN0004")
		}
	}
}

export default new FoodCategory();