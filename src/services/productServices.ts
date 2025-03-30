import { json } from "body-parser";
import { keys, replace } from "lodash";
import _ = require("lodash");
import { DataTypes, Op, or, Sequelize, QueryTypes, where } from "sequelize";
import db from "../helpers/databaseConfig";

import { createLog } from "../models/loggerModel"
import * as moment from 'moment';
import productModel from "../models/productModel";
import plantsModel from "../models/productModel";




class product {
  private product;
  private productPhoto;
  private productTeamMembers;
  private sharedProduct;
  private productAdditiveReplacements;
  private additivesPlantReplacements;
  private plantsFunctionalities;
  private functionalities;
  private plantsExtraction;
  private comment;
  private foodCategory;
  private additives;
  private forms;
  private suppliers;
  private plantsParts
  private plants;
  private productReplacementLogs;
  private plantsImages;
  private productAdditives;
  private users;
  private productCategory;
  private company;
  private plantExtractionSample;
  private labSamples;
  private labSamplesValidation;
  private plantsPhysico;
  private productFile;
  private productVersion;
  constructor() {
    this.product = productModel.product
    this.productPhoto = productModel.productPhoto;
    this.productTeamMembers = productModel.productTeamMembers;
    this.sharedProduct = productModel.sharedProduct;
    this.productAdditiveReplacements = productModel.productAdditiveReplacements;
    this.additivesPlantReplacements = productModel.additivesPlantReplacements;
    this.plantsFunctionalities = productModel.plantsFunctionalities;
    this.functionalities = productModel.functionalities;
    this.plantsExtraction = productModel.plantsExtraction;
    this.comment = productModel.comment;
    this.foodCategory = productModel.foodCategory;
    this.additives = productModel.additives;
    this.forms = productModel.forms;
    this.suppliers = productModel.suppliers;
    this.plantsParts = productModel.plantsParts;
    this.plants = productModel.plants;
    this.productReplacementLogs = productModel.productReplacementLogs;
    this.plantsImages = productModel.plantsImages;
    this.productAdditives = productModel.productAdditives;
    this.users = productModel.users;
    this.productCategory = productModel.productCategory;
    this.company = productModel.company;
    this.plantExtractionSample= productModel.plantExtractionSample;
    this.labSamples = productModel.labSamples;
    this.labSamplesValidation = plantsModel.labSamplesValidation
    this.plantsPhysico = productModel.plantsPhysico;
    this.productFile = productModel.productFile;
    this.productVersion = productModel.productVersion;
  }

