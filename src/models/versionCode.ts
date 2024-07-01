import { DataTypes, Op,Sequelize } from 'sequelize';
import db from '../helpers/databaseConfig';
import {createLog} from "./loggerModel"
import responseCode from "../helpers/response";
import productCategoryModel from "src/models/productCategoryModel";

class versionCode {

	private lookupProductCategory;
  private lookupProductCategoryMap;
  private lookupProductVarient;
  private lookupProductFlavor;
  private lookupProductVersion;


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
				timestamps: false,
        freezeTableName:true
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
				timestamps: false,
        freezeTableName:true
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

    this.lookupProductVersion = db.define("lookup_product_version", {
      id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      lookup_product_version_name: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },
      lookup_product_version_code: {
        type: DataTypes.STRING(8),
        allowNull: false,
      },
      food_category_id: {
        type: DataTypes.BIGINT,
        allowNull: false,
      },
      status: {
        type: DataTypes.TINYINT,
        allowNull: false,
        defaultValue: 1,
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      created_by: {
        type: DataTypes.BIGINT,
        allowNull: true,
        defaultValue: null,
      },
      updated_by: {
        type: DataTypes.BIGINT,
        allowNull: true,
        defaultValue: null,
      }
    }, {
      timestamps: false,
      freezeTableName: true,
    });

    this.lookupProductFlavor.belongsTo(this.lookupProductVarient, { as: 'productFlavorVarient', foreignKey: "lookup_product_varient_id", sourceKey: 'id' });
    this.lookupProductVarient.belongsTo(this.lookupProductCategory, { as: 'varientCategory', foreignKey: "lookup_product_category_id", sourceKey: 'id' });
    this.lookupProductCategory.belongsTo(this.lookupProductCategoryMap, { as: 'varientCategoryMap', foreignKey: 'lookup_product_category_id' });
    this.lookupProductCategoryMap.belongsTo(this.lookupProductVersion, { as: 'productVersion', foreignKey: 'food_category_id', sourceKey: 'id' });
  }
  
  public async getVersionCodeList(callback: Function): Promise<any> {
    try {
      let check = false;

      let versionCodeData = await this.lookupProductFlavor.findAll({
        attributes: [ "flavor_name", "flavor_code", "id" ],
        include: [{
					model: this.lookupProductVarient,
					as:"productFlavorVarient",
					attributes:["varient_name","varient_code", "id"],
					required:false,
          include: [{
            model: this.lookupProductCategory,
            as:"varientCategory",
            attributes:["product_category_name","product_category_code","id"],
            required:false,
            include: [{
              model: this.lookupProductCategoryMap,
              as:"varientCategoryMap",
              attributes:["product_category_id","food_category_id","lookup_product_category_id"],
              required:false,
              on: {
                [Op.and]: [
                 Sequelize.where(Sequelize.col("productFlavorVarient->varientCategory.id"), "=", Sequelize.col("productFlavorVarient->varientCategory->varientCategoryMap.lookup_product_category_id")),
                ]
              },
              include: [{
                model: this.lookupProductVersion,
                as: "productVersion",
                attributes: ["lookup_product_version_name", "lookup_product_version_code", "id"],
                required: false,
                on: {
                  [Op.and]: [
                    Sequelize.where(
                      Sequelize.col("productFlavorVarient->varientCategory->varientCategoryMap.food_category_id"),
                      "=",
                      Sequelize.col("productFlavorVarient->varientCategory->varientCategoryMap->productVersion.food_category_id")
                    ),
                  ]
                }
              }]
            }],
          }],
				}],
      });

      versionCodeData = JSON.parse(JSON.stringify(versionCodeData));

      if (versionCodeData === null) {
        check = true;
        return callback(check, "VER0004",versionCodeData);
      }else{
        let data = [];
        versionCodeData.length && versionCodeData.forEach((dataSet: any) => {
          let tempData: { [k: string]: any } = {};
          tempData.flavor_name = dataSet.flavor_name;
          tempData.flavor_id = dataSet.id;
          tempData.flavor_code = dataSet.flavor_code;

          if(dataSet.productFlavorVarient){
            tempData.varient_name = dataSet.productFlavorVarient.varient_name;
            tempData.varient_id = dataSet.productFlavorVarient.id;
            tempData.varient_code = dataSet.productFlavorVarient.varient_code;
            if(dataSet.productFlavorVarient.varientCategory ){
              tempData.product_category_name = dataSet.productFlavorVarient.varientCategory.product_category_name;
              tempData.product_category_code = dataSet.productFlavorVarient.varientCategory.product_category_code;
              tempData.product_team_category_id = dataSet.productFlavorVarient.varientCategory.id;
              if(dataSet.productFlavorVarient.varientCategory.varientCategoryMap ){
                tempData.product_category_id = dataSet.productFlavorVarient.varientCategory.varientCategoryMap.product_category_id;
                tempData.food_category_id = dataSet.productFlavorVarient.varientCategory.varientCategoryMap.food_category_id;
                if(dataSet.productFlavorVarient.varientCategory.varientCategoryMap.productVersion)
                  tempData.version_name = dataSet.productFlavorVarient.varientCategory.varientCategoryMap.productVersion?.lookup_product_version_name
                  tempData.version_code = dataSet.productFlavorVarient.varientCategory.varientCategoryMap.productVersion?.lookup_product_version_code || 0
              }
            }
          }
          data.push(tempData);
        });
        return callback(check, "VER0003", data);
      }
      

      
    } catch (error) {
      console.log(error);
      createLog(error, "getStatusList", null, "additivesModel");

      return callback(true, "VER0004", null);
    }
  }
}


export default new versionCode();