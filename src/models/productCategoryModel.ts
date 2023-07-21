import { DataTypes, Op,Sequelize } from 'sequelize';
import db from '../helpers/databaseConfig';

class productCategory {

	private productCategory;
	private users;
	private company;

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
			company_id: {
				type: DataTypes.INTEGER,
				allowNull: true,
			},
		}, {
				timestamps: false
		});

		this.company = db.define("company", {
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
				allowNull: false,
				defaultValue: 1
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
			product_categories:{
				type: DataTypes.STRING
			  }
		}, {
				timestamps: false,
				freezeTableName: true,
		});

		this.users.belongsTo(this.company, { foreignKey: "company_id" });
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

	public async getProductCategoriesList(userId: string, callback: Function): Promise<any> {
		try {
			let check = false;
			let productCategoriesData;
			let userAuthorisedCategories;
			let userObj = await this.users.findOne({
				attributes: [
					"company_id"
				  ],
				where :{
					id : userId
				}
			});
			let companyId = userObj.company_id;
			if(userObj.company_id){
				userAuthorisedCategories = await this.company.findOne({
					attributes: [
						"product_categories"
					  ],
					where :{
						id : companyId
					}
				})
			}
			if(userAuthorisedCategories){
				userAuthorisedCategories = userAuthorisedCategories.product_categories.split(",");
				 productCategoriesData = await this.productCategory.findAll({
					where : {
						id : {
							[Op.in]: userAuthorisedCategories
						}
					}
				});
			}else{
				productCategoriesData = await this.productCategory.findAll();
			}

			productCategoriesData = JSON.parse(JSON.stringify(productCategoriesData));

			if (productCategoriesData === null) {
				check = true;
			}
			return callback(check, productCategoriesData, "PRODUCT0011")

		} catch (error) {

			return callback(true, null, "GEN0004")
		}
	}

}



export default new productCategory();