  public async addProduct(product: any, callback: Function) {
    try {
      const findProduct = await this.product.findAll({
        where: {
          [Op.and]: [
            {
              product_name: product.product_name,
              user_id: product.user_id,
              status: 1,
            },
          ],
        },
      });
      if (findProduct.length === 0) {
        console.log(product.product_group);
        const productObj = await this.product.create({
          product_name: product.product_name,
          product_group: product.product_group,
          product_category_id: product.product_category_id,
          food_category_id: product.food_category_id,
          user_id: product.user_id,
          description: product.description,
          status: product.status,
        });
        console.log("productObj", productObj);
        return callback(false, productObj, "PRODUCT0001");
      } else {
        return callback(true, null, "PRODUCT0003");
      }
    } catch (error) {
      createLog(error, 'addProduct', product, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }


  public async saveFileData(
    user_id: number,
    productId: number,
    files: Array<any>,
    callback: Function
  ) {
    try {
      let check = false;
      const findProduct = await this.product.findOne({
        where: {
          [Op.or]: [
            { user_id },
            {
              id: {
                [Op.in]: Sequelize.literal(
                  `( SELECT user_product_id FROM user_product_team_members where user_id=${user_id})`
                )
              },
            }
          ],
          [Op.and]: [{ id: productId, status: 1 }]
        },
      });
      if (!findProduct) {
        check = !findProduct;
        return callback(check, null, "PRODUCT0007");
      } else {
        const filesData = await this.productPhoto.bulkCreate(files);
        return callback(false, filesData, "PRODUCT0008");
      }
    } catch (error) {
      createLog(error, 'saveFileData', { "userId": user_id, "productId": productId, "files": files }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async addProductKpiVersions(versionsData: any, callback: Function): Promise<any> {
    try {
      const versionsIdMap = [];
      for (const data of versionsData) {
          if(data &&
            data.user_product_id && data.lookup_product_category_id && data.lookup_product_flavor_id && data.lookup_product_varient_id){
              let version = await this.productVersion.findOne({
                  where: data
              });
  
              if (!version) {
                version = await this.productVersion.create(data);
              }
  
              versionsIdMap.push(version);
          }else{
            versionsIdMap.push(null);
          }
        }
          
      return callback(false, versionsIdMap);
      
    } catch (error) {
      console.error(error)
      return callback(true, null, "GEN0004")
    }
  }


  public async SaveOrUpdateProductKpiVersions(userId,versionsData: any, callback: Function): Promise<any> {
    try {
      const versionsIdMap = [];
      for (const data of versionsData) {
          if(data){
            let version = null;
            if (data?.product_version_id) { 
              version = await this.productVersion.findOne({
                where: {id: data?.product_version_id}
              })
            }

            const versionDetails = {
              lookup_product_category_id : data?.lookup_product_category_id,
              lookup_product_flavor_id : data?.lookup_product_flavor_id,
              lookup_product_varient_id : data?.lookup_product_varient_id,
              user_product_id : data?.user_product_id,
              user_product_kpi_lookup_id : data?.user_product_kpi_lookup_id,
              updated_by: userId,
              updated_at : new Date().toISOString().replace('T', ' ').substring(0, 19)

          }
          if (data?.product_version_id) { 
              version = await this.productVersion.update(versionDetails, {
                where : {
                  id : data?.product_version_id
                }
              }).catch((err)=>{
                console.log(err);
                return callback(true, null, "GEN0004")
              })
          }
  
            versionsIdMap.push(data);
          }
        }
          

      return callback(false, versionsIdMap);
    } catch(error) {
      console.log(error);
      return callback(true, null, "GEN0004");
    }
  }


  public async saveProductVersion(
    user_id: number,
    productId: number,
    data: any,
    callback: Function
  ) {
    try {
      let check = false;
      const findProduct = await this.product.findOne({
        where: {
          [Op.or]: [
            { user_id },
            {
              id: {
                [Op.in]: Sequelize.literal(
                  `( SELECT user_product_id FROM user_product_team_members where user_id=${user_id})`
                )
              },
            }
          ],
          [Op.and]: [{ id: productId, status: 1 }]
        },
      });
      if (!findProduct) {
        check = !findProduct;
        return callback(check, null, "PRODUCT0007");
      } else {
        const versionData = await this.productVersion.create(data);
        return callback(false, versionData, "PRODUCT0008");
      }
    } catch (error) {
      
      createLog(error, 'saveFileData', { "userId": user_id, "productId": productId, "data": data }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async getVersionData(){
    try {
      const data = await this.productVersion.findAll();
      console.log("data:::::", data);
      
    } catch(err:any){
      throw err;
    }
  }


  public async saveOrUpdateProductVersion(
    user_id: number,
    productId: number,
    data: any,
    callback: Function
  ) {
    try {
      let check = false;
      // Check if the product exists
      const findProduct = await this.product.findOne({
        where: {
          [Op.or]: [
            { user_id },
            {
              id: {
                [Op.in]: Sequelize.literal(
                  `(SELECT user_product_id FROM user_product_team_members WHERE user_id=${user_id})`
                )
              },
            }
          ],
          [Op.and]: [{ id: productId, status: 1 }]
        },
      });
      if (!findProduct) {
        check = !findProduct;
        return callback(check, null, "PRODUCT0007");
      } else {
        // Check if the product version exists
        const existingVersion = await this.productVersion.findOne({
          where: { user_product_id: productId }
        });
  
        if (existingVersion) {
          // Update existing product version
          const versionData = {
            ...data,
            updated_by: user_id,
            updated_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss")
          }
          await this.productVersion.update(data, {
            where: { user_product_id: productId }
          });
          return callback(false, existingVersion, "PRODUCT0009");
        } else {
          // Create new product version
          const versionData = {
            ...data,
            created_by: user_id,
            created_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
            user_product_id: productId
          }
          const versionDetails = await this.productVersion.create(versionData);
          return callback(false, versionDetails, "PRODUCT0008");
        }
      }
    } catch (error) {
      createLog(error, 'saveOrUpdateProductVersion', { "userId": user_id, "productId": productId, "data": data }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }
  
  public async editProduct(product: any, callback: Function): Promise<any> {
    try {
      let error = false;
      const findProduct = await this.product.findOne({
        where: {
          [Op.or]: [
            { user_id: product.user_id },
            {
              id: {
                [Op.in]: Sequelize.literal(
                  `( SELECT user_product_id FROM user_product_team_members where user_id=${product.user_id})`
                )
              },

            }
          ],
          [Op.and]: [
            { id: product.productId, status: 1 },
          ],
        },
      }); 
      const findDuplicateProduct = await this.product.findOne({
        where: {
          [Op.and]: [
            {
              product_name: product.product_name,
              user_id: product.user_id,
              status: 1,
              id: {
                [Op.not]: product.productId,
              },
            },
          ],
        },
      });
      if (!findProduct) {
        error = !findProduct;
        return callback(error, null, "PRODUCT0007");
      } else if (findDuplicateProduct) {
        error = true;
        return callback(error, null, "PRODUCT0003");
      } else {
        let productObj: { [k: string]: any } = {
          updated_at: product.updatedAt,
          updated_by: product.updatedBy,
        };

        if (product.product_name) {
          productObj.product_name = product.product_name;
        }

        if (product.product_category_id) {
          productObj.product_category_id = product.product_category_id;
        }

        if (product.food_category_id) {
          productObj.food_category_id = product.food_category_id;
        }

        if (product.description) {
          productObj.description = product.description;
        }
        if (product.status) {
          productObj.status = product.status;
        }
        productObj.is_test = product.is_test;
       
        if(findProduct)
        {
          await this.product.update(productObj, {
            where: {
              [Op.and]: [
                {
                  id: product.productId,
                  status: 1,
                },
              ],
            },
          });
        }else{
          return callback(true, null, "PRODUCT00112");
        }
     
        return callback(false, productObj, "PRODUCT0018");
      }
    } catch (error) {
      createLog(error, 'editProduct', product, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public checkIfProductExistsToUser(userId: number, roleId: number[], productId: number): Promise<any> {
    return new Promise(async (resolve, reject) => {
      try {
        let userAuthorisedCategories;
        const isCharakaAdmin = roleId.includes(+process.env.USERS_ROLES_CHARAKA_ADMIN)
        if(isCharakaAdmin){
          let productData = await this.product.findOne({
            attributes: ["id", "product_name"],
            where : {
              id: productId
            }
          });
          if (!productData) reject("Product Not found");
          resolve(productData);
        }
        let whereQuery;
        const sharedProducts = await this.sharedProduct.findAll({
          attributes: ["user_product_id"],
          where: {
            shared_with: userId,
            status: 1,
          },
        });
        userAuthorisedCategories = await this.getUserAuthorisedCategories(userId);
        const teamMemberUserId = await db.query(
          `( SELECT user_product_id FROM user_product_team_members where user_id=${userId} ) `,
          {type: QueryTypes.SELECT})
      
          if (sharedProducts && sharedProducts.length) {
          let sharedProductId = [...sharedProducts, ...teamMemberUserId].map((product) => {
            return product.user_product_id;
          });
          whereQuery = {
            [Op.and]: [
              { id: productId },
              { // First OR condition
                [Op.or]: [
                  { user_id: userId },
                  { id: { [Op.in]: sharedProductId } }
                ]
              },
              { // Second OR condition
                [Op.or]: [
                  { product_category_id: { [Op.in]: userAuthorisedCategories } },
                  { product_group: { [Op.not]: 'foodscience' } }
                ]
              },
              { status: 1 }
            ]
          };
        } else {
          whereQuery = {
            [Op.and]: [
              { id: productId },
              { // First OR condition
                [Op.or]: [
                  { user_id: userId },
                  { id: { [Op.in]: Sequelize.literal(
                    `( SELECT user_product_id FROM user_product_team_members where user_id=${userId})`
                  ) } }
                ]
              },
              { // Second OR condition
                [Op.or]: [
                  { product_category_id: { [Op.in]: userAuthorisedCategories } },
                  { product_group: { [Op.not]: 'foodscience' } }
                ]
              },
              { status: 1 }
            ]
          };
        }

        let productData = await this.product.findOne({
          attributes: ["id", "product_name"],
          where: { ...whereQuery, },
        });
        if (!productData) reject("Product Not found");
        resolve(productData);
      } catch (error) {
        createLog(error, 'checkIfProductExistsToUser', { "userId": userId, "product": productId }, "productsModel");
        reject(error);
      }
    });
  }

  public async deleteProduct(
    user_id: number,
    productId: number,
    callback: Function
  ): Promise<any> {
    try {
      let check = false;
      const findProduct = await this.product.findOne({
        where: {
          [Op.or]: [
            { user_id },
            {
              id: {
                [Op.in]: Sequelize.literal(
                  `( SELECT user_product_id FROM user_product_team_members where user_id=${user_id})`
                )
              },

            }
          ], [Op.and]: [{ id: productId, status: 1 }]
        },
      });
      if (!findProduct) {
        check = !findProduct;
        return callback(check, null, "PRODUCT0007");
      } else {
        await this.product.update(
          { status: 0 },
          {
            where: { [Op.and]: [{ id: productId, user_id, status: 1 }] },
          }
        );
        await this.deleteImageProduct(productId, []);
        return callback(check, null, "PRODUCT0015");
      }
    } catch (error) {
      createLog(error, 'deleteProduct', { "userId": user_id, "productId": productId }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async deleteImageProduct(
    productId: number,
    imageIds: Array<number>,
    callback?: Function
  ) {
    try {
      const deleteWhereObj = {
        user_product_id: productId,
        status: 1,
      };
      if (imageIds.length) {
        deleteWhereObj["id"] = imageIds;
      }
      await this.productPhoto.update(
        { status: 0 },
        {
          where: deleteWhereObj,
        }
      );
      return callback && callback(false, null, "PRODUCT0019");
    } catch (error) {
      createLog(error, 'deleteImageProduct', { "imageIds": imageIds, "productId": productId }, "productsModel");
      return callback && callback(true, null, "GEN0004");
    }
  }

  public async getproductDetail(productId: number, userId, callback: Function): Promise<any> {
    try {
      let check = false;
      let replacementData = await this.productAdditiveReplacements.findAll({
        where: {
          [Op.and]: [
            {
              user_product_id: productId,
              status: 1,
            },
          ],
        },
        attributes: [
          ["id", "user_product_additive_replacement_id"],
          "user_product_id",
          "additives_plant_replacement_id",
          "status",
        ],
        include: [
          {
            model: this.productReplacementLogs,
            as: "productReplacementLog",
            where: {
              user_product_id: productId,
              status: 1,
            },
            attributes: ["id"],
            required: false,
          },
          {
            model: this.additivesPlantReplacements,
            attributes: [
              "id",
              "plant_extraction_id",
              "additive_id",
              "plant_functionality_id",
              [Sequelize.literal("''"), "additive_name"],
            ],
            required: true,
            include: [
              {
                model: this.plantsFunctionalities,
                as: "plantFunctionality",
                attributes: ["id", "functionality_id"],
                required: false,
                include: [
                  {
                    model: this.functionalities,
                    as: "functionality",
                    attributes: [
                      ["id", "functionality_id"],
                      ["name", "functionality_name"],
                      ["description", "functionality_desc"],
                      ["status", "functionality_status"],
                    ],
                    required: false,
                  },
                ],
              },
              {
                model: this.plantsExtraction,
                as: "plantExtractions",
                attributes: [
                  "id",
                  "plant_id",
                  "plant_part_id",
                  "form_id",
                  "preparation",
                  "status",
                ],
                where: {
                  status: 1,
                },
                required: false,
                include: [
                  {
                    model: this.plants,
                    as: "plant",
                    attributes: [
                      ["id", "plant_id"],
                      ["name", "plant_name"],
                    ],
                    required: false,
                    include: [
                      {
                        model: this.plantsImages,
                        as: "plantImages",
                        attributes: [
                          "id",
                          "plant_id",
                          "file_name",
                          "file_path",
                          "default",
                          "status",
                          "created_at",
                          "updated_at",
                        ],
                        where: {
                          status: 1,
                        },
                        required: false,
                      },
                    ],
                  },
                  {
                    model: this.plantsParts,
                    as: "plantParts",
                    attributes: [["name", "plants_part_name"]],
                    where: {
                      status: 1,
                    },
                    required: false,
                  },
                  {
                    model: this.forms,
                    as: "plantForms",
                    attributes: ["id", "name", "status"],
                    where: {
                      status: 1,
                    },
                    required: false,
                  },
                  {
                    model: this.plantExtractionSample,
                    as: "extractionSample",
                    attributes: ["lab_sample_id", "status"],
                    where: {
                      status: 1,
                    },
                    required: false,
                    include : [
                      {
                        model: this.labSamples,
                        as: "labSamples",
                        attributes: ["sample_name","sample_no"],
                        /*where: {
                          status: 1,
                        },*/
                        required: false,
                        include:[
                          {
                            model: this.forms,
                            as: "forms",
                            attributes: ["name"],
                            required: false,
                          },
                          {
                            model: this.suppliers,
                            as: "labSamplesSuppliers",
                            attributes: ["supplier_name"],
                            required: false,
                          },
                          {
                            model: this.labSamplesValidation,
                            as: "lab_samples_validation",
                            attributes: ["observation_inputs"],
                            required: false,
                          },
                        ]
                      }
                    ]
                  },
                ],
              },
            ],
          },
        ],
      });

      let productData = await this.product.findOne({
        where: {
          id: productId,
          status: 1,
        },
        include: [
          {
            model: this.productVersion,
            as: "product_versions",
            required: false,
          },
          {
            model: this.productAdditives,
            as: "product_additives",
            required: false,
            where: {
              status: 1,
            },
            include: [
              {
                model: this.plantsExtraction,
                as: 'plants_extraction',
                attributes:['id','plant_id'],
                required:false,
                include: [
                  {
                    model: this.plants,
                    as: 'plant',
                    attributes:['id','name'],
                  },
                  {
                    model: this.plantExtractionSample,
                    as: "extractionSample",
                    attributes: ["lab_sample_id", "status"],
                    where: {
                      status: 1,
                    },
                    required: false,
                    include : [
                      {
                        model: this.labSamples,
                        as: "labSamples",
                        attributes: ["sample_name","sample_no"],
                        /*where: {
                          status: 1,
                        },*/
                        required: false,
                        include:[
                          {
                            model: this.forms,
                            as: "forms",
                            attributes: ["name"],
                            required: false,
                          },
                          {
                            model: this.suppliers,
                            as: "labSamplesSuppliers",
                            attributes: ["supplier_name"],
                            required: false,
                          }
                        ]
                      }
                    ]
                  },
                ],
                where:{
                  status:1
                }
              },
              {
                model: this.additives,
                as: "additive",
                attributes: [
                  "id",
                  "name",
                  "functionality_id",
                  "product_category_id",
                  "food_category_id",
                  "public_id",
                  "enumber",
                  "prior_research_ids",
                  "max_level",
                  "is_ultraprocessed",
                  "utraprocessed_reason",
                  "is_animal_based",
                  "remarks",
                  "comments",
                ],
                include: [
                  {
                    model: this.foodCategory,
                    as: "food_category",
                    attributes: ["id", "name", "description", "status"],
                    required: false,
                  },
                  {
                    model: this.plantsExtraction,
                    as: 'plants_extraction',
                    attributes:['id','plant_id'],
                    required:false,
                    include: [
                      {
                        model: this.plants,
                        as: 'plant',
                        attributes:['id','name'],
                      },
                      {
                        model: this.plantExtractionSample,
                        as: "extractionSample",
                        attributes: ["lab_sample_id", "status"],
                        where: {
                          status: 1,
                        },
                        required: false,
                        include : [
                          {
                            model: this.labSamples,
                            as: "labSamples",
                            attributes: ["sample_name","sample_no"],
                            /*where: {
                              status: 1,
                            },*/
                            required: false,
                            include:[
                              {
                                model: this.forms,
                                as: "forms",
                                attributes: ["name"],
                                required: false,
                              },
                              {
                                model: this.suppliers,
                                as: "labSamplesSuppliers",
                                attributes: ["supplier_name"],
                                required: false,
                              }
                            ]
                          }
                        ]
                      },
                    ],
                    where:{
                      status:1
                    }
                  },
                ],
              },
              {
                model: this.functionalities,
                as: "functionalities",
                attributes: ["id", "name", "description", "status"],
                required: false,
              },
            ],
          },
          {
            model: this.productFile,
            as: "product_files",
            required: false,
            where: {
              status: 1,
            },
            include: [
              {
                model: this.users,
                attributes: ["id", "first_name", "last_name"],
                required:true
              }
            ]
          },
          {
            model: this.productPhoto,
            as: "product_photos",
            required: false,
            where: {
              status: 1,
            },
          },
          {
            model: this.comment,
            as: "product_comment",
            required: false,
            where: {
              user_product_id: productId,
            },
          },
          {
            model: this.productTeamMembers,
            as: "shared_team_members",
            attributes: ['user_id'],
            where: {
              user_product_id: productId,
              user_id: userId,
            },
            required: false,
          },
        ],
        order: [
          ["product_photos", "default_image", "DESC"],
          ]
      });

      check = !productData;
      productData = JSON.parse(JSON.stringify(productData));

      let dataSet: { [k: string]: any } = {}
      dataSet = []

      if (productData.product_additives) {
        productData.product_additives.forEach(data => {

          if ((data.additive && (!data.additive.enumber || data.additive.enumber == '')) || !data.additive) {

            let foodCategoryName = data.additive && data.additive.food_category ? data.additive.food_category.name : "N/A";
            let functionalityName = data.additive && data.functionalities.length > 0 ? data.functionalities[0].name : "N/A"
            let obj = {
              value: data.id,
              label: (data.additive_name + ' ' + (!data.additive_id ? '' : '[' + foodCategoryName + ']' + ' ' + '[' + functionalityName + ']')),
              additive_id: data.additive_id ? data.additive_id : null,
              plant_extraction_id: data.plant_extraction_id ? data.plant_extraction_id : null,
            }
            dataSet.push(obj)
          }
        })
      }

      if (productData.product_additives) {
        for (let data of productData.product_additives) {
          if (data.plant_functionality_id !== null) {
            let queryObject = { id: data.plant_functionality_id, status: 1 };
            let findFunctionalityData = await this.functionalities.findOne({
              where: queryObject
            });
            let functionalityName = JSON.parse(JSON.stringify(findFunctionalityData));
            if (functionalityName.id === data.plant_functionality_id) {
              data.linked_plant_functionality = functionalityName.name;
            }
          }
        }
      }
      replacementData = JSON.parse(JSON.stringify(replacementData));
      replacementData && replacementData.forEach((data) => {
        let additiveIndex = productData.product_additives && productData.product_additives.findIndex(object => {
          return object.additive_id == data.additives_plant_replacement.additive_id
        })
        if (additiveIndex && additiveIndex > -1) {
          data.additives_plant_replacement.additive_name = productData.product_additives[additiveIndex].additive_name ? productData.product_additives[additiveIndex].additive_name : "";
        }
      });

      productData["productAdditivePicklist"] = dataSet
      productData["replacementData"] = replacementData;

      const sharedProduct = await this.sharedProduct.findOne({
        where: {
            user_product_id: productId,
            shared_with: userId,
            status: 1,
        },
    });   
    const isSharedProduct = sharedProduct ? true : false;

    const isOwnerTeammemberShared = !isSharedProduct ||
    productData?.user_id === userId ||
    productData?.shared_team_members?.some(member => member.user_id === userId);

    productData["isOwnerTeammemberSshared"] = isOwnerTeammemberShared;

      return callback(
        check,
        productData,
        !check ? "PRODUCT0020" : "PRODUCT0007"
      );
    } catch (error) {
      createLog(error, 'getproductDetail', { "product": productId }, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async getUserAuthorisedCategories(user_id) {
    let companyObj;
    let userAuthorisedCategories = [];
    let userObj = await this.users.findOne({
      attributes: [
        "company_id"
      ],
      where: {
        id: user_id
      }
    });
    let companyId = userObj.company_id;

    if (companyId) {
      companyObj = await this.company.findOne({
        attributes: [
          "product_categories"
        ],
        where: {
          id: companyId
        }
      })
    }
    if (companyObj) {
      userAuthorisedCategories = companyObj.product_categories.split(",")
                                .map((product_category)=>+product_category);
    } else {
      let allProductCategories = await this.productCategory.findAll({
        attributes: [
          "id", "name"
        ],
      });
      userAuthorisedCategories = [];
      for (let i = 0; i < allProductCategories.length; i++) {
        userAuthorisedCategories.push(+allProductCategories[i].id);
      }
    }
    return userAuthorisedCategories;
  }
  
  public async getProductsList(
    user_id: number,
    roleId: number[],
    keyword: string,
    product_category_Ids:any,
    food_category_id:number,
    isTest: boolean,
    page: number,
    size: number,
    callback: Function
  ): Promise<any> {
    try {
      let check = false;
      let userAuthorisedCategories = [];
      let filterByproductCategoryids =[];
    
      if(product_category_Ids)
      {
        filterByproductCategoryids = product_category_Ids.split(",").map(Number);
      }
      const isCharakaAdmin = roleId.includes(+process.env.USERS_ROLES_CHARAKA_ADMIN)
      const limit = size ? size : parseInt(process.env.DEFAULT_RECORDS_LIMIT);
      const offset =
        page > 1
          ? (page - 1) * limit
          : parseInt(process.env.DEFAULT_RECORDS_OFFSET);

          if (!isCharakaAdmin) {
            userAuthorisedCategories = await this.getUserAuthorisedCategories(user_id); 
          }
      const queryCheck = keyword || filterByproductCategoryids.length >0 || food_category_id
        ? {
          where: {
            [Op.or]: [
              // Admin/non-admin conditions remain unchanged
              ...(isCharakaAdmin ? [{
                [Op.or]: [
                  { is_test: null },
                  { is_test: 0 }
                ]
              }] : [
                ...(isTest === false ? [{
                  [Op.and]: [
                    {
                      [Op.or]: [
                        { user_id },
                        { 
                          id: {
                            [Op.in]: Sequelize.literal(
                              `(SELECT user_product_id FROM user_product_team_members WHERE user_id=${user_id})`
                            )
                          }
                        }
                      ]
                    },
                    {
                      [Op.or]: [
                        { is_test: null },
                        { is_test: 0 }
                      ]
                    }
                  ]
                }] : [
                  { user_id },
                  { 
                    id: {
                      [Op.in]: Sequelize.literal(
                        `(SELECT user_product_id FROM user_product_team_members WHERE user_id=${user_id})`
                      )
                    }
                  }
                ])
              ])
            ],
            [Op.and]: [
              {
                ...(keyword && { 
                  product_name: { 
                    [Op.like]: `%${keyword}%` 
                  } 
                }),
                status: 1,
                [Op.or]: [
                  // Either it's a not foodscience product (no category checks needed)
                  { product_group:  { [Op.not]: 'foodscience' } },
                  
                  // OR it's  foodscience and must meet category requirements
                  {
                    [Op.and]: [
                      // Product category requirement
                      ...(userAuthorisedCategories.length || filterByproductCategoryids.length ? [{
                        product_category_id: {
                          [Op.in]: filterByproductCategoryids.length > 0 
                            ? filterByproductCategoryids 
                            : userAuthorisedCategories
                        }
                      }] : []),
                      
                      // Food category requirement if specified
                      ...(food_category_id ? [{
                        food_category_id: {
                          [Op.eq]: food_category_id
                        }
                      }] : [])
                    ]
                  }
                ]
              }
            ]
          },
            include: [
              {
                model: this.productPhoto,
                as: "product_photos",
                where: { status: 1 },
                required: false,
              },
              {
                model: this.productVersion,
                as: "product_versions",
                required: false,
              },
            ],
            distinct: true,
            order: [
              ["id", "DESC"],
              ["product_photos", "default_image", "DESC"],
            ],
            limit,
            offset,
          }
        : {
          where: {
            [Op.and]: [ // Wrap all conditions in AND
              // Existing admin/non-admin OR conditions
              {
                [Op.or]: [
                  ...(isCharakaAdmin 
                    ? [{
                        [Op.or]: [
                          { is_test: null },
                          { is_test: 0 }
                        ]
                      }]
                    : [
                        ...(isTest === false 
                          ? [{
                              [Op.and]: [
                                {
                                  [Op.or]: [
                                    { user_id },
                                    { 
                                      id: {
                                        [Op.in]: Sequelize.literal(
                                          `(SELECT user_product_id FROM user_product_team_members WHERE user_id=${user_id})`
                                        )
                                      }
                                    }
                                  ]
                                },
                                {
                                  [Op.or]: [
                                    { is_test: null },
                                    { is_test: 0 }
                                  ]
                                }
                              ]
                            }]
                          : [
                              { user_id },
                              { 
                                id: {
                                  [Op.in]: Sequelize.literal(
                                    `(SELECT user_product_id FROM user_product_team_members WHERE user_id=${user_id})`
                                  )
                                }
                              }
                            ]
                        )
                      ]
                  )
                ]
              },
              
              // Status condition
              { status: 1 },
              
              // Category/product_group logic
              {
                [Op.or]: [
                  { product_group: { [Op.not]: 'foodscience' } },
                  ...(userAuthorisedCategories.length 
                    ? [{ product_category_id: { [Op.in]: userAuthorisedCategories } }] 
                    : []
                  )
                ]
              }
            ]
          },
            include: [
              {
                model: this.productPhoto,
                as: "product_photos",
                where: { status: 1 },
                required: false,
              },
              {
                model: this.productVersion,
                as: "product_versions",
                required: false,
              },
            ],
            distinct: true,
            order: [
              ["id", "DESC"],
              ["product_photos", "default_image", "DESC"],
            ],
            limit,
            offset,
          };
      let productsData = await this.product.findAndCountAll(queryCheck);
      productsData = JSON.parse(JSON.stringify(productsData));

      if (productsData === null) {
        check = true;
      }
      return callback(check, productsData, "PRODUCT0012");
    } catch (error) {
      createLog(error, 'getProductsList', { "userId" :user_id, "keyword": keyword}, "productsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async deleteTeamMemberByProductId(
    id: number,
    callback: Function
  ): Promise<any> {
    try {
      let check = false;
      await this.productTeamMembers.destroy({
        where: { user_product_id: id },
      });
      return callback(check, null, "PRODUCT0099");
    } catch (error) {
      return callback(true, null, "GEN0004");
    }
  }

/**
 * Search for plant preparations by keyword, page, and size.
 *
 * @param {string} keyword - The keyword to search for.
 * @param {number} page - The page number.
 * @param {number} size - The number of results per page.
 * @param {Function} callback - The callback function to handle the results.
 * @returns {Promise<any>} - A promise containing the search results.
 */
public async searchPlantPreparationByKeyword(keyword: string, page: number, size: number, callback: Function): Promise<any> {
  try {
    // Initialize search condition object
    let condition: { [k: string]: any } = {};

    // Determine limit and offset for pagination
    const limit = size ? size : 20;
    const offset =
      page > 1
        ? (page - 1) * limit
        : parseInt(process.env.DEFAULT_RECORDS_OFFSET);

    // Define search criteria for the main entity
    condition.where = {
      status: 1,
    };

    // Define the attributes to select
    condition.attributes = [
      "id",
      "plant_id",
      "plant_part_id",
      "form_id",
    ];

    // Include associations (plant, plantImages)
    condition.include = [
      {
        model: this.plants,
        as: "plant",
        attributes: [
          "id",
          "name",
          "status",
        ],
        required: true,
        include: [
          {
            model: this.plantsImages,
            as: "plantImages",
            attributes: [
              "id",
              "plant_id",
              "file_name",
              "file_path",
              "default",
              "status",
              "created_at",
              "updated_at",
            ],
            where: {
              status: 1,
            },
            required: false,
          },
          {
            model: this.plantsFunctionalities,
            as: "plantsFunctionalities1",
            attributes: ["id", "plant_id", "plant_part_id", "plant_sub_part", "functionality_id", "explanation"],
            required: false,
            include: [
              {
                model: this.functionalities,
                as: "functionality",
                attributes: [["id", "functionality_id"], ["name", "functionality_name"]],
                required: false,
              },
            ],
          },
        ],
      },
      {
        model: this.plantsParts,
        as: "plantParts",
        attributes: ["id", "name"],
        where: {
          status: 1,
        },
        required: false,
      },
      {
        model: this.forms,
        as: "plantForms",
        attributes: ["id", "name"],
        where: {
          status: 1,
        },
        required: false,
      },
      {
        model: this.plantsPhysico,
        as: "plantPhysicochemicalProperties",
        attributes: [
          "melting_freezing_point",
          "boiling_point",
          "pka",
          "ph_maximum_concentration",
          "ec",
          "moisture",
          "coefficent_of_expansion",
          "porosity",
          "density",
          "flammability",
          "thermal_stability",
          "viscosity",
          "gelification_emulsification",
          "crystallization",
          "adhesive_strength",
          "cohesive_strength",
          "leavening_power",
          "mic_mlc_microbial",
          "oxidation",
          "compressive_strength",
          "tensile_strength",
          "shear_resistance",
          "impact",
          "others",
        ],
        required: false,
      },
    ];
    // Add dynamic 'where' condition for 'plants' association based on the presence of 'keyword'
    if (keyword) {
      condition.include[0].where = {
        name: {
          [Op.like]: `%${keyword}%`,
        },
      };
    }

    // Set distinct, order, limit, and offset
    condition.distinct = true;
    condition.order = [
      ["id", "DESC"],
      ['plant', 'plantImages', 'default', 'DESC'], // Order by plantImages.default in descending order
    ];
    condition.limit = limit;
    condition.offset = offset;

    // Use findAndCountAll to get the count and the rows
    let rows = await this.plantsExtraction.findAll(condition);
    rows = JSON.parse(JSON.stringify(rows))
    rows = rows.map((data)=>{
      const { plant, plantParts } = data;
      const { id } = plantParts;
      const { plantsFunctionalities1 } = plant;
      if (id && plantsFunctionalities1) {
        plant.plantsFunctionalities1 = plantsFunctionalities1
        .filter(({ plant_part_id })=>plant_part_id === id);
      }
      data.plant = plant;
      return data;
    })
    const count = rows.length;
    // Return the count and matching rows to the callback
    return callback(false, { count, rows }, "PRODUCT00124");
  } catch (error) {
    // Log the error and return an error response to the callback
    createLog(error, 'searchPlantPreparationByKeyword', { "keyword": keyword, "page": page, "limit": size }, "productsModel");
    return callback(true, null, "GEN0004");
  }
}

public async saveFilesDataForProduct(files: Array<any>, callback?: Function): Promise<any> {
  try {
    await this.productFile.bulkCreate(files);
    return callback && callback(false, null, "PRODUCT00133");
  } catch (error) {
    createLog(error, 'saveFilesDataForProduct', {
      "files": files
    }, "productsModel");
    return callback && callback(true, null, "GEN0004");
  }
}


public async deleteDocumentProduct(
  userId: number,
  productId: number,
  documentIds: Array<number>,
  callback?: Function
) {
  try {
    await this.productFile.update(
      { 
        status: 0,
        updated_by : userId 
      },
      {
        where: {
          user_product_id: productId,
          status: 1,
          id : {
            [Op.in]: documentIds
          }
        }
      }
    );
    return callback && callback(false, null, "PRODUCT00134");
  } catch (error) {
    createLog(error, 'deleteDocumentProduct', { "documentIds": documentIds, "productId": productId }, "productsModel");
    return callback && callback(true, null, "GEN0004");
  }
}
}
export default new product()