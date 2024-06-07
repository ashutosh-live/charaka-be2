import { DataTypes, Op, Sequelize } from 'sequelize';
import db from '../helpers/databaseConfig';
import * as moment from 'moment';
import productModel from './productModel';



class productKPI {

    private productKpiLookup;
    private productKpi;
    public productEvalutionary;
    public productFormulationTrials;
    public sensoryEvaluationKpi;
    private productVariant;
    private productVersion: any;
    constructor() {
        this.productVersion = productModel.productVersion;
        this.productKpiLookup = db.define("user_product_kpi_lookup", {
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
            is_quantify: {
                type: DataTypes.TINYINT,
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
            timestamps: false,
            freezeTableName: true
        });


        this.productKpi = db.define("user_product_kpi", {
            id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            user_product_version_id: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            user_product_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            user_product_variant_id: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            user_product_kpi_lookup_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            kpi_level: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            kpi_value: {
                type: DataTypes.STRING,
                allowNull: false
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
            timestamps: false,
            freezeTableName: true
        });

        this.productEvalutionary = db.define('user_product_sensory_evaluation_kpi', {
            id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            user_product_id: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            sensory_evaluation_kpi_id: {
                // type: DataTypes.STRING(100),
                type: DataTypes.INTEGER,
                allowNull: true,
                // comment: 'This column will contain names of KPI like "creaminess" etc.'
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
        },{
            timestamps: false,
            freezeTableName: true
        })

        this.sensoryEvaluationKpi = db.define('sensory_evaluation_kpi', {
            id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            sensory_evaluation_kpi: {
                type: DataTypes.STRING(100),
                allowNull: true,
                // comment: 'This column will contain names of KPI like "creaminess" etc.'
            },
            description: {
                type: DataTypes.JSON,
                // allowNull: true
            },
            food_category_id: {
                type: DataTypes.INTEGER,
                allowNull: true,
              },
            low: {
                type: DataTypes.STRING(100),
                allowNull: true,
              },
              mid: {
                type: DataTypes.STRING(100),
                allowNull: true,
              },
              high: {
                type: DataTypes.STRING(100),
                allowNull: true,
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
        },{
            timestamps: false,
            freezeTableName: true
        })

        this.productVariant = db.define("user_product_variant", {
            id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            variant_name: {
                type: DataTypes.STRING,
                allowNull: true,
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
            timestamps: false,
            freezeTableName: true
        });


        this.productKpi.hasOne(this.productKpiLookup, {
            foreignKey: "id",
            sourceKey: "user_product_kpi_lookup_id",
            as: "productKPIDetails",
        });
        this.productKpiLookup.belongsTo(this.productKpi, { foreignKey: "id" });

        this.productEvalutionary.belongsTo(this.sensoryEvaluationKpi, { foreignKey: 'sensory_evaluation_kpi_id' });
        this.sensoryEvaluationKpi.hasMany(this.productEvalutionary, { foreignKey: 'sensory_evaluation_kpi_id' });


        // this.productVersion.belongsTo(this.productKpi, { foreignKey: "user_product_version_id", as: "productKPIVersion" });
        this.productKpi.hasOne(this.productVersion, {
            foreignKey: "id",
            sourceKey: "user_product_version_id",
            as: "productKPIVersion",
        });

        this.productKpi.hasOne(this.productVariant, {
            foreignKey: "id",
            sourceKey: "user_product_variant_id",
            as: "productKPIVariant",
        });
        this.productVariant.belongsTo(this.productKpi, { foreignKey: "id" });

        this.productFormulationTrials = db.define('user_product_sensory_trials', {
            id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            user_product_sensory_evaluation_kpi_id: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            user_product_formulation_id: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            sensory_evaluation_kpi_value: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            sensory_evaluation_kpi_user_id: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            sensory_evaluation_kpi_user_name: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            assessment_date: {
                type: DataTypes.DATE,
                allowNull: true,
            },
            user_product_formulation_test_result_id :{
                type: DataTypes.INTEGER,
                allowNull: true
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
        },{
            timestamps: false,
            freezeTableName: true
        })

    }

    public async getProductKPIListing(callback: Function): Promise<any> {
        try {
            let check = false;

            let productKPIListingData = await this.productKpiLookup.findAll();
            productKPIListingData = JSON.parse(JSON.stringify(productKPIListingData));

            if (productKPIListingData === null) {
                check = true;
            }
            return callback(check, productKPIListingData, "PRODUCT0101")

        } catch (error) {
            return callback(true, null, "GEN0004")
        }
    }

    public async getProductKPI(id: number, callback: Function): Promise<any> {
        try {
            let check = false;
            const productKPIData = await this.productKpi.findAll({
                include: [{
                    model: this.productKpiLookup,
                    as: 'productKPIDetails',
                    required: true,
                    attributes: ["name", "id", 'is_quantify'],
                },
                {
                    model: this.productVariant,
                    as: 'productKPIVariant',
                    required: false,
                    attributes: ["variant_name", "id"],
                },
                {
                    model: this.productVersion,
                    as: "productKPIVersion",
                    required: false,
                  },
            ],
                where: { user_product_id: id },
            });
            //   let productKPIData = JSON.parse(JSON.stringify(results));
            if (productKPIData === null) {
                check = true;
            }
            return callback(check, productKPIData, "PRODUCT00139")

        } catch (error) {
            console.log(error,"::::::::error");
            
            return callback(true, error, "GEN0004")
        }
    }

    public async saveVariants(variantNames: string[], userId: number,  callback: Function): Promise<void> {
        try {
            const variantIdMap = {};
    
            for (const name of variantNames) {
                if(name){
                    let variant = await this.productVariant.findOne({
                        where: { variant_name: name }
                    });
        
                    if (!variant) {
                        variant = await this.productVariant.create({
                            variant_name: name,
                            created_by: userId
                        });
                    }
        
                    variantIdMap[name] = variant.id;
                }
                }
                
    
            return callback(false, variantIdMap);
        } catch (error) {
            return callback(true, null);
        }
    }

    public async addProductKPI(kpiData: any, callback: Function): Promise<any> {
        try {
            let check = false;
            let productKPIData = await this.productKpi.bulkCreate(kpiData).then((data)=> data
            );
            productKPIData = JSON.parse(JSON.stringify(productKPIData));
            if (productKPIData === null) {
                check = true;
            }
            return callback(check, productKPIData, "PRODUCT00149")

        } catch (error) {
            console.error(error)
            return callback(true, null, "GEN0004")
        }
    }



    public async createSensoryEvaluation(data: any, callback: Function): Promise<any> {
        try {
            let check = false;
            let descriptiveData = await this.productEvalutionary.bulkCreate(data);
            descriptiveData = JSON.parse(JSON.stringify(descriptiveData));

            if (descriptiveData === null) {
                check = true;
            }
            return callback(check, descriptiveData, "PRODUCT0095")

        } catch (error) {
            console.log(error)
            return callback(true, null, "GEN0004")
        }
    }


    public async createFormulationTrials(data: any, callback: Function): Promise<any> {
        try {
            let check = false;
            let descriptiveData = await this.productFormulationTrials.bulkCreate(data);
            descriptiveData = JSON.parse(JSON.stringify(descriptiveData));

            if (descriptiveData === null) {
                check = true;
            }
            return callback(check, descriptiveData, "PRODUCT0095")

        } catch (error) {
            console.log(error)
            return callback(true, null, "GEN0004")
        }
    }

    public async getFormulationTrials(id: number, callback: Function): Promise<any> {
        try {
                 let check = false;
        //    const checkSensoryEvaluation = await this.productFormulationTrials.findAll({
        //         where: { user_product_formulation_id: id }
        //     })

        const [checkSensoryEvaluation] = await db.query(`SELECT f.id, f.user_product_sensory_evaluation_kpi_id,f.assessment_date, f.user_product_formulation_id, f.sensory_evaluation_kpi_value, f.sensory_evaluation_kpi_user_id, f.sensory_evaluation_kpi_user_name, f.updated_at, f.updated_by, f.created_by, f.created_at, u.first_name, u.last_name,s.sensory_evaluation_kpi FROM user_product_sensory_trials f LEFT JOIN users u ON f.sensory_evaluation_kpi_user_id = u.id
        LEFT JOIN sensory_evaluation_kpi s ON f.user_product_sensory_evaluation_kpi_id = s.id  where user_product_formulation_id = ${id}`);
        
                if(!checkSensoryEvaluation)
                {   check = true
                    return callback(check, null, "PRODUCT0104");
                }
                return callback(check, checkSensoryEvaluation, "PRODUCT00103")

        } catch (error) {
            console.log(error)
            return callback(true, error, "GEN0004")
        }
    }

    public async editFormulationTrials(sensoryEvaluationData: any, updatedBy: number, callback: Function): Promise<any> {
		try {
			let check = false;
          
      const dataPromise = sensoryEvaluationData.map(val => {
        return this.productFormulationTrials.update({
            user_product_sensory_evaluation_kpi_id: +val.user_product_sensory_evaluation_kpi_id,
            sensory_evaluation_kpi_value: val.sensory_evaluation_kpi_value,
            sensory_evaluation_kpi_user_id: val.sensory_evaluation_kpi_user_id,
            sensory_evaluation_kpi_user_name: val.sensory_evaluation_kpi_user_name,
            assessment_date:val.assessment_date,
            updated_by: updatedBy,
            updated_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
        }, {
          where: {id: val.id}
        })
      })
      
      let productSensoryEvaluationData = await Promise.all(dataPromise);
			productSensoryEvaluationData = JSON.parse(JSON.stringify(productSensoryEvaluationData));
			if (productSensoryEvaluationData === null) {
				check = true;
			}
			return callback(check, productSensoryEvaluationData, "PRODUCT0096")

		} catch (error) {
            console.log(error);
			return callback(true, null, "GEN0004")
		}
	}

    public async deleteFormulationTrial(
        ids: number[],
        callback: Function
      ): Promise<any> {
        try {
          let check = false;
         
         let checkData = await  this.productFormulationTrials.destroy({
            where: { 
                id: {
                    [Op.in]: ids
                }
            },
          });
          if (!checkData) {
            check = !checkData;
  
            return callback(check, null, "PRODUCT00108");
          }
          return callback(check, null, "PRODUCT00109");
        } catch (error) {
          return callback(true, null, "GEN0004");
        }
    }

    public async editProductKPI(kpiData: any, id: number, callback: Function): Promise<any> {
        try {
            let isFirstVariantUniqueToKPI:any;    
            let productKPIUpdate:any;
            let variant = null;
            for (const val of kpiData) {
                if(val.variantName && val.user_product_variant_id){
                    variant = await this.productVariant.findOne({
                        where: { id: val.user_product_variant_id}
                    });
                } else if(val.variantName && !(val.user_product_variant_id)){
                    
                    // Check if this variant is associated with other KPIs
                    const existingFirstVariant = await this.productVariant.findOne({
                        where: {variant_name: val.variantName}
                    });
                    if(existingFirstVariant){
                        isFirstVariantUniqueToKPI = await this.productKpi.count({
                            where: {
                                user_product_variant_id: existingFirstVariant.id ,
                                id: { [Op.ne]: val.id }, // Exclude the current KPI being updated
                                user_product_id:{ [Op.ne]: +val.user_product_id }
                            }
                        });
                        if (isFirstVariantUniqueToKPI=== 0) {
                            // Update the existing variant if it's unique to this KPI
                            await existingFirstVariant.update({ variant_name: val.variantName });
                            variant = existingFirstVariant;
                        }else {
                            // Create new variant if it doesn't exist
                            variant= await this.productVariant.create({
                                variant_name: val.variantName,
                                created_by: +id
                            });
                        }
                    }else {
                        // Create new variant if it doesn't exist
                        variant= await this.productVariant.create({
                            variant_name: val.variantName,
                            created_by: +id
                        });
                    }
                }                
                productKPIUpdate = await this.productKpi.update({
                    user_product_id: +val.user_product_id,
                    user_product_kpi_lookup_id: +val.user_product_kpi_lookup_id,
                    kpi_level: +val.kpi_level,
                    kpi_value: val.kpi_value,
                    user_product_variant_id: variant && Object.keys(variant).length > 0 ? variant.id : null,
                    updated_by: +id,
                    updatedAt: moment(new Date()).format("YYYY-MM-DD HH:mm:ss")
                }, {
                    where: { id: val.id }
                });
                variant = null;
            }
                return callback(false, productKPIUpdate, "PRODUCT00150")

        } catch (error) {
            console.error(error)
            return callback(true, null, "GEN0004")
        }
    }
    public async deleteProductKPI( ids: number[], id: number, callback: Function): Promise<any> {
        try {
         
            let check = false;
            let checkData = await  this.productKpi.destroy({
               where: { 
                   id: {
                       [Op.in]: ids
                   }
               },
             });
             if (!checkData) {
               check = !checkData;
     
               return callback(check, null, "PRODUCT00111");
             }
             return callback(check, null, "PRODUCT00110");

        } catch (error) {

            return callback(true, null, "GEN0004")
        }
    }
    public async getSensoryEvaluation(id: number, callback: Function): Promise<any> {
        try {
                 let check = false;
            //                 const checkSensoryEvaluation = await this.productEvalutionary.findAll({
            //     where: { user_product_id:id }
            // })


        const checkSensoryEvaluation = await this.productEvalutionary.findAll({
            where: { user_product_id: id },
            include: [{ model: this.sensoryEvaluationKpi }]
          });
          const sensory_evaluation_kpis = checkSensoryEvaluation.map(item => ({
            id:item.id,
            sensory_evaluation_kpi_id: item.sensory_evaluation_kpi.id,
            user_product_id: item.user_product_id,
            sensory_evaluation_kpi: item.sensory_evaluation_kpi.sensory_evaluation_kpi,
            low: item.sensory_evaluation_kpi.low,
            mid: item.sensory_evaluation_kpi.mid,
            high: item.sensory_evaluation_kpi.high,
          }));
                if(!checkSensoryEvaluation)
                {   check = true
                    return callback(check, null, "PRODUCT0104");
                }
                return callback(check, sensory_evaluation_kpis, "PRODUCT00103")

        } catch (error) {
            return callback(true, error, "GEN0004")
        }
    }

    public async editDefaultSensoryEvaluation( sensoryEvaluationData: Array<any>, callback: Function): Promise<any> {
        try {             
            const updatePromises = sensoryEvaluationData.map(val => {
                return this.sensoryEvaluationKpi.update({
                    low: val.low,
                    mid: val.mid,
                    high: val.high,
                    updated_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
                }, {
                    where: {
                        sensory_evaluation_kpi: val.sensory_evaluation_kpi,
                        // food_category_id: foodCategoryId
                    }
                });
            });
    
            let updatedSensoryEvaluationData = await Promise.all(updatePromises);
            updatedSensoryEvaluationData = JSON.parse(JSON.stringify(updatedSensoryEvaluationData));
            
            let check = false;
            if (updatedSensoryEvaluationData === null) {
                check = true;
            }
            
            return callback(check, updatedSensoryEvaluationData, "PRODUCT00106");
        } catch (error) {
            return callback(true, error, "GEN0004")
        }
    }

    public async getSensoryEvaluationKpi( callback: Function): Promise<any> {
        try {
                 let check = false;
           const checkSensoryEvaluation = await this.sensoryEvaluationKpi.findAll();
                if(!checkSensoryEvaluation)
                {   check = true
                    return callback(check, null, "PRODUCT0104");
                }
                return callback(check, checkSensoryEvaluation, "PRODUCT00103")

        } catch (error) {
            return callback(true, error, "GEN0004")
        }
    }

    // public async editSensoryEvaluation(senSoryData: any, id: number, callback: Function): Promise<any> {
    //     try {
    //         let check = false;
    //         const checkSensoryEvaluationExists = await this.productEvalutionary.findOne({
    //             where: { id },
    //         });
    //         if (!checkSensoryEvaluationExists) {
    //             check = !checkSensoryEvaluationExists;
    //             return callback(check, null, "PRODUCT0105");
    //         }
       
    //         let sensoryUpdate = await this.productEvalutionary.update(senSoryData, {
    //             where: {
    //                 id: id,
    //             }
    //         })
 
    //         sensoryUpdate = JSON.parse(JSON.stringify(sensoryUpdate));
    //         if (sensoryUpdate === null) {
    //             check = true;
    //         }
    //         return callback(check, sensoryUpdate, "PRODUCT00106")
    
    //     } catch (error) {
    //            console.log(error)
    //         return callback(true, null, "GEN0004")
    //     }
    // }


    public async editSensoryEvaluation(sensoryEvaluationData: any, updatedBy: number, callback: Function): Promise<any> {
		try {
			let check = false;
      const dataPromise = sensoryEvaluationData.map(val => {
        return this.productEvalutionary.update({
            user_product_id: +val.user_product_id,
            sensory_evaluation_kpi_id: val.sensory_evaluation_kpi_id,
            updated_by: updatedBy,
            updated_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
        }, {
          where: {id: val.id}
        })
      })
      let productSensoryEvaluationData = await Promise.all(dataPromise);
			productSensoryEvaluationData = JSON.parse(JSON.stringify(productSensoryEvaluationData));
			if (productSensoryEvaluationData === null) {
				check = true;
			}
			return callback(check, productSensoryEvaluationData, "PRODUCT0096")

		} catch (error) {

			return callback(true, null, "GEN0004")
		}
	}
    

    public async deleteUserSensoryEvaluation(
        ids: number[],
        callback: Function
      ): Promise<any> {
        try {
          let check = false;
         
         let checkData = await  this.productEvalutionary.destroy({
            where: { 
                id: {
                    [Op.in]: ids
                }
            },
          });
          if (!checkData) {
            check = !checkData;
  
            return callback(check, null, "PRODUCT00108");
          }
          return callback(check, null, "PRODUCT00107");
        } catch (error) {
          return callback(true, null, "GEN0004");
        }
    }

    public async getVariants( productId:number, callback: Function): Promise<any> {
        try {
            let check = false;
            let kpisOfProduct = await this.productKpi.findAll({
                where :{
                    user_product_id : productId
                }
            })
            
            let varientsIds = kpisOfProduct.map(x => x.user_product_variant_id)
            // Create a Set to store unique IDs
            const uniqueIdsSet = new Set(varientsIds);

            // Convert the Set back to an array
            const uniqueVarientsIdsArray = Array.from(uniqueIdsSet);

            let variantListingData = await this.productVariant.findAll({
                where: {
                    id :{
                        [Op.in] : uniqueVarientsIdsArray
                    }    
                }    
            }).catch(err => console.log(err));
                
            //variantListingData = JSON.parse(JSON.stringify(variantListingData));

            if (variantListingData === null) {
                check = true;
            }
            return callback(check, variantListingData, "PRODUCT00151")

        } catch (error) {
            console.error(error)
            return callback(true, null, "GEN0004")
        }
    }

    public async getVariantKpis( productId: number, variantId: number, callback: Function): Promise<any> {
        try {
            let check = false;
            let productKPIData = await this.productKpi.findAll({
                include: [{
                    model: this.productKpiLookup,
                    as: 'productKPIDetails',
                    required: true,
                    attributes: ["name", "id", 'is_quantify'],
                }],
                where: { user_product_variant_id: variantId,
                user_product_id : productId},
            });
             //productKPIData = JSON.parse(JSON.stringify(productKPIData));
            if (productKPIData === null) {
                check = true;
            }
            return callback(check, productKPIData, "PRODUCT00152")
        } catch (error) {
            return callback(true, null, "GEN0004")
        }
    }
}


export default new productKPI();
