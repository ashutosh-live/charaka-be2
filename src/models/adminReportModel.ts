import { DataTypes, Op,Sequelize } from 'sequelize';
import db from '../helpers/databaseConfig';

class adminReport {

	private adminReport;

	constructor() {
		this.adminReport = db.define("admin_report", {
      id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      total_no_of_plants: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      total_no_of_data_points_in_all_plants: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      total_no_of_plants_with_10_basic_data_points: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      total_no_of_functionality: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      total_no_of_preparation: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      total_no_of_lab_validated_samples: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      total_no_of_data_points_lab_validated_sample: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      total_no_of_additives: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      total_no_of_data_points_in_all_additives: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      total_no_of_replacement: {
        type: DataTypes.INTEGER,
        allowNull: true,
      }, 
      total_no_of_products: {
        type: DataTypes.INTEGER,
        allowNull: true,
      }, 
      total_no_of_formulations: {
        type: DataTypes.INTEGER,
        allowNull: true,
      }, 
      total_no_of_ingredients: {
        type: DataTypes.INTEGER,
        allowNull: true,
      }, 
      total_no_of_product_replacements: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },    
      total_no_of_animal_base_upi: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },    
      total_no_of_data_points_animal_base_upi: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },                
      total_no_of_animal_base_replacements_upi: {
        type: DataTypes.INTEGER,
        allowNull: true,
      }, 
      total_no_of_ultraprocessed_ingredients: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },    
      total_no_of_data_points_ultraprocessed_ingredients: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },                
      total_no_of_ultraprocessed_with_replacements: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },  
      total_no_of_animal_based_ingredients: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },    
      total_no_of_data_points_animal_based_ingredients: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },                
      total_no_of_animal_based_with_replacements: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },  
      total_no_of_genes: {
        type: DataTypes.STRING,
        allowNull: true,
      },                
      total_no_of_proteins: {
        type: DataTypes.STRING,
        allowNull: true,
      },                      
      total_no_of_atcc_data: {
        type: DataTypes.INTEGER,
        allowNull: true,
      }, 
      total_no_of_data_points_atcc: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },       
      total_no_of_addgene_data: {
        type: DataTypes.INTEGER,
        allowNull: true,
      }, 
      total_no_of_data_points_addgene: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },       
      total_no_of_snapgene_data: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },                            
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        type: DataTypes.DATE,
      },
		}, {
				timestamps: false
		});


	}
  public async findLastData(userCondition, callback: Function): Promise<any> {
    
    let adminData=  await this.adminReport.findOne(
      {  where: { status: 1},
         order: [ [ 'created_at', 'DESC' ]],
    }).catch(err => console.log(err));
    adminData = JSON.parse(JSON.stringify(adminData));
    return callback(false, adminData, "ADMiN0028");
  }
}


export default new adminReport();