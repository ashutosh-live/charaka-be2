import { DataTypes, Op,Sequelize } from 'sequelize';
import db from '../helpers/databaseConfig';
import productCategoryModel from "src/models/productCategoryModel";

class versionCode {

	private lookupProductCategory;
  private lookupProductCategoryMap;
  private lookupProductVarient;
  private lookupProductFlavor;


	constructor() {
		this.lookupProductCategory = db.define("lookup_product_category", {
      id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      product_category_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      product_category_code: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      created_by: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      updated_at: {
        type: DataTypes.DATE,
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

    this.lookupProductCategoryMap = db.define("lookup_product_category_map", {
      id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      lookup_product_category_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      food_category_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      product_category_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },      
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      created_by: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      updated_at: {
        type: DataTypes.DATE,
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
		this.lookupProductCategoryMap = db.define("lookup_product_category_map", {
      id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      lookup_product_category_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      food_category_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      product_category_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },      
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      created_by: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      updated_at: {
        type: DataTypes.DATE,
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

    this.lookupProductVarient = db.define("lookup_product_varient", {
      id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      varient_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      varient_code: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      lookup_product_category_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },            
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      created_by: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      updated_at: {
        type: DataTypes.DATE,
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


    this.lookupProductFlavor = db.define("lookup_product_flavor", {
      id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      flavor_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      flavor_code: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      lookup_product_varient_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },            
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      created_by: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      updated_at: {
        type: DataTypes.DATE,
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
    this.lookupProductFlavor.belongsTo(this.lookupProductVarient, { as: 'productFlavorVarient', foreignKey: "lookup_product_varient_id", sourceKey: 'id' });
    this.lookupProductVarient.belongsTo(this.lookupProductCategory, { as: 'VarientCategory', foreignKey: "lookup_product_category_id", sourceKey: 'id' });
    this.lookupProductCategoryMap.belongsTo(this.lookupProductCategory, { as: 'VarientCategory', foreignKey: "lookup_product_category_id", sourceKey: 'id' });
    productCategoryModel.

  }
  
  public async findLAllVarientDetails(userCondition, callback: Function): Promise<any> {
    
    let adminData=  await this.adminReport.findOne(
      {  where: { status: 1},
         order: [ [ 'created_at', 'DESC' ]],
    }).catch(err => console.log(err));
    adminData = JSON.parse(JSON.stringify(adminData));
    return callback(false, adminData, "ADMiN0028");
  }
}


export default new adminReport();