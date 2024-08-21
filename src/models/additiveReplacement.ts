
import { DataTypes, INTEGER, Op, Sequelize } from "sequelize";
import db from "../helpers/databaseConfig";
import { createLog } from "./loggerModel";
import * as _ from "lodash";
import { Request, Response } from "express";
import { REPLACEMENT_FUNCTIONALITY_PROPERTIES } from "../helpers/additiveGroupMapping";
import additivesModel from "./additivesModel";
import plantModel from "./plantsModel";
import { REWORK_PENDING_STATUS, COMPLETED_STATUS, PRIMARY_REPLACEMENT_TYPE, SECONDARY_REPLACEMENT_TYPE, PRIMARY_REPLACEMENT_TYPE_LABEL, SECONDARY_REPLACEMENT_TYPE_LABEL, IS_ACTIVE } from "../helpers/constant"


class AdditiveReplacement {
  private additiveReplacementGroup;
  private additiveReplacementGroupDetails;
  private additiveReplacementGroupLogs;
  private additiveReplacementGroupLogsFiles;
  private plants;
  private plantsExtraction;
  private additiveReplacementLogTags;
  private additiveGroupReplacementProperties;
  private additiveReplacementTags;
  private additivesReplacements;
  private additivesReplacementGroupCategory;
  private foodCategory;
  private productCategory;
  private status;
  private additives;
  private forms;
  private plantParts;
  private functionalities;
  public additivesReplacementsComments;
  private users;

    constructor() {

        this.additiveReplacementGroup = db.define(
            "additives_group_replacement",
            {
                id: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                    autoIncrement: true,
                    primaryKey: true,
                },
                group_name: {
                    type: DataTypes.STRING,
                    allowNull: false,
                },
                additive_id: {
                    type: DataTypes.INTEGER,
                },
                is_approved: {
                    type: DataTypes.INTEGER,
                    defaultValue: 0,
                },
                updated_at: {
                    type: DataTypes.DATE,
                },
                created_by: {
                    type: DataTypes.INTEGER,
                },
                updated_by: {
                    type: DataTypes.INTEGER,
                },
                created_at: {
                    type: DataTypes.DATE,
                    allowNull: false,
                    defaultValue: DataTypes.NOW,
                },
            },
            {
                timestamps: false,
                freezeTableName: true,
            }
        );


