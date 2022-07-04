import { DataTypes, Op,Sequelize } from 'sequelize';
import db from '../helpers/databaseConfig';

class productCategory {

	private productCategory;

	constructor() {
		this.productCategory = db.define("product_categories", {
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
				defaultValue:0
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

	public async productCategoryIdIsExist(id: number, callback: Function): Promise<any> {
		try {
			let check = false;
			let queryObject = { id: id,status:1};


			let productCategoryData = await this.productCategory.findOne({
				where: queryObject
			})

			if (productCategoryData !== null) {
				check = true;
			}
			return callback(check, null)

		} catch (error) {
			return callback(true, error)
		}
	}

	public async getProductCategoriesList(callback: Function): Promise<any> {
		try {
			let check = false;

			let productCategoriesData = await this.productCategory.findAll();

			productCategoriesData = JSON.parse(JSON.stringify(productCategoriesData));

			if (productCategoriesData === null) {
				check = true;
			}
			return callback(check, productCategoriesData, "PRODUCT0011")

		} catch (error) {

			return callback(true, null, "GEN0004")
		}
	}

	public getProductCategoryModel() {
		return this.productCategory;
	}
}



export default new productCategory();