    this.additiveReplacementTags = db.define(
        "additives_replacements_tag",
        {
          id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
          },
          additive_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
          additives_plant_replacement_id: {
            type: DataTypes.INTEGER,
          },
          additives_group_replacement_id: {
            type: DataTypes.INTEGER,
          },
          product_category: {
            type: DataTypes.INTEGER,
          },
          food_category: {
            type: DataTypes.INTEGER,
          },
          comment: {
            type: DataTypes.TEXT,
          },
          replacement_type: {
            type: DataTypes.INTEGER,
          },
          replacement_status: {
            type: DataTypes.INTEGER,
          },
          updated_at: {
            type: DataTypes.DATE,
          },
          created_by: {
            type: DataTypes.INTEGER,
          },
          updated_by: {
            type: DataTypes.INTEGER,
          },
          created_at: {
            type: DataTypes.DATE,
          },
        },
        {
          timestamps: false,
          freezeTableName: true,
        }
      );

        this.additiveReplacementGroupDetails = db.define(
            "additives_group_replacement_plants",
            {
                id: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                    autoIncrement: true,
                    primaryKey: true,
                },
                additives_group_replacement_id: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                },
                additives_plant_replacement_id: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                },
                plant_extraction_id: {
                    type: DataTypes.INTEGER,
                },
                plant_functionality_id: {
                    type: DataTypes.INTEGER,
                },
                percentage: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                },
                updated_at: {
                    type: DataTypes.DATE,
                },
                created_by: {
                    type: DataTypes.INTEGER,
                },
                updated_by: {
                    type: DataTypes.INTEGER,
                },
                created_at: {
                    type: DataTypes.DATE,
                },
            },
            {
                timestamps: false,
                freezeTableName: true,
            }
        );

        this.additiveReplacementGroupLogs = db.define(
            "additives_group_replacement_logs",
            {
                id: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                    autoIncrement: true,
                    primaryKey: true,
                },
                additive_id: {
                    type: DataTypes.INTEGER,
                },
                additive_replacement_group_id: {
                    type: DataTypes.INTEGER,
                },
                comment: {
                    type: DataTypes.TEXT,
                },
                status: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                    defaultValue: 1,
                },
                created_by: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                },
                created_at: {
                    type: DataTypes.DATE,
                    allowNull: false,
                    defaultValue: DataTypes.NOW,
                },
                updated_by: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                },
                updated_at: {
                    type: DataTypes.DATE,
                    defaultValue: DataTypes.NOW,
                },
            },
            {
                timestamps: false,
                freezeTableName: true,
            }
        );

        this.additiveReplacementGroupLogsFiles = db.define(
            "additives_group_replacement_log_files",
            {
                id: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                    autoIncrement: true,
                    primaryKey: true,
                },
                additive_replacement_group_log_id: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                },
                file: {
                    type: DataTypes.STRING,
                },
                status: {
                    type: DataTypes.INTEGER,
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
                },
            },
            {
                timestamps: false,
            }
        );

        this.plants = db.define(
            "plants",
            {
                id: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                    autoIncrement: true,
                    primaryKey: true,
                },
                name: {
                    type: DataTypes.STRING,
                    allowNull: false,
                },
                scientific_name: {
                    type: DataTypes.STRING,
                },
                family: {
                    type: DataTypes.STRING,
                },
                edible_use: {
                    type: DataTypes.STRING,
                },
                edible_parts: {
                    type: DataTypes.STRING,
                },
                remarks: {
                    type: DataTypes.STRING,
                },
                comment: {
                    type: DataTypes.STRING,
                },
                source_database: {
                    type: DataTypes.NUMBER,
                },
                status: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                    defaultValue: 1,
                },
                geo_area: {
                    type: DataTypes.STRING,
                },
                is_original: {
                    type: DataTypes.INTEGER,
                    allowNull: true,
                },
                created_at: {
                    type: DataTypes.DATE,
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
            },
            {
                timestamps: false,
            }
        );

        this.plantsExtraction = db.define(
            "plants_extraction",
            {
                id: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                    autoIncrement: true,
                    primaryKey: true,
                },
                plant_id: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                },
                plant_part_id: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                },
                plant_sub_part_id: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                },
                form_id: {
                    type: DataTypes.INTEGER,
                    defaultValue: 0,
                    allowNull: false,
                },
                preparation: {
                    type: DataTypes.STRING,
                },
                source_link: {
                  type: DataTypes.STRING,
                },
                status: {
                    type: DataTypes.INTEGER,
                },
                created_at: {
                    type: DataTypes.DATE,
                    defaultValue: DataTypes.NOW,
                },
                created_by: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                },
                updated_at: {
                    type: DataTypes.DATE,
                    defaultValue: DataTypes.NOW,
                },
                updated_by: {
                    type: DataTypes.INTEGER,
                },
            },
            {
                timestamps: false,
            }
        );

        this.additivesReplacements = db.define(
            "additives_plant_replacements",
            {
              id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
              },
              plant_extraction_id: {
                type: DataTypes.INTEGER,
              },
              additive_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
              },
              plant_functionality_id: {
                type: DataTypes.INTEGER,
              },
              comment: {
                type: DataTypes.STRING,
              },
              replacement_type: {
                type: DataTypes.INTEGER,
              },
              replacement_status: {
                type: DataTypes.INTEGER,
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
              updated_by: {
                type: DataTypes.INTEGER,
              },
            },
            {
              timestamps: false,
              freezeTableName: true
            }
          );
      
        this.additiveReplacementLogTags = db.define(
            "additives_group_replacement_tags",
            {
                id: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                    autoIncrement: true,
                    primaryKey: true,
                },
                additives_group_replacement_id: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                },
                tag: {
                    type: DataTypes.STRING,
                },
                status: {
                    type: DataTypes.INTEGER,
                },
                updated_at: {
                    type: DataTypes.DATE,
                },
                created_at: {
                    type: DataTypes.DATE,
                },
            },
            {
                timestamps: false,
                freezeTableName: true,
            }
        );

        this.additiveGroupReplacementProperties = db.define(
            "additives_group_replacement_properties",
            {
                id: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                    autoIncrement: true,
                    primaryKey: true,
                },
                additives_group_replacement_id: {
                    type: DataTypes.INTEGER,
                },
                melting_freezing_point: {
                    type: DataTypes.STRING,
                },
                ph_maximum_concentration: {
                    type: DataTypes.STRING,
                },
                emulsion_stability: {
                    type: DataTypes.DECIMAL,
                },
                emulsion_ability: {
                    type: DataTypes.DECIMAL,
                },
                hlb: {
                    type: DataTypes.NUMBER,
                },
                zeta_potential: {
                    type: DataTypes.DECIMAL,
                },
                antioxidant_acitivity: {
                    type: DataTypes.INTEGER,
                },
                viscosity: {
                    type: DataTypes.INTEGER,
                },
                water_holding_capacity: {
                    type: DataTypes.DECIMAL,
                },
                oil_holding_capacity: {
                    type: DataTypes.DECIMAL,
                },
                relative_sweetness: {
                    type: DataTypes.DECIMAL,
                },
                glycemic_index: {
                    type: DataTypes.DECIMAL,
                },
                moisture: {
                    type: DataTypes.INTEGER,
                },
                titrable_acidity: {
                    type: DataTypes.DECIMAL,
                },
                updated_at: {
                    type: DataTypes.DATE,
                },
                created_by: {
                    type: DataTypes.INTEGER,
                },
                updated_by: {
                    type: DataTypes.INTEGER,
                },
                created_at: {
                    type: DataTypes.DATE,
                },
            },
            {
                timestamps: false,
                freezeTableName: true,
            }
        );

        this.additiveGroupReplacementProperties = db.define(
            "additives_group_replacement_properties",
            {
              id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
              },
              additives_group_replacement_id: {
                type: DataTypes.INTEGER,
              },
              melting_freezing_point: {
                type: DataTypes.STRING,
              },
              ph_maximum_concentration: {
                type: DataTypes.STRING,
              },
              emulsion_stability: {
                type: DataTypes.DECIMAL,
              },
              emulsion_ability: {
                type: DataTypes.DECIMAL,
              },
              hlb: {
                type: DataTypes.NUMBER,
              },
              zeta_potential: {
                type: DataTypes.DECIMAL,
              },
              antioxidant_acitivity: {
                type: DataTypes.INTEGER,
              },
              viscosity: {
                type: DataTypes.INTEGER,
              },
              water_holding_capacity: {
                type: DataTypes.DECIMAL,
              },
              oil_holding_capacity: {
                type: DataTypes.DECIMAL,
              },
              relative_sweetness: {
                type: DataTypes.DECIMAL,
              },
              glycemic_index: {
                type: DataTypes.DECIMAL,
              },
              moisture: {
                type: DataTypes.INTEGER,
              },
              titrable_acidity: {
                type: DataTypes.DECIMAL,
              },
              updated_at: {
                type: DataTypes.DATE,
              },
              created_by: {
                type: DataTypes.INTEGER,
              },
              updated_by: {
                type: DataTypes.INTEGER,
              },
              created_at: {
                type: DataTypes.DATE,
              },
            },
            {
              timestamps: false,
              freezeTableName: true,
            }
          );

          this.additivesReplacementGroupCategory = db.define(
            "additive_replacement_group_categories",
            {
              id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
              },
              additive_id: {
                type: DataTypes.INTEGER,
              },
              additive_replacement_group_id: {
                type: DataTypes.INTEGER,
              },
              food_category: {
                type: DataTypes.INTEGER,
              },
              product_category: {
                type: DataTypes.INTEGER,
              },
              status: {
                type: DataTypes.INTEGER,
              },
              updated_at: {
                type: DataTypes.DATE,
              },
              created_by: {
                type: DataTypes.INTEGER,
              },
              updated_by: {
                type: DataTypes.INTEGER,
              },
              created_at: {
                type: DataTypes.DATE,
              },
            },
            {
              timestamps: false,
              freezeTableName: true,
            }
          );

          this.status = db.define(
            "statuses",
            {
              id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
              },
              name: {
                type: DataTypes.STRING,
              },
              status: {
                type: DataTypes.INTEGER,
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
                allowNull: false,
                defaultValue: DataTypes.NOW,
              },
              updated_by: {
                type: DataTypes.INTEGER,
              },
            },
            {
              timestamps: false,
            }
          );

      this.additivesReplacementsComments = db.define(
        "additives_plant_replacements_comments",
        {
          id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
          },
          additives_plant_replacement_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
          comment: {
            type: DataTypes.STRING,
            allowNull: false,
          },
          status: {
            type: DataTypes.INTEGER,
          },
          updated_at: {
            type: DataTypes.DATE,
          },
          created_at: {
            type: DataTypes.DATE,
          },
          created_by: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
          updated_by: {
            type: DataTypes.INTEGER,
            allowNull: false,
          }
        },
        {
          timestamps: false,
          freezeTableName: true,
        }
      );


    this.users = db.define(
      "users",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        email: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        first_name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        last_name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        password: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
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
      },
      {
        timestamps: false,
      }
    );


      this.functionalities = additivesModel.functionalities;
      this.foodCategory = additivesModel.foodCategory;
      this.productCategory = additivesModel.productCategory;
      this.additives = additivesModel.additives;
      this.forms = plantModel.forms;
      this.plantParts = plantModel.plantsParts;

        this.additiveReplacementGroupDetails.hasOne(this.additiveReplacementGroup, {
            as: "additiveReplacementGroup",
            foreignKey: "id",
            sourceKey: "additives_group_replacement_id",
        });
        this.additiveReplacementGroup.belongsTo(
            this.additiveReplacementGroupDetails,
            {
                as: "additiveReplacementGroupDetails",
                foreignKey: "additives_group_replacement_id",
                targetKey: "additives_group_replacement_id",
            }
        );

        this.additiveReplacementGroupDetails.hasOne(this.plantsExtraction, {
            as: "plantsExtraction",
            foreignKey: "id",
            sourceKey: "plant_extraction_id",
        });
        this.plantsExtraction.belongsTo(this.additiveReplacementGroupDetails, {
            as: "additiveReplacementGroupDetails1",
            foreignKey: "plant_extraction_id",
            targetKey: "plant_extraction_id",
        });

        this.plantsExtraction.hasOne(this.plants, {
            as: "plants",
            foreignKey: "id",
            sourceKey: "plant_id",
        });
        this.plants.belongsTo(this.plantsExtraction, {
            as: "plantsExtraction1",
            foreignKey: "plant_id",
            targetKey: "plant_id",
        });

        this.additiveReplacementGroupLogs.hasMany(
            this.additiveReplacementGroupLogsFiles,
            {
                foreignKey: "additive_replacement_group_log_id",
                as: "additiveReplacementGroupLogsFiles",
            }
        );
        this.additiveReplacementGroupLogs.hasMany(this.additiveReplacementLogTags, {
            foreignKey: "additives_group_replacement_id",
            as: "additiveReplacementGroupLogsTags",
        });

      this.additivesReplacementGroupCategory.belongsTo(this.foodCategory, {
        as: "replacementGroupFoodCategory",
        foreignKey: "food_category",
      });

      this.additivesReplacementGroupCategory.belongsTo(this.productCategory, {
        as: "replacementGroupProductCategory",
        foreignKey: "product_category",
      });

      this.additivesReplacements.belongsTo(this.status, {foreignKey: 'replacement_status', targetKey: 'id',as: 'additiveReplacementStatus'});
      this.additivesReplacements.belongsTo(this.additives, {foreignKey: 'additive_id', targetKey: 'id',as: 'additiveReplacementAdditive'});
      this.additivesReplacements.belongsTo(this.plantsExtraction, {foreignKey: 'plant_extraction_id', targetKey: 'id',as: 'additiveReplacementExtraction'});
      this.plantsExtraction.belongsTo(this.forms, {foreignKey: 'form_id', targetKey: 'id',as: 'additiveReplacementForm'});
      this.plantsExtraction.belongsTo(this.plantParts, {foreignKey: 'plant_part_id', targetKey: 'id',as: 'additiveReplacementPlantPart'});
 
      this.additivesReplacements.belongsTo(this.additiveReplacementTags, {
        foreignKey: 'id',
        targetKey: 'additives_plant_replacement_id',
        as: 'additiveReplacement'
      });

      this.additivesReplacements.belongsTo(this.additives, {
        foreignKey: 'additive_id',
        targetKey: 'id',
        as: 'additiveReplacementFunctionality'
      });

      this.additivesReplacementsComments.belongsTo(this.users, {
        as: "additivesReplacementsUsersComments",
        foreignKey: "created_by",
      });
      
    }

    public async createAdditiveReplacementGroup(additiveId, userId, data, callback: Function): Promise<any> {
        try {
            let error = true;

            if (!data.groupName) return callback(true, "ADTIVE0053", null);

            if (!additiveId) return callback(true, "ADTIVE0054", null);

            let groupNameValidate = await this.additiveReplacementGroup
                .findAll({
                    attributes: ["id"],
                    where: {
                        group_name: data.groupName,
                        additive_id: additiveId,
                    },
                })
                .catch((err) => console.log(err));

            groupNameValidate = JSON.parse(JSON.stringify(groupNameValidate));

            if (groupNameValidate.length > 0)
                return callback(true, "ADTIVE0055", null);

            let replacementGroupArray = [];
            let replacementGroupDetailsData;

            if (data.groupData && typeof data.groupData === "object") {
                let additiveReplacementGroup = await this.additiveReplacementGroup
                    .create({
                        additive_id: additiveId,
                        group_name: data.groupName,
                        created_by: userId,
                        updated_by: userId,
                    })
                    .catch((err) => console.log(err));

                if (!additiveReplacementGroup) {
                  return callback(true, "ADTIVE0056", null);
                } else {
                  let groupCategories = [];

                  data.productCategory && data.productCategory.length && data.productCategory.forEach((product: any) => {
                    let obj: { [k: string]: any } = {};
                    obj = {
                      additive_id: additiveId,
                      additive_replacement_group_id: additiveReplacementGroup.id,
                      product_category: product.value,
                      created_by: userId,
                      updated_by: userId
                    };

                    groupCategories.push(obj);
                  });

                  data.foodCategory && data.foodCategory.length && data.foodCategory.forEach((food: any) => {
                    let obj: { [k: string]: any } = {};
                    obj = {
                      additive_id: additiveId,
                      additive_replacement_group_id: additiveReplacementGroup.id,
                      food_category: food.value,
                      created_by: userId,
                      updated_by: userId
                    };

                    groupCategories.push(obj);
                  });
                  await this.additivesReplacementGroupCategory.bulkCreate(groupCategories).catch(err => console.log(err));

                };
      
                if (data.groupData && typeof data.groupData === "object") {
                    Object.entries(data.groupData).length &&
                        Object.entries(data.groupData).forEach(([key, value]: any) => {
                            let obj: { [k: string]: any } = {};
                            obj = {
                                additives_group_replacement_id: additiveReplacementGroup.id,
                                additives_plant_replacement_id: key,
                                plant_extraction_id: value.extractionId,
                                plant_functionality_id: data.functionalityId,
                                percentage: parseInt(value.percent),
                                created_by: userId,
                                updated_by: userId,
                            };

                            replacementGroupArray.push(obj);
                        });
                } else {
                    return callback(true, "PRODUCT0050", null);
                }

                replacementGroupDetailsData = await this.additiveReplacementGroupDetails
                    .bulkCreate(replacementGroupArray)
                    .catch((err) => console.log(err));
            } else {
                return callback(true, "ADTIVE0057", null);
            }

            if (replacementGroupDetailsData.length > 0)
                return callback(false, "ADTIVE0058", replacementGroupDetailsData);

            return callback(error, "GEN0004", null);
        } catch (error) {
            createLog(
                error,
                "createAdditiveReplacementGroup",
                { additiveId: additiveId, data: data },
                "additiveReplacementModel"
            );
            return callback(true, "GEN0004", "null");
        }
    }

    public async updateAdditiveReplacementGroup(groupId: number, userId: number, additiveId: number, data, callback: Function): Promise<any> {
        try {
            if (!additiveId) return callback(true, "ADTIVE0059", null);

            if (!groupId) return callback(true, "ADTIVE0061", null);

            let additiveReplacementGroup = await this.additiveReplacementGroup
                .findAll({
                    attributes: ["group_name"],
                    where: {
                        additive_id: additiveId,
                        id: groupId,
                    },
                })
                .catch((err) => console.log(err));

            additiveReplacementGroup = JSON.parse(
                JSON.stringify(additiveReplacementGroup)
            );

            if (additiveReplacementGroup.length == 0)
                return callback(true, "ADTIVE0062", null);

            let replacementGroupDetails = await this.additiveReplacementGroupDetails
                .findAll({
                    where: {
                        additives_group_replacement_id: groupId,
                    },
                })
            .catch((err) => console.log(err));

          if (!replacementGroupDetails) return callback(true, "ADTIVE0063", null);
          let checkIfGroupNameExists = await this.additiveReplacementGroup
            .findAll({
              attributes: ["group_name"],
              where: {
                group_name: data.groupName,
                additive_id: additiveId,
                id: {
                  [Op.ne]: groupId,
                },
              },
              raw: true,
            })
            .catch((err) => console.log(err));

          if (checkIfGroupNameExists.length > 0)
            return callback(true, "ADTIVE0064", null);

          let updateGroupName = await this.additiveReplacementGroup
            .update(
              {
                group_name: data.groupName,
                updated_by: userId,
                updated_at: new Date()
                  .toISOString()
                  .replace("T", " ")
                  .substring(0, 19),
              },
              {
                where: {
                  additive_id: additiveId,
                  id: groupId,
                },
              }
            )
            .catch((err) => console.log(err));

          if (!updateGroupName) return callback(true, "ADTIVE0065", null);

          let deleteExistingGroupDetails =
            await this.additiveReplacementGroupDetails.destroy({
              where: {
                additives_group_replacement_id: groupId,
              },
            });

          if (!deleteExistingGroupDetails)
            return callback(true, "ADTIVE0065", null);

          await this.additivesReplacementGroupCategory.destroy({
            where: {
              additive_id: additiveId,
              additive_replacement_group_id: groupId,
              status: 1
            }
          });

          let replacementGroupArray = [];

          if (data.groupData && typeof data.groupData === "object") {
            Object.entries(data.groupData).forEach(([key, value]: any) => {
              let obj: { [k: string]: any } = {};
              obj = {
                additives_group_replacement_id: groupId,
                additives_plant_replacement_id: key,
                plant_extraction_id: value.extractionId,
                plant_functionality_id: data.functionalityId,
                percentage: parseInt(value.percent),
                updated_by: userId,
              };

              replacementGroupArray.push(obj);
            });

            if (data.productCategory && data.productCategory.length || data.foodCategory && data.foodCategory.length) {
              let groupCategories = [];

              data.productCategory.forEach((product: any) => {
                let obj: { [k: string]: any } = {};
                obj = {
                  additive_id: additiveId,
                  additive_replacement_group_id: groupId,
                  product_category: product.value,
                  created_by: userId,
                  updated_by: userId
                };

                groupCategories.push(obj);
              });

              data.foodCategory.forEach((food: any) => {
                let obj: { [k: string]: any } = {};
                obj = {
                  additive_id: additiveId,
                  additive_replacement_group_id: groupId,
                  food_category: food.value,
                  created_by: userId,
                  updated_by: userId
                };

                groupCategories.push(obj);
              });
              await this.additivesReplacementGroupCategory.bulkCreate(groupCategories).catch(err => console.log(err));

            };

            let updatingGroupDetails =
              await this.additiveReplacementGroupDetails.bulkCreate(
                replacementGroupArray
              ).catch(err => console.log(err));

            if (!updatingGroupDetails) return callback(true, "ADTIVE0066", null);

            return callback(false, "ADTIVE0066", updatingGroupDetails);
          } else {
            return callback(true, "ADTIVE0067", null);
          }
        } catch (error) {
          createLog(
            error,
            "updateAdditiveReplacementGroup",
            { additiveId: additiveId, data: data, groupId: groupId },
          "additiveReplacementModel"
        );

        return callback(true, "GEN0004", null);
      }
    }

    public async deleteAdditiveReplacementGroup(groupId, additiveId, callback: Function): Promise<any> {
        try {
          let error = true;
          if (!additiveId) return callback(true, "ADTIVE0059", null);
    
          if (!groupId) return callback(true, "ADTIVE0060", null);
    
          let additiveReplacementGroup =
            await this.additiveReplacementGroup.findAll({
              attributes: ["id"],
              where: {
                [Op.and]: {
                  id: groupId,
                  additive_id: additiveId,
                },
              },
            });
    
          if (!additiveReplacementGroup) return callback(true, "ADTIVE0062", null);
    
          await this.additiveReplacementGroupLogs
            .findAll({
              attributes: ["id"],
              where: {
                additive_id: additiveId,
                additive_replacement_group_id: groupId,
              },
            })
            .then(async (data) => {
              let logIds =
                data.length &&
                data.map((logs) => {
                  return logs.id;
                });
              await this.additiveReplacementLogTags.update(
                { status: 0 },
                {
                  where: {
                    additives_group_replacement_id: { [Op.in]: _.uniq(logIds) },
                  },
                }
              );
    
              await this.additiveReplacementGroupLogsFiles.destroy({
                where: {
                  additive_replacement_group_log_id: { [Op.in]: _.uniq(logIds) },
                },
              });
            })
            .then(async () => {
              await this.additiveReplacementGroupLogs.destroy({
                where: {
                  additive_id: additiveId,
                  additive_replacement_group_id: groupId,
                },
              });
            })
            .then(async () => {
              await this.additiveGroupReplacementProperties.destroy({
                where: {
                  additives_group_replacement_id: groupId,
                },
              });
            })
            .then(async () => {
              await this.additiveReplacementGroupDetails.destroy({
                where: {
                  additives_group_replacement_id: groupId,
                },
              });
            })
            .then(async () => {
              await this.additiveReplacementGroup.destroy({
                where: {
                  [Op.and]: {
                    id: groupId,
                    additive_id: additiveId,
                  },
                },
              });
    
              error = false;
            });
    
          if (error != true) {
            return callback(error, "ADTIVE0063", "Successfull");
          } else {
            return callback(error, "ADTIVE0075", "Failed");
          }
        } catch (error) {
          createLog(
            error,
            "deleteAdditiveReplacementGroup",
            { additiveId: additiveId, groupId: groupId },
            "additiveReplacementModel"
          );
    
          return callback(true, "GEN0004", "null");
        }
      }
    
      public async getAdditiveReplacementGroupDetails(additiveId, request, callback: Function): Promise<any> {
        try {
          let page = request.body.page || 1;
    
          let replacementGroupList = await this.additiveReplacementGroupDetails.findAll({
              attributes: [
                "percentage",
                ["additives_plant_replacement_id", "additivesPlantReplacementId"],
                ["plant_extraction_id", "extractionId"],
                ["additives_group_replacement_id", "groupId"],
                [Sequelize.col("additiveReplacementGroup.group_name"), "groupName"],
                [Sequelize.col("plantsExtraction.plants.name"), "plantName"],
              ],
              include: [
                {
                  model: this.additiveReplacementGroup,
                  as: "additiveReplacementGroup",
                  attributes: [],
                  required: false,
                },
                {
                  model: this.plantsExtraction,
                  as: "plantsExtraction",
                  attributes: [],
                  include: [
                    {
                      model: this.plants,
                      as: "plants",
                      attributes: [],
                      include: [],
                      required: false,
                    },
                  ],
                  required: false,
                },
              ],
              where: {
                "$additiveReplacementGroup.additive_id$": additiveId,
              },
              order: [["created_at", "DESC"]]
            })
            .catch((err) => console.log(err));
    
          replacementGroupList = JSON.parse(JSON.stringify(replacementGroupList));
    
          let replacementGroupId = replacementGroupList && replacementGroupList.map((replacement: any) => replacement.groupId);
          let replacementCategoryData;

          if (replacementGroupId) {
            replacementCategoryData = await this.additivesReplacementGroupCategory.findAll({
              attributes: [
                ["additive_replacement_group_id", "groupId"],
                [Sequelize.col("replacementGroupProductCategory.id"), "productCategoryId"],
                [Sequelize.col("replacementGroupProductCategory.name"), "productCategoryName"],
                [Sequelize.col("replacementGroupFoodCategory.id"), "foodCategoryId"],
                [Sequelize.col("replacementGroupFoodCategory.name"), "foodCategoryName"]
              ],
              where: {
                additive_id: additiveId,
                additive_replacement_group_id: {
                  [Op.in]: replacementGroupId
                }
              },
              include: [
                {
                  model: this.productCategory,
                  as: "replacementGroupProductCategory",
                  attributes: [],
                  required: false,
                },
                {
                  model: this.foodCategory,
                  as: "replacementGroupFoodCategory",
                  attributes: [],
                  required: false,
                },
              ]
            }).catch(err=> console.log(err))
          }
          replacementCategoryData = JSON.parse(JSON.stringify(replacementCategoryData));

          let additivesCount = replacementGroupList.length;
    
          let tempData: { [k: string]: any } = {};
          tempData.page = page;
          tempData.totalResultCount = additivesCount;
          tempData.rowList = [];
    
          let replacementGroupListOutput = [];
    
          let groupLabelData = [];
          let additiveReplacementIds = [];

          if (replacementGroupList.length > 0) {
            replacementGroupList.forEach((data: any) => {
              data.percentage = parseInt(data.percentage);
              let replacementGroupProductCategory = "";
              let replacementGroupFoodCategory = "";
              let productCategory = [];
              let foodCategory = [];

              let index =
              replacementGroupListOutput && replacementGroupListOutput.length > 0 &&
                replacementGroupListOutput.findIndex((object) => {
                  return object.id == data.groupId;
                });
              let group: { [k: string]: any } = {
                value: data.groupId,
                label: data.groupName,
              };
              

              // Collecting food and product category for replacement group
              let replaceCategoryList;
              if (replacementCategoryData && replacementCategoryData.length) {
                replaceCategoryList = replacementCategoryData.filter((object) => {
                  if (object.groupId == data.groupId) {
                    return object
                  }
                });
              }

              if (replaceCategoryList && replaceCategoryList.length) {
                replaceCategoryList.map((category) => {

                  category.productCategoryId ? productCategory.push({
                    value: category.productCategoryId,
                    label: category.productCategoryName.toString()
                  }) : '';

                  if (category.productCategoryName) {
                    if (replacementGroupProductCategory) {
                      replacementGroupProductCategory += ", " + category.productCategoryName.toString()
                    } else {
                      replacementGroupProductCategory += category.productCategoryName
                    }
                  }

                  if (category.foodCategoryName) {
                    category.foodCategoryId ? foodCategory.push({

                      value: category.foodCategoryId,
                      label: category.foodCategoryName.toString()
                    }) : '';

                    if (replacementGroupFoodCategory) {
                      replacementGroupFoodCategory += ", " + category.foodCategoryName.toString()
                    } else {
                      replacementGroupFoodCategory += category.foodCategoryName
                    }
                  }
                })
              }

              additiveReplacementIds.push(data.additivesPlantReplacementId);

              if (Number.isInteger(index) && index > -1) {
                replacementGroupListOutput[index].replacement +=
                  ", " + `${data.plantName}` + ` ${data.percentage}` + "%";
                replacementGroupListOutput[index].groupData.push(data);
              } else {
                let obj: { [k: string]: any } = {};
                let groupData = [data];
    
                obj = {
                  groupName: data.groupName,
                  id: data.groupId,
                  replacement: `${data.plantName} ` + `${data.percentage} ` + "%",
                  groupData: groupData,
                  replacementGroupProductCategory : replacementGroupProductCategory,
                  replacementGroupFoodCategory : replacementGroupFoodCategory,
                  foodCategory: foodCategory,
                  productCategory: productCategory
                };
    
                replacementGroupListOutput.push(obj);
                groupLabelData.push(group);
              }
            });
          }
    
         let foodAndProductCategory = await additivesModel.getFoodAndProductcatFromReplacement(additiveReplacementIds, additiveId);

         replacementGroupListOutput && replacementGroupListOutput.length &&
            replacementGroupListOutput.forEach((data, i) => {
              let detailObj: { [k: string]: any } = {};
              let groupDetails: { [k: string]: any } = {};
              let replacementData: { [k: string]: any } = {};
              groupDetails.groupData = [];
             
              data && data.groupData.length && data.groupData.forEach((group: any) => {
                let foodAndCategoryData = foodAndProductCategory.length && foodAndProductCategory.filter((dataValue: any) => {
                  if (dataValue.additivePlantReplacementId == group.additivesPlantReplacementId) {
                    return dataValue
                  }
                });

                group.additivePlantReplacementFoodCategory = '';
                group.additivePlantReplacementProductCategory = '';

                foodAndCategoryData && foodAndCategoryData.length && foodAndCategoryData.forEach((dataValue: any) => {
                  if (dataValue.foodCategory) {
                    if (group.additivePlantReplacementFoodCategory !== '') {
                      group.additivePlantReplacementFoodCategory += ', ' + dataValue.foodcategoryName;
                    } else {
                      group.additivePlantReplacementFoodCategory = dataValue.foodcategoryName
                    }

                  };
                  if (dataValue.productCategory) {
                    if (group.additivePlantReplacementProductCategory !==  '') {
                      group.additivePlantReplacementProductCategory += ', ' + dataValue.productcategoryName;
                    } else {
                      group.additivePlantReplacementProductCategory = dataValue.productcategoryName
                    }
                  };
                });
              });

              replacementData = {
                value: data.replacement,
                label: data.replacement,
              };
              detailObj.id = data.id;
              groupDetails.group = groupLabelData[i];
              groupDetails.replacement = replacementData;
              groupDetails.groupData.push(...data.groupData);
              groupDetails.replacementGroupProductCategoryStr = {
                label: data.replacementGroupProductCategory,
              };
              groupDetails.replacementGroupFoodCategoryStr = {
                 label: data.replacementGroupFoodCategory,
              };

              groupDetails.replacementGroupProductCategory = [...data.productCategory];
              groupDetails.replacementGroupFoodCategory = [...data.foodCategory];

              detailObj.data = groupDetails;
    
              tempData.rowList.push(detailObj);
            });


            //make the array of the additives_plant_replacement_id's and then run a single query to get the data from addititve_replacements_tag and join look of product and food
            //additives_plant_replacement_id in [] and additiveId = additiveId
            //loop the result and the make the string for the product and food category
    
          return callback(false, "ADTIVE0071", tempData);
        } catch (error) {
          createLog(
            error,
            "getReplacementGroupsForProduct",
            { additiveId: additiveId },
            "additiveReplacementModel"
          );
          return callback(true, "GEN0004", null);
        }
      }


      public async AddAdditiveReplacementGroupLog(
        replacementGroupLogData: any,
        userId: number,
        callback: Function
      ): Promise<any> {
        try {
          let error = false;
          let additiveReplacementGroupLogObj: any = {};
    
          const additiveReplacementGroup = await this.additiveReplacementGroup
            .findOne({
              attributes: ["id"],
              where: {
                id: replacementGroupLogData.additiveReplacementGroupId,
                additive_id: replacementGroupLogData.additiveId,
              },
            })
            .catch((err) => console.log(err));
    
          const additiveReplacementGroupLog =
            await this.additiveReplacementGroupLogs
              .findOne({
                where: {
                  [Op.and]: [
                    {
                      additive_id: replacementGroupLogData.additiveId,
                      additive_replacement_group_id:
                        replacementGroupLogData.additiveReplacementGroupId,
                      status: replacementGroupLogData.status,
                    },
                  ],
                },
              })
              .catch((err) => console.log(err));
          if (!additiveReplacementGroup) {
            error = !additiveReplacementGroup;
          } else if (additiveReplacementGroupLog) {
            error = true;
          } else {
            additiveReplacementGroupLogObj = await this.additiveReplacementGroupLogs
              .create({
                additive_id: replacementGroupLogData.additiveId,
                additive_replacement_group_id:
                  replacementGroupLogData.additiveReplacementGroupId,
                comment: replacementGroupLogData.comment,
                status: replacementGroupLogData.status,
                created_by: userId,
                updated_by: userId,
              })
              .catch((err) => console.log(err));
          }
          return callback(
            error,
            additiveReplacementGroupLogObj,
            !additiveReplacementGroup
              ? "ADTIVE0072"
              : additiveReplacementGroupLog
              ? "ADTIVE0073"
              : "ADTIVE0074"
          );
        } catch (error) {
          createLog(
            error,
            "AddAdditiveReplacementGroupLog",
            {
              replacementGroupLogData: replacementGroupLogData,
            },
            "additiveReplacementModel"
          );
          return callback(true, null, "GEN0004");
        }
      }



  public async saveDataForReplacementGroupFilesAndTags(
    replacementGroupLogId: number,
    files: Array<any>,
    tags: string[],
    callback: Function
  ): Promise<any> {
    try {
      if (files.length > 0 && tags.length > 0) {
        await this.saveFilesDataForAdditiveReplacementGroup(files);
        await this.saveTagsForAdditiveReplacementGroup(
          replacementGroupLogId,
          tags,
          function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
        );
      } else {
        if (files.length > 0) {
          await this.saveFilesDataForAdditiveReplacementGroup(
            files,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (replacementGroupLogId && tags.length > 0) {
          await this.saveTagsForAdditiveReplacementGroup(
            replacementGroupLogId,
            tags,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else {
          return callback(false, null, "ADTIVE0074");
        }
      }
    } catch (error) {
      createLog(
        error,
        "saveDataForReplacementGroupFilesAndTags",
        {
          replacementGroupLogId: replacementGroupLogId,
          tags: tags,
        },
        "additiveReplacementModel"
      );
      return callback(true, null, "GEN0004");
    }
  }

  public async saveFilesDataForAdditiveReplacementGroup(
    files: Array<any>,
    callback?: Function
  ): Promise<any> {
    try {
      await this.additiveReplacementGroupLogsFiles.bulkCreate(files);
      return callback && callback(false, null, "ADTIVE0074");
    } catch (error) {
      createLog(
        error,
        "saveFilesDataForAdditiveReplacementGroup",
        {
          files: files,
        },
        "additiveReplacementModel"
      );
      return callback && callback(true, null, "GEN0004");
    }
  }

  public async saveTagsForAdditiveReplacementGroup(
    replacementGroupLogId: number,
    tags: string[],
    callback: Function
  ): Promise<any> {
    try {
      const findLogTag = await this.additiveReplacementLogTags.findAll({
        where: {
          [Op.and]: [
            {
              additives_group_replacement_id: replacementGroupLogId,
              tag: {
                [Op.in]: tags,
              },
              status: 1,
            },
          ],
        },
      });
      const filterNewTags: string[] = tags.filter(
        (req: string) =>
          !findLogTag.some(
            (res: any) => req.toLowerCase() === res.tag.toLowerCase()
          )
      );
      const TagsDataObj = filterNewTags.map((tagName: string) => ({
        additives_group_replacement_id: replacementGroupLogId,
        tag: tagName,
        status: 1,
      }));
      await this.additiveReplacementLogTags.bulkCreate(TagsDataObj);
      return callback(false, null, "ADTIVE0074");
    } catch (error) {
      createLog(
        error,
        "saveTagsForAdditiveReplacementGroup",
        {
          replacementGroupLogId: replacementGroupLogId,
          tags: tags,
        },
        "additiveReplacementModel"
      );
      return callback(true, null, "GEN0004");
    }
  }

  public async getAdditiveReplacementGroupLogDetail(additiveId: number, additiveReplacementGroupId: number, callback: Function): Promise<any> {
    try {
      let error = false;
      let getAdditiveReplacementGroupRecords: { [k: string]: any } = {};
      let getAdditiveReplacementGroupData : { [k: string]: any } = {};
      let additiveReplacementGroup = await this.additiveReplacementGroup
        .findOne({
          attributes: ["id", "is_approved"],
          where: {
                id: additiveReplacementGroupId,
                additive_id: additiveId,
          },
          raw: true,
        })
        .catch((err) => console.log(err));
        additiveReplacementGroup = JSON.parse(JSON.stringify(additiveReplacementGroup));

      if (!additiveReplacementGroup) {
        error = !additiveReplacementGroup;
      } else {
        getAdditiveReplacementGroupRecords =
          await this.additiveReplacementGroupLogs
            .findOne({
              attributes: [
                "id",
                ["additive_id", "additiveId"],
                ["additive_replacement_group_id", "additiveReplacementGroupId"],
                "comment",
                "status",
                ["created_at", "createdAt"],
                ["updated_at", "updatedAt"],
              ],
              where: {
                [Op.and]: [
                  {
                    additive_id: additiveId,
                    additive_replacement_group_id: additiveReplacementGroupId,
                    status: 1,
                  },
                ],
              },
              include: [
                {
                  model: this.additiveReplacementGroupLogsFiles,
                  as: "additiveReplacementGroupLogsFiles",
                  where: { status: 1 },
                  required: false,
                },
                {
                  model: this.additiveReplacementLogTags,
                  as: "additiveReplacementGroupLogsTags",
                  where: { status: 1 },
                  required: false,
                },
              ],
            })
            .catch((err) => console.log(err));

            getAdditiveReplacementGroupRecords = JSON.parse(JSON.stringify(getAdditiveReplacementGroupRecords));
            if (getAdditiveReplacementGroupRecords) {
              getAdditiveReplacementGroupData.id = getAdditiveReplacementGroupRecords.id; 
              getAdditiveReplacementGroupData.additiveId = getAdditiveReplacementGroupRecords.additiveId;
              getAdditiveReplacementGroupData.additiveReplacementGroupId = getAdditiveReplacementGroupRecords.additiveReplacementGroupId;
              getAdditiveReplacementGroupData.comment = getAdditiveReplacementGroupRecords.comment;
              getAdditiveReplacementGroupData.status = getAdditiveReplacementGroupRecords.status;
              getAdditiveReplacementGroupData.createdAt = getAdditiveReplacementGroupRecords.createdAt;
              getAdditiveReplacementGroupData.updatedAt = getAdditiveReplacementGroupRecords.updatedAt;            
            }
               
        getAdditiveReplacementGroupData.isApproved =
          additiveReplacementGroup.is_approved ? additiveReplacementGroup.is_approved : 0;

      }

      return callback(
        error,
        getAdditiveReplacementGroupData,
        !additiveReplacementGroup ? "PRODUCT0053" : "PRODUCT0057"
      );
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "getAdditiveReplacementGroupLogDetail",
        {
          additiveId: additiveId,
          additiveReplacementGroupId: additiveReplacementGroupId,
        },
        "additiveReplacementModel"
      );
      return callback(true, null, "GEN0004");
    }
  }

  public async updateAdditiveReplacementGroupLog(
    replacementGroupLogData: any,
    userId: number,
    callback: Function
  ): Promise<any> {
    try {
      let error = false;
      let updateAdditiveReplacementGroupLogObj: any = {};

      const findAdditiveReplacementGroupLog =
        await this.additiveReplacementGroupLogs.findOne({
          where: {
            [Op.and]: [
              {
                id: replacementGroupLogData.id,
                additive_id: replacementGroupLogData.additiveId,
                additive_replacement_group_id:
                  replacementGroupLogData.additiveReplacementGroupId,
                status: 1,
              },
            ],
          },
        });

      const findAdditivesReplacementGroup = await this.additiveReplacementGroup
        .findOne({
          attributes: ["id"],
          where: {
            [Op.and]: [
              {
                id: replacementGroupLogData.additiveReplacementGroupId,
                additive_id: replacementGroupLogData.additiveId,
              },
            ],
          },
        })
        .catch((err) => console.log(err));
      if (!findAdditiveReplacementGroupLog) {
        error = !findAdditiveReplacementGroupLog;
      } else if (!findAdditivesReplacementGroup) {
        error = !findAdditivesReplacementGroup;
      } else {
        let productreplacementGroupLogDataObj: { [k: string]: any } = {};

        if (replacementGroupLogData.comment) {
          productreplacementGroupLogDataObj.comment =
            replacementGroupLogData.comment;
        }
        updateAdditiveReplacementGroupLogObj =
          await this.additiveReplacementGroupLogs
            .update(
              {
                comment: productreplacementGroupLogDataObj.comment,
                updated_by: userId,
                updated_at: new Date()
                  .toISOString()
                  .replace("T", " ")
                  .substring(0, 19),
              },

              {
                where: {
                  [Op.and]: [
                    {
                      id: replacementGroupLogData.id,
                      additive_id: replacementGroupLogData.additiveId,
                      additive_replacement_group_id:
                        replacementGroupLogData.additiveReplacementGroupId,
                      status: 1,
                    },
                  ],
                },
              }
            )
            .catch((err) => console.log(err));
      }
      return callback(
        error,
        updateAdditiveReplacementGroupLogObj,
        !findAdditiveReplacementGroupLog
          ? "ADTIVE0077"
          : !findAdditivesReplacementGroup
          ? "ADTIVE0072"
          : "ADTIVE0078"
      );
    } catch (error) {
      createLog(
        error,
        "updateAdditiveReplacementGroupLog",
        {
          replacementGroupLogData: replacementGroupLogData,
        },
        "additiveReplacementModel"
      );
      return callback(true, null, "GEN0004");
    }
  }

  public async updateDataForReplacementGroupFilesAndTags(
    replacementGroupLogId: number,
    files: Array<any>,
    tags: string[],
    fileIds: number[],
    callback: Function
  ): Promise<any> {
    try {
      if (files.length > 0 && tags.length > 0 && fileIds.length > 0) {
        await this.updateFilesDataForAdditiveReplacementGroup(files);
        await this.deleteAdditiveReplacementGroupFilesOnUpdate(
          replacementGroupLogId,
          fileIds
        );
        await this.updateTagsForAdditiveReplacementGroup(
          replacementGroupLogId,
          tags,
          function (error: boolean, data: any, code: string) {
            if (error) {
              return callback(true, null, "GEN0004");
            } else {
              return callback(false, data, code);
            }
          }
        );
      } else {
        if (files.length > 0 && tags.length === 0 && fileIds.length > 0) {
          await this.updateFilesDataForAdditiveReplacementGroup(files);
          await this.deleteAdditiveReplacementGroupFilesOnUpdate(
            replacementGroupLogId,
            fileIds
          );
          await this.updateTagsForAdditiveReplacementGroup(
            replacementGroupLogId,
            tags,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (files.length > 0 && tags.length === 0) {
          await this.updateFilesDataForAdditiveReplacementGroup(files);
          await this.updateTagsForAdditiveReplacementGroup(
            replacementGroupLogId,
            tags,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (files.length > 0 && fileIds.length > 0) {
          await this.deleteAdditiveReplacementGroupFilesOnUpdate(
            replacementGroupLogId,
            fileIds
          );
          await this.updateFilesDataForAdditiveReplacementGroup(
            files,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (
          replacementGroupLogId &&
          tags.length > 0 &&
          fileIds.length > 0
        ) {
          await this.deleteAdditiveReplacementGroupFilesOnUpdate(
            replacementGroupLogId,
            fileIds
          );
          await this.updateTagsForAdditiveReplacementGroup(
            replacementGroupLogId,
            tags,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (files.length > 0 && tags.length > 0) {
          await this.updateFilesDataForAdditiveReplacementGroup(files);
          await this.updateTagsForAdditiveReplacementGroup(
            replacementGroupLogId,
            tags,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (files.length > 0) {
          await this.updateFilesDataForAdditiveReplacementGroup(
            files,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (replacementGroupLogId && tags.length > 0) {
          await this.updateTagsForAdditiveReplacementGroup(
            replacementGroupLogId,
            tags,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (replacementGroupLogId && tags.length === 0) {
          await this.updateTagsForAdditiveReplacementGroup(
            replacementGroupLogId,
            tags,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else if (fileIds.length > 0) {
          await this.deleteAdditiveReplacementGroupFilesOnUpdate(
            replacementGroupLogId,
            fileIds,
            function (error: boolean, data: any, code: string) {
              if (error) {
                return callback(true, null, "GEN0004");
              } else {
                return callback(false, data, code);
              }
            }
          );
        } else {
          return callback(false, null, "PRODUCT0058");
        }
      }
    } catch (error) {
      createLog(
        error,
        "updateDataForReplacementGroupFilesAndTags",
        {
          replacementGroupLogId: replacementGroupLogId,
          fileIds: fileIds,
          tags: tags,
          files: files,
        },
        "additiveReplacementModel"
      );
      return callback(true, null, "GEN0004");
    }
  }

  public async updateFilesDataForAdditiveReplacementGroup(
    files: Array<any>,
    callback?: Function
  ): Promise<any> {
    try {
      await this.additiveReplacementGroupLogsFiles.bulkCreate(files);
      return callback && callback(false, null, "PRODUCT0058");
    } catch (error) {
      createLog(
        error,
        "updateFilesDataForAdditiveReplacementGroup",
        {
          files: files,
        },
        "additiveReplacementModel"
      );
      return callback && callback(true, null, "GEN0004");
    }
  }

  public async deleteAdditiveReplacementGroupFilesOnUpdate(
    replacementGroupLogId: number,
    fileIds: number[],
    callback?: Function
  ): Promise<any> {
    try {
      await this.additiveReplacementGroupLogsFiles.update(
        { status: 0 },
        {
          where: {
            [Op.and]: [
              {
                id: {
                  [Op.in]: fileIds,
                },
                additive_replacement_group_log_id: replacementGroupLogId,
                status: 1,
              },
            ],
          },
        }
      );
      return callback && callback(false, null, "PRODUCT0058");
    } catch (error) {
      createLog(
        error,
        "deleteAdditiveReplacementGroupFilesOnUpdate",
        {
          replacementGroupLogId: replacementGroupLogId,
          fileIds: fileIds,
        },
        "additiveReplacementModel"
      );
      return callback && callback(true, null, "GEN0004");
    }
  }

  public async updateTagsForAdditiveReplacementGroup(
    replacementGroupLogId: number,
    tags: string[],
    callback: Function
  ): Promise<any> {
    try {
      await this.additiveReplacementLogTags.update(
        { status: 0 },
        {
          where: {
            [Op.and]: [
              {
                tag: {
                  [Op.notIn]: tags,
                },
                additives_group_replacement_id: replacementGroupLogId,
                status: 1,
              },
            ],
          },
        }
      );
      await this.additiveReplacementLogTags.update(
        { status: 1 },
        {
          where: {
            [Op.and]: [
              {
                tag: {
                  [Op.in]: tags,
                },
                additives_group_replacement_id: replacementGroupLogId,
              },
            ],
          },
        }
      );
      const findLogTag = await this.additiveReplacementLogTags.findAll({
        where: {
          [Op.and]: [
            {
              additives_group_replacement_id: replacementGroupLogId,
              tag: {
                [Op.in]: tags,
              },
              status: 1,
            },
          ],
        },
      });
      const filterNewTags: string[] = tags.filter(
        (req: string) =>
          !findLogTag.some(
            (res: any) => req.toLowerCase() === res.tag.toLowerCase()
          )
      );
      const TagsDataObj = filterNewTags.map((tagName: string) => ({
        additives_group_replacement_id: replacementGroupLogId,
        tag: tagName,
        status: 1,
      }));
      await this.additiveReplacementLogTags.bulkCreate(TagsDataObj);
      return callback(false, null, "PRODUCT0058");
    } catch (error) {
      createLog(
        error,
        "updateTagsForAdditiveReplacementGroup",
        {
          replacementGroupLogId: replacementGroupLogId,
          tags: tags,
        },
        "additiveReplacementModel"
      );
      return callback(true, null, "GEN0004");
    }
  }

  public async getReplacementGroupLogTags(callback: Function): Promise<any> {
    try {
      let check = false;

      let uniqueTags = await this.additiveReplacementLogTags.findAll({
        attributes: [[Sequelize.fn("DISTINCT", Sequelize.col("tag")), "tag"]],

        where: { status: 1 },
      });
      let tags =
        uniqueTags.length > 0
          ? uniqueTags.map((data: any) => {
              return data.tag;
            })
          : [];

      return callback(check, "ADTIVE0070", tags);
    } catch (error) {
      console.log(error);
      createLog(error, "getReplacementGroupLogTags", null, "additiveReplacementModel");

      return callback(true, null, "GEN0007");
    }
  }

  public async approveAdditiveReplacementGroup(
    additiveId: number,
    replacementGroupId: number,
    userId: number,
    approvedStatus: boolean,
    callback: Function
  ): Promise<any> {
    try {
      let error = true;

      if (approvedStatus != undefined) {
        await this.additiveReplacementGroup
          .findAll({
            attributes: ["id"],
            where: {
              id: replacementGroupId,
              additive_id: additiveId,
            },
          })
          .then(async (data) => {
            if (data) {
              await this.additiveReplacementGroup
                .update(
                  {
                    is_approved: approvedStatus,
                    updated_by: userId,
                  },
                  {
                    where: {
                      id: replacementGroupId,
                      additive_id: additiveId,
                    },
                  }
                )
                .catch((err) => console.log(err));
              error = false;
            }
          });
      }

      if (!error && approvedStatus) {
        return callback(error, "ADTIVE0078", null);
      } else if (!error && !approvedStatus) {
        return callback(error, "ADTIVE0078", null);
      } else {
        return callback(error, "ADTIVE0079", null);
      }
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "approveAdditiveReplacementGroup",
        null,
        "additiveReplacementModel"
      );

      return callback(true, "GEN0007", null);
    }
  }

  public async getAdditivePlantReplacementTags(additiveId: number, replacementId: number,callback: Function): Promise<any> {
    try {
      let error = true;

      let additiveReplacementTags: { [k: string]: any } =
        await this.additiveReplacementTags
          .findAll({
            attributes: [
              "id",
              ["additive_id", "additiveId"],
              ["additives_plant_replacement_id", "additivesPlantReplacementId"],
              ["product_category", "productCategory"],
              ["food_category", "foodCategory"],
              ["comment", "comment"],
              ["replacement_status", "status"]
            ],
            where: {
              additive_id: additiveId,
              additives_plant_replacement_id: replacementId,
            },
          })
          .catch((err) => console.log(err));

      let productCategory = [];
      let foodCategory = [];
      let responseSet: { [k: string]: any } = {};
      additiveReplacementTags = JSON.parse(
        JSON.stringify(additiveReplacementTags)
      );

      additiveReplacementTags.length &&
        additiveReplacementTags.forEach((data) => {
          responseSet.id = data.id;
          responseSet.additiveId = data.additiveId;
          responseSet.additivesPlantReplacementId =
            data.additivesPlantReplacementId;
          data.productCategory
            ? productCategory.push({
              dataId: data.id,
              value: data.productCategory,
              comment: data.comment,
              status: data.status,
            })
            : null;
          data.foodCategory ? foodCategory.push({
            dataId: data.id,
            value: data.foodCategory,
            comment: data.comment,
            status: data.status,
          }) : null;
        });

      responseSet.productCategory = productCategory;
      responseSet.foodCategory = foodCategory;

      return callback(false, "ADTIVE0080", responseSet);
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "getAdditivePlantReplacementTags",
        null,
        "additiveReplacementModel"
      );

      return callback(true, "GEN0007", null);
    }
  }

    public async getReplacementGroupProperties(replacementGroupId: number, functionalityId: number, functionalityName: string, callback: Function): Promise<any> {
        try {
            let propertyObj = REPLACEMENT_FUNCTIONALITY_PROPERTIES.find((property) =>
                property.FunctionalityName.includes(functionalityName.trim().toLowerCase())
            );

            if (propertyObj) {
                let additivePropertyData =
                    await this.additiveGroupReplacementProperties.findOne({
                        attributes: [
                            ["melting_freezing_point", "freezingPoint"],
                            ["ph_maximum_concentration", "ph"],
                            ["emulsion_stability", "emulsionStability"],
                            ["emulsion_ability", "emulsionAbility"],
                            ["hlb", "hlb"],
                            ["zeta_potential", "zetaPotential"],
                            ["antioxidant_acitivity", "antioxidantActivity"],
                            ["viscosity", "viscosity"],
                            ["water_holding_capacity", "waterHoldingCapacity"],
                            ["oil_holding_capacity", "oilHoldingCapacity"],
                            ["relative_sweetness", "relativeSweetness"],
                            ["glycemic_index", "glycemicIndex"],
                            "moisture",
                            ["titrable_acidity", "titrableAcidity"],
                        ],
                        raw: true,
                        where: {
                            additives_group_replacement_id: replacementGroupId,
                        },
                    });
                return callback(false, additivePropertyData, "ADTIVE0086");
            } else {
                return callback(true, null, "GEN0009");
            }
        } catch (error) {
            console.log(error);
            createLog(error, "getReplacementGroupProperties", null, "additiveReplacementModel");

            return callback(true, "GEN0007", null);
        }
    }

  public async updateReplacementGroupProperties(
    request: Request,
    replacementGroupId: Number,
    userId: Number,
    functionalityId,
    callback: Function
  ): Promise<any> {
    try {
      if (!request.body && !request.body.propertyName)
        return callback(true, "GEN0007");

      let propertyObj = REPLACEMENT_FUNCTIONALITY_PROPERTIES.find(
        (property) => property.DbName == request.body.propertyName
      );

      if (propertyObj && propertyObj.Functionality.includes(functionalityId)) {
        let additiveReplacementGroup = await this.additiveReplacementGroup
          .findOne({
            attributes: ["id"],
            where: {
              id: replacementGroupId,
            },
            raw: true,
          })
          .catch((err) => console.log(err));

        if (!additiveReplacementGroup) return callback(true, "ADTIVE0072");

        let propertyDetails = await this.additiveGroupReplacementProperties
          .findOne({
            where: {
              additives_group_replacement_id: replacementGroupId,
            },
            raw: true,
          })
          .catch((err) => console.log(err));

        if (!propertyDetails) {
          let createAdditiveProperty =
            await this.additiveGroupReplacementProperties
              .create({
                additives_group_replacement_id: replacementGroupId,
                [request.body.propertyName]: request.body.propertyValue,
                created_by: userId,
                updated_by: userId,
              })
              .catch((err) => console.log(err));

          if (!createAdditiveProperty) return callback(true, "ADTIVE0084");
        } else {
          let updateProperty = await this.additiveGroupReplacementProperties
            .update(
              {
                [request.body.propertyName]: request.body.propertyValue,
                updated_by: userId,
              },
              {
                where: {
                  additives_group_replacement_id: replacementGroupId,
                },
              }
            )
            .catch((err) => console.log(err));

          if (!updateProperty.length) return callback(false, "ADTIVE0084");
        }

        return callback(false, "ADTIVE0083");
      } else {
        return callback(false, "ADTIVE0087");
      }
    } catch (error) {
      console.log(error);
      createLog(
        error,
        "updateReplacementGroupProperties",
        null,
        "additiveReplacementModel"
      );

      return callback(true, "GEN0007", null);
    }
  }

  public async updateAdditiveReplacementTags(
    additiveId: number,
    replacementId: number,
    userId: number,
    dataSet,
    callback: Function
  ): Promise<any> {
    try {
      let error = true;
      let extractionId: number;
      let functionalityData;
      
      await this.additivesReplacements
        .findOne({
          where: {
            id: replacementId,
            additive_id: additiveId,
          },
          raw: true,
        })
        .then(async (data) => {
          if (data && data.id) {
            extractionId = data.plant_extraction_id;

            await this.additiveReplacementTags.destroy({
              where: {
                additive_id: additiveId,
                additives_plant_replacement_id: replacementId,
              },
            });

           functionalityData = await this.additives.findOne({
              attributes: [["functionality_id", "functionalityId"]],
              where: {
                id: additiveId,
              },
              raw: true
            }).catch(error => console.log(error));

            let dbSet: {[k:string] :any} = {};

            if (dataSet.replacementType !== null) {
              dbSet.replacement_type = dataSet.replacementType;
            }

            if (dataSet.replacementStatus !== null) {
              dbSet.replacement_status = dataSet.replacementStatus;
            }

            dbSet.comment = dataSet.comment;
            dbSet.updated_by = userId;

            if (Object.keys(dbSet).length) {
              await this.additivesReplacements.update(dbSet, {
                where: {
                  id: replacementId,
                  additive_id: additiveId,
                }
              });

              await this.additivesReplacementsComments.create({
                additives_plant_replacement_id: +replacementId,
                comment: dataSet?.comment,
                status: IS_ACTIVE,
                created_by: userId,
                updated_by: userId
              }).catch(err => console.log(err));
            };

            if (dataSet.productCategory.length || dataSet.foodCategory.length) {
              let output = [];
              let foodCategoryIds = [];
              let productCategoryIds = [];
              let productCheck = false;
              let foodCheck = false;

              dataSet.productCategory.length > 0 &&
                dataSet.productCategory.forEach((key) => {
                  let obj: { [key: string]: any } = {};
                  if (key.status == COMPLETED_STATUS && key.value !== undefined) {
                    productCategoryIds.push(key.value);
                    productCheck = true;
                  };

                  obj = {
                    additive_id: additiveId,
                    additives_plant_replacement_id: data.id,
                    product_category: key.value !== undefined ? key.value : null,
                    comment: key.comment,
                    replacement_status: key.status ? key.status : null,
                    created_by: userId,
                    updated_by: userId,
                  };
                  output.push(obj);
                });
              dataSet.foodCategory.length > 0 &&
                dataSet.foodCategory.forEach((key) => {
                  let obj: { [key: string]: any } = {};
                  if (key.status == COMPLETED_STATUS && key.value !== undefined) {
                    foodCategoryIds.push(key.value);
                    foodCheck = true;
                  };

                  obj = {
                    additive_id: additiveId,
                    additives_plant_replacement_id: data.id,
                    food_category: key.value !== undefined ? key.value : null,
                    comment: key.comment,
                    replacement_status: key.status ? key.status : null,
                    created_by: userId,
                    updated_by: userId,
                  };
                  output.push(obj);
                });

                await this.additiveReplacementTags.bulkCreate(output)
                .catch((err) => console.log(err));

                if (foodCheck || productCheck && foodCategoryIds.length || productCategoryIds.length) {

                let repacementIds = await this.additivesReplacements.findAll({
                 attributes: ["id"],
                  raw: true,
                  include: [
                    {
                      model: this.additiveReplacementTags,
                      as: "additiveReplacement",
                      required: false,
                      attributes: [],
                    },
                    {
                      model: this.additives,
                      as: "additiveReplacementFunctionality",
                      required: false,
                      attributes: [],
                    },
                  ],
                  where: {
                    plant_extraction_id: extractionId,
                    id: { [Op.ne]: data.id },
                    "$additiveReplacementFunctionality.functionality_id$": functionalityData.functionalityId,
                    "$additiveReplacement.replacement_status$": {
                      [Op.or]: [
                        { [Op.ne]: COMPLETED_STATUS },
                        null
                      ]
                    },
                    [Op.or]:
                    {
                      '$additiveReplacement.product_category$': productCategoryIds,
                      '$additiveReplacement.food_category$': foodCategoryIds
                    }
                  },
                }).then((replacementData: any) => replacementData.map((data: any) => data.id)).catch(error=> console.log(error));

                await this.additiveReplacementTags.update({
                  replacement_status: COMPLETED_STATUS,
                  updated_by: process.env.SYSTEM_ADMIN
                }, {
                  where: {
                    additives_plant_replacement_id: repacementIds,
                    [Op.or]: {
                      product_category: productCheck ? productCategoryIds : [],
                      food_category: foodCheck ? foodCategoryIds : [],
                    }
                  }
                }).catch(error => console.log(error));

                //  await this.additiveReplacementTags.update({
                //   replacement_status: COMPLETED_STATUS,
                //    updated_by: process.env.SYSTEM_ADMIN
                //  }, {
                //     where: {
                //       additives_plant_replacement_id: _.uniq(repacementIds)
                //     }
                //   }).catch(error => console.log(error));
               // };
              }
            }

            error = false;
          }
        })
        .catch((err) => console.log(err));

      if (!error) {
        return callback(error, "ADTIVE0081");
      } else {
        return callback(error, "ADTIVE0082");
      }
    } catch (error) {
      console.log(error);
      createLog(error, "updateAdditiveReplacementTags", null, "additiveReplacementModel");

      return callback(true, "GEN0007", null);
    }
  };

  public async getOtherReplacements(replacementId: number, request: Request, callback: Function): Promise<any> {
    try {

      let limit =  request && request.body.limit ? request.body.limit : 5;
      let page = request && request.body.page || 1;
      let offset = 0 + (page - 1) * limit;

      let replacementDetails = await this.additivesReplacements.findOne({
        attributes: [
          ['plant_extraction_id', 'plantExtractionId'],
          ['plant_functionality_id', 'plantFunctionalityId']
        ],
        where: {
          id: replacementId
        },
      }).catch(error => console.log(error));

      replacementDetails = JSON.parse(JSON.stringify(replacementDetails));

      if (!replacementDetails) return callback(true, 'ADTIVE0101');

      let additiveReplacementDetails;
      let responseData: { [key: string]: any } = {};
      responseData.page = page;

      if (replacementDetails) {
        additiveReplacementDetails = await this.additivesReplacements.findAll({
          attributes: [
            ['id', 'id'],
            ['replacement_type', 'replacementType'],
            ['replacement_status', 'replacementStatus'],
            ['comment', 'comment'],
            [Sequelize.col('additiveReplacementStatus.name'), 'replacementStatusLabel'],
            [Sequelize.col('additiveReplacementAdditive.id'), 'additiveId'],
            [Sequelize.col('additiveReplacementAdditive.name'), 'additiveName'],
            [Sequelize.col('additiveReplacementExtraction->plants.id'), 'plantId'],
            [Sequelize.col('additiveReplacementExtraction->plants.name'), 'plantName'],
            [Sequelize.col('additiveReplacementExtraction->additiveReplacementForm.id'), 'formId'],
            [Sequelize.col('additiveReplacementExtraction->additiveReplacementForm.name'), 'formName'],
            [Sequelize.col('additiveReplacementExtraction->additiveReplacementPlantPart.id'), 'plantPartId'],
            [Sequelize.col('additiveReplacementExtraction->additiveReplacementPlantPart.name'), 'plantPartName'],
          ],
          where: {
            plant_extraction_id: replacementDetails.plantExtractionId,
            plant_functionality_id: replacementDetails.plantFunctionalityId
          },
          include: [
            {
              model: this.additives,
              as: "additiveReplacementAdditive",
              attributes: [],
              required: false,
            },
            {
              model: this.plantsExtraction,
              as: "additiveReplacementExtraction",
              attributes: [],
              required: false,
              include: [
                {
                  model: this.plants,
                  as: "plants",
                  attributes: [],
                  required: false,
                },
                {
                  model: this.forms,
                  as: "additiveReplacementForm",
                  attributes: [],
                  required: false,
                },
                {
                  model: this.plantParts,
                  as: "additiveReplacementPlantPart",
                  attributes: [],
                  required: false,
                },
              ]
            },
            {
              model: this.status,
              as: "additiveReplacementStatus",
              attributes: [],
              required: false,
            },
          ],
          limit: limit,
          offset: offset
        });
  
        additiveReplacementDetails = JSON.parse(JSON.stringify(additiveReplacementDetails));
        responseData.totalResultCount = additiveReplacementDetails.length ? additiveReplacementDetails.length : 0;
        responseData.rowList = [];

        additiveReplacementDetails && additiveReplacementDetails.length && additiveReplacementDetails.forEach((replacement: any) => {
          let dataSet: { [k: string]: any } = {};
          let replacementType;
          
          if (replacement.replacementType && replacement.replacementType == PRIMARY_REPLACEMENT_TYPE) {
            replacementType = PRIMARY_REPLACEMENT_TYPE_LABEL
          };

          if (replacement.replacementType && replacement.replacementType == SECONDARY_REPLACEMENT_TYPE) {
            replacementType = SECONDARY_REPLACEMENT_TYPE_LABEL
          };

          dataSet.replacementType = {
            label: replacementType ? replacementType : ''
          };

          dataSet.additiveName = {
            value: replacement.additiveId ? replacement.additiveId : '',
            label: replacement.additiveName ? replacement.additiveName : ''
          };

          dataSet.plantName = {
            value: replacement.plantId ? replacement.plantId : '',
            label: replacement.plantName ? replacement.plantName : ''
          };

          dataSet.formName = {
            value: replacement.formId ? replacement.formId : '',
            label: replacement.formName ? replacement.formName : ''
          };

          dataSet.plantPartName = {
            value: replacement.plantPartId ? replacement.plantPartId : '',
            label: replacement.plantPartName ? replacement.plantPartName : ''
          };

          dataSet.status = {
            value: replacement.replacementStatus ? replacement.replacementStatus : '',
            label: replacement.replacementStatusLabel ? replacement.replacementStatusLabel : ''
          };

          dataSet.comment = {
            value: replacement.comment ? replacement.comment : '',
            label: replacement.comment ? replacement.comment : ''
          };          
          responseData.rowList.push({
            id: replacement.id,
            data: dataSet
          })
        })
      };

      return callback(false, "ADTIVE0100", responseData);

    } catch (error) {
      console.log(error)
      createLog(error, "deleteAdditiveSheets",
        {
          replacementId: replacementId
        },
        "additiveReplacementModel"
      );
      return callback(true, null, "GEN0004");
    }
  };

  public async getAdditiveReplacementCommentHistory(additiveReplacementId: number, callback: Function): Promise<any> {
    try {

      let replacementCommentData = await this.additivesReplacementsComments.findAll({
        attributes: [
          ["comment", "comment"],
          [Sequelize.fn("CONCAT", Sequelize.col("additivesReplacementsUsersComments.first_name"), " ", Sequelize.col("additivesReplacementsUsersComments.last_name")), "addedBy",],
          [Sequelize.literal('DATE_FORMAT(`additives_plant_replacements_comments`.`created_at`, "%m-%d-%Y")'), 'addedOn'],
        ],
        include: [
          {
            model: this.users,
            as: "additivesReplacementsUsersComments",
            attributes: [],
            required: true,
          },
        ],
        where: {
          additives_plant_replacement_id: +additiveReplacementId,
          status: IS_ACTIVE
        },
        order: [["id", "Desc"]],
        raw: true
      }).catch(err => console.log(err));

      return callback(false, "ADTIVE0108", replacementCommentData);
    } catch (error) {
      console.log(error);

      createLog(error, "getAdditiveReplacementCommentHistory", { additiveReplacementId: additiveReplacementId }, "additiveReplacementModel");
      return callback(true, "GEN0007", null);
    }
  }

}

export default new AdditiveReplacement();
