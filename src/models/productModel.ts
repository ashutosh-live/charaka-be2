import { DataTypes, Op, Sequelize } from 'sequelize';
import db from '../helpers/databaseConfig';
import * as mailer from "../helpers/mailer";
import apiResponse from '../helpers/apiResponse';
import userModel from './userModel';
import functionalityModel from './functionalityModel';
import additivesModel from './additivesModel';
import plantsModel from './plantsModel';

class productModel {
    private product;
    private productPhoto;
    private productAdditives;
    private sharedProduct;
    private productAdditiveReplacements;
    private productReplacementLogs;
    private productReplacementLogsFiles;
    private productReplacementLogsTags;

    constructor() {
        this.product = db.define("user_product", {
            id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            user_id: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            product_name: {
                type: DataTypes.STRING,
                allowNull: false
            },
            product_category_id: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            description: {
                type: DataTypes.STRING,
                allowNull: false
            },
            completed_by: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            completed_at: {
                type: DataTypes.DATE,
                allowNull: true
            },
            label_image_path: {
                type: DataTypes.STRING
            },
            status: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 1
            }
        }, {
            timestamps: false
        });
        this.productPhoto = db.define("user_product_photo", {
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
            photo_path: {
                type: DataTypes.STRING,
                allowNull: false
            },
            default_image: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
                allowNull: false
            },
            status: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 1
            }
        }, {
            timestamps: false
        });

        this.productAdditives = db.define("user_product_additives", {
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
            additive_name: {
                type: DataTypes.STRING,
                allowNull: false
            },
            additive_id: {
                type: DataTypes.INTEGER,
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
            updated_at: {
                type: DataTypes.DATE
            }
        }, {
            timestamps: false
        });

        this.sharedProduct = db.define("user_shared_products", {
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
            shared_with: {
                type: DataTypes.INTEGER,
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
            updated_at: {
                type: DataTypes.DATE
            }
        }, {
            timestamps: false
        });

        this.productAdditiveReplacements = db.define("user_product_additive_replacements", {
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
            additives_plant_replacement_id: {
                type: DataTypes.INTEGER,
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
            updated_at: {
                type: DataTypes.DATE
            }
        }, {
            timestamps: false
        });

        this.productReplacementLogs = db.define("user_product_replacement_logs", {
            id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            user_product_id: {
                type: DataTypes.INTEGER
            },
            user_product_additive_replacement_id: {
                type: DataTypes.INTEGER
            },
            comment: {
                type: DataTypes.TEXT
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
            updated_at: {
                type: DataTypes.DATE
            }
        }, {
            timestamps: false
        });

        this.productReplacementLogsFiles = db.define("user_product_replacement_log_files", {
            id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            user_product_replacement_log_id: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            file: {
                type: DataTypes.STRING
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
            updated_at: {
                type: DataTypes.DATE
            }
        }, {
            timestamps: false
        });

        this.productReplacementLogsTags = db.define("user_product_replacement_log_tags", {
            id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            user_product_replacement_log_id: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            tag: {
                type: DataTypes.STRING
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
            updated_at: {
                type: DataTypes.DATE
            }
        }, {
            timestamps: false
        });

        this.product.hasMany(this.productPhoto, { foreignKey: 'user_product_id', as: 'product_photos' });
        this.productPhoto.belongsTo(this.product, { foreignKey: 'id' });

        this.product.hasMany(this.productAdditives, { foreignKey: 'user_product_id', as: 'product_additives' });
        this.productAdditives.belongsTo(this.product, { foreignKey: 'id' });

        additivesModel.getAdditivesModel().hasMany(this.productAdditives, { as: 'additive', foreignKey: 'additive_id' });
        this.productAdditives.belongsTo(additivesModel.getAdditivesModel(), { foreignKey: 'additive_id' });

        this.productAdditives.belongsToMany(functionalityModel.getFunctionalitiesModel(), {
            through: additivesModel.getAdditivesFunctionalitiesModel(),
            uniqueKey: 'product_additive_functionalities',
            sourceKey: "additive_id",
            foreignKey: 'additive_id',
            otherKey: 'functionality_id',
        });

        this.product.belongsTo(userModel.getUserModel(), { foreignKey: 'user_id', as: 'product_users' });

        this.sharedProduct.belongsTo(this.product, { foreignKey: 'user_product_id', as: 'userProducts' });
        this.sharedProduct.belongsTo(userModel.getUserModel(), { foreignKey: 'shared_with' });

        additivesModel.getAdditivesPlantsReplacementsModel().belongsTo(this.productAdditives, { foreignKey: 'additive_id', targetKey: 'additive_id', as: 'productAdditve' });

        additivesModel.getAdditivesPlantsReplacementsModel().belongsTo(plantsModel.getPlantsExtractionModel(), { foreignKey: 'plant_extraction_id', as: 'plantExtractions' });

        plantsModel.getPlantsModel().hasMany(plantsModel.getPlantsExtractionModel(), { foreignKey: 'plant_id' });
        plantsModel.getPlantsExtractionModel().belongsTo(plantsModel.getPlantsModel(), { foreignKey: 'plant_id', as: 'plant' });

        additivesModel.getAdditivesPlantsReplacementsModel().belongsTo(plantsModel.getPlantsFunctionalitiesModel(), { foreignKey: 'plant_functionality_id', as: 'plantFunctionality' });
        plantsModel.getPlantsFunctionalitiesModel().belongsTo(functionalityModel.getFunctionalitiesModel(), { foreignKey: 'functionality_id', as: 'functionality' });

        plantsModel.getPlantsPartsModel().hasMany(plantsModel.getPlantsExtractionModel(), { foreignKey: 'plant_part_id' });
        plantsModel.getPlantsExtractionModel().belongsTo(plantsModel.getPlantsPartsModel(), { foreignKey: 'plant_part_id', as: 'plantParts' });

        plantsModel.getPlantsModel().hasMany(plantsModel.getPlantsImagesModel(), { foreignKey: 'plant_id', as: 'plantImages' });
        plantsModel.getPlantsImagesModel().belongsTo(plantsModel.getPlantsModel(), { foreignKey: 'id' });

        plantsModel.getPlantsFormsModel().hasMany(plantsModel.getPlantsExtractionModel(), { foreignKey: 'id', });
        plantsModel.getPlantsExtractionModel().belongsTo(plantsModel.getPlantsFormsModel(), { foreignKey: 'form_id', as: 'plantForms' });

        plantsModel.getPlantsExtractionModel().hasOne(plantsModel.getPlantsNutrionalModel(), { foreignKey: 'plant_extraction_id', sourceKey: 'id', as: 'plantNutrionalProperties' });
        plantsModel.getPlantsNutrionalModel().belongsTo(plantsModel.getPlantsExtractionModel(), { foreignKey: 'id' });

        plantsModel.getPlantsExtractionModel().hasOne(plantsModel.getPlantsPhysicoModel(), { foreignKey: 'plant_extraction_id', sourceKey: 'id', as: 'plantPhysicochemicalProperties' });
        plantsModel.getPlantsPhysicoModel().belongsTo(plantsModel.getPlantsExtractionModel(), { foreignKey: 'id' });

        plantsModel.getPlantsExtractionModel().hasOne(plantsModel.getPlantsOrganolepticModel(), { foreignKey: 'plant_extraction_id', sourceKey: 'id', as: 'plantOrganolepticSensoryProperties' });
        plantsModel.getPlantsOrganolepticModel().belongsTo(plantsModel.getPlantsExtractionModel(), { foreignKey: 'id' });

        plantsModel.getPlantsExtractionModel().hasOne(plantsModel.getPlantsAyurvedasModel(), { foreignKey: 'plant_extraction_id', sourceKey: 'id', as: 'plantAyurvedas' });
        plantsModel.getPlantsAyurvedasModel().belongsTo(plantsModel.getPlantsExtractionModel(), { foreignKey: 'id' });

        additivesModel.getAdditivesPlantsReplacementsModel().hasOne(this.productAdditiveReplacements, { foreignKey: 'additives_plant_replacement_id', as: 'productAdditiveReplacements' });
        this.productAdditiveReplacements.belongsTo(additivesModel.getAdditivesPlantsReplacementsModel(), { foreignKey: 'additives_plant_replacement_id' });

        // plantsModel.getPlantsExtractionModel().belongsToMany(functionalityModel.getFunctionalitiesModel(), {
        //     through: plantsModel.getPlantsFunctionalitiesModel(),
        //     uniqueKey: 'product_additive_extraction_replacements_functionalities2',
        //     sourceKey: "plant_part_id",
        //     foreignKey: 'plant_part_id',
        //     otherKey: 'functionality_id',
        // });
        this.productAdditiveReplacements.hasOne(this.productReplacementLogs, { foreignKey: 'user_product_additive_replacement_id', as: "productReplacementLog" })
        this.productReplacementLogs.hasMany(this.productReplacementLogsFiles, { foreignKey: 'user_product_replacement_log_id', as: 'productReplacementLogsFiles' });
        this.productReplacementLogs.hasMany(this.productReplacementLogsTags, { foreignKey: 'user_product_replacement_log_id', as: 'productReplacementLogsTags' });
    }

    public async addProduct(product: any, callback: Function) {
        try {
            const findProduct = await this.product.findAll({
                where: {
                    [Op.and]: [{
                        product_name: product.product_name,
                        user_id: product.user_id,
                        status: 1
                    }]
                }
            })
            if (findProduct.length === 0) {
                const productObj = await this.product.create({
                    product_name: product.product_name,
                    product_category_id: product.product_category_id,
                    user_id: product.user_id,
                    description: product.description,
                    status: product.status
                });
                return callback(false, productObj, "PRODUCT0001");
            } else {
                return callback(true, null, "PRODUCT0003");
            }
        } catch (error) {
            return callback(true, null, "GEN0004");
        }
    }

    public async saveFileData(user_id: number, productId: number, files: Array<any>, callback: Function) {
        try {
            let check = false;
            const findProduct = await this.product.findOne({ where: { [Op.and]: [{ id: productId, user_id, status: 1 }] } });
            if (!findProduct) {
                check = !findProduct;
                return callback(check, null, "PRODUCT0007");
            } else {
            const filesData = await this.productPhoto.bulkCreate(files);
            return callback(false, filesData, "PRODUCT0008");
            }
        } catch (error) {
            return callback(true, null, "GEN0004");
        }
    }

    public async deleteImageProduct(productId: number, imageIds: Array<number>, callback: Function) {
        try {
            const deleteWhereObj = {
                user_product_id: productId,
                status: 1

            }
            if (imageIds.length) {
                deleteWhereObj['id'] = imageIds;
            }
            await this.productPhoto.update({ status: 0 }, {
                where: deleteWhereObj
            });
            return callback(false, null, "PRODUCT0019");
        } catch (error) {
            return callback(true, null, "GEN0004");
        }
    };


    public async getProductsList(user_id: number, keyword: string, page: number, size: number, callback: Function): Promise<any> {
        try {
            let check = false;
            const limit = size ? size : parseInt(process.env.DEFAULT_RECORDS_LIMIT);
            const offset = page > 1 ? (page - 1) * limit : parseInt(process.env.DEFAULT_RECORDS_OFFSET);
            const queryCheck = keyword ? {
                where: {
                    [Op.and]: [{
                        user_id,
                        product_name: {
                            [Op.like]: `%${keyword}%`
                        },
                        status: 1
                    }]
                },
                include: [{
                    model: this.productPhoto,
                    as: 'product_photos',
                    where: { status: 1 },
                    required: false
                }],
                distinct: true,
                order: [
                    ["id", "DESC"],
                    ['product_photos', 'default_image', 'DESC']
                ],
                limit, offset
            } : {
                where: {
                    [Op.and]: [{
                        user_id,
                        status: 1
                    }]
                },
                include: [{
                    model: this.productPhoto,
                    as: "product_photos",
                    where: { status: 1 },
                    required: false
                }],
                distinct: true,
                order: [
                    ["id", "DESC"],
                    ['product_photos', 'default_image', 'DESC']
                ],
                limit, offset
            };
            let productsData = await this.product.findAndCountAll(queryCheck);
            productsData = JSON.parse(JSON.stringify(productsData));

            if (productsData === null) {
                check = true;
            }
            return callback(check, productsData, "PRODUCT0012")

        } catch (error) {
            return callback(true, null, "GEN0004")
        }
    }

    public async deleteProduct(user_id: number, productId: number, callback: Function): Promise<any> {
        try {
            let check = false;
            const findProduct = await this.product.findOne({ where: { [Op.and]: [{ id: productId, user_id, status: 1 }] } });
            if (!findProduct) {
                check = !findProduct;
                return callback(check, null, "PRODUCT0007");
            } else {
                await this.product.update({ status: 0 }, {
                    where: { id: productId, user_id, status: 1 }
                });
                await this.deleteImageProduct(productId, [], function (error: boolean, data: any, code: string) {
                    if (error) {
                        return callback(true, null, "GEN0004");
                    } else {
                        return callback(false, null, "PRODUCT0015");
                    }
                });
                return callback(check, null, "PRODUCT0015");
            }
        } catch (error) {
            return callback(true, null, "GEN0004");
        }
    }

    public async editProduct(product: any, callback: Function): Promise<any> {
        try {
            let error = false;
            const findProduct = await this.product.findOne({
                where: {
                    [Op.and]: [{
                        id: product.productId,
                        user_id: product.user_id,
                        status: 1
                    }]
                }
            });
            const findDuplicateProduct = await this.product.findOne({
                where: {
                    [Op.and]: [{
                        product_name: product.product_name,
                        user_id: product.user_id,
                        status: 1
                    }]
                }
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
                    updated_by: product.updatedBy
                }

                if (product.product_name) {
                    productObj.product_name = product.product_name;
                }

                if (product.product_category_id) {
                    productObj.product_category_id = product.product_category_id;
                }

                if (product.description) {
                    productObj.description = product.description;
                }
                if (product.status) {
                    productObj.status = product.status;
                }
                await this.product.update(productObj, {
                    where: {
                        [Op.and]: [{
                            id: product.productId,
                            user_id: product.user_id,
                            status: 1
                        }]
                    }
                });
                return callback(false, productObj, "PRODUCT0018");
            }
        } catch (error) {
            return callback(true, null, "GEN0004");
        }
    }

    public async getproductDetail(productId: number, callback: Function): Promise<any> {
        try {
            let check = false;
                const replacementData = await this.productAdditiveReplacements.findAll({
                    where:{
                        [Op.and]: [{
                            user_product_id: productId,
                            status: 1
                        }]
                    },
                    attributes: [["id", "user_product_additive_replacement_id"], "user_product_id", "additives_plant_replacement_id", "status"],
                    include: [
                        {
                            model: this.productReplacementLogs,
                            as: 'productReplacementLog',
                            where: {
                                user_product_id: productId,
                                status: 1
                            },
                            attributes: ["id"],
                            required: false
                        },
                        {
                            model: additivesModel.getAdditivesPlantsReplacementsModel(),
                            include: [
                                {
                                    model: plantsModel.getPlantsFunctionalitiesModel(),
                                    as: 'plantFunctionality',
                                    // attributes: [],
                                    required: false,
                                    include: [{
                                        model: functionalityModel.getFunctionalitiesModel(),
                                        as: 'functionality',
                                        attributes: [
                                            ['id', 'functionality_id'],
                                            ['name', 'functionality_name'],
                                            ['description', 'functionality_desc'],
                                            ['status', 'functionality_status']
                                        ],
                                        required: false
                                    }]
                                },
                                {
                                    model: plantsModel.getPlantsExtractionModel(),
                                    as: 'plantExtractions',
                                    attributes: ['id', 'plant_id', 'plant_part_id', 'form_id', 'preparation', 'status'],
                                    where: {
                                        status: 1
                                    },
                                    required: false,
                                    include: [
                                        {
                                            model: plantsModel.getPlantsModel(),
                                            as: 'plant',
                                            attributes: [
                                                ['id', 'plant_id'],
                                                ['name', 'plant_name']
                                            ],
                                            required: false,
                                            include: [
                                                {
                                                    model: plantsModel.getPlantsImagesModel(),
                                                    as: 'plantImages',
                                                    attributes: ['id', 'plant_id', 'file_name', 'file_path', 'default', 'status', 'created_at', 'updated_at'],
                                                    where: {
                                                        status: 1
                                                    },
                                                    required: false
                                                }

                                            ]
                                        },
                                        {
                                            model: plantsModel.getPlantsPartsModel(),
                                            as: 'plantParts',
                                            attributes: [
                                                ['name', 'plants_part_name']
                                            ],
                                            where: {
                                                status: 1
                                            },
                                            required: false
                                        },
                                        {
                                            model: plantsModel.getPlantsFormsModel(),
                                            as: 'plantForms',
                                            attributes: ['id', 'name', 'status'],
                                            where: {
                                                status: 1
                                            },
                                            required: false
                                        }
                                    ]
                                }]
                        }
                    ],
                    order: [["additives_plant_replacement_id", "DESC"], ['additives_plant_replacement', 'plantExtractions', 'plant', 'plantImages', 'default', 'DESC']]
                });
            
                let productData = await this.product.findOne({
                where: {
                        id: productId,
                        status: 1
                },
                include: [
                    {
                        model: this.productAdditives,
                        as: 'product_additives',
                        required: false,
                        where: {
                            status: 1
                        },
                        include: [
                            {
                                model: additivesModel.getAdditivesModel(),
                                as: 'additive'
                            },
                            {
                                model: functionalityModel.getFunctionalitiesModel(),
                                as: 'functionalities'
                            }
                        ]
                    },
                    {
                        model: this.productPhoto,
                        as: "product_photos",
                        required: false,
                        where: {
                            status: 1
                        }
                    }
                ],
                order: [['product_photos', 'default_image', 'DESC'], ["product_additives", "id", "DESC"]]
            });
            check = !productData;
            productData = JSON.parse(JSON.stringify(productData));
            productData['replacementData'] = replacementData;
            return callback(check, productData, !check ? "PRODUCT0020" : "PRODUCT0007");
        } catch (error) {
            return callback(true, null, "GEN0004")
        }
    }

    public checkIfProductExistsToUser(userId: number, productId: number): Promise<any>{
        return new Promise(async (resolve, reject) => {
            try {
                let whereQuery;
                const sharedProducts = await this.sharedProduct.findAll({
                    attributes: ['user_product_id'],
                    where: {
                        shared_with: userId,
                    }
                });
                if(sharedProducts && sharedProducts.length){
                    let sharedProductId = sharedProducts.map((product) => {
                        return product.user_product_id;
                    });
                    whereQuery = {
                        [Op.and]: [{
                            id: productId,
                            [Op.or]: {
                                user_id: userId,
                                id: {
                                    [Op.in]: sharedProductId,
                                }
                            },
                            status: 1
                        }]
                    }
                }else{
                    whereQuery = {
                            id: productId,
                            user_id: userId,
                            status: 1
                    }
                }
                let productData = await this.product.findOne({
                    attributes: ['id'],
                    where: whereQuery
                });
                if(!productData) reject("Product Not found");
                resolve(productData);
            } catch (error) {
                reject(error);
            }
        });
        
        
    }

    public async findProductAdditivesByProductId(productId: number): Promise<any> {
        return await this.productAdditives.findAll({
            where: {
                [Op.and]: [{
                    user_product_id: productId,
                    status: 1
                }]
            }
        });
    }

    private async findBulkProductAdditivesUsingArray(productId: number, additivesArray: string[]): Promise<any> {
        return await this.productAdditives.findAll({
            where: {
                [Op.and]: [{
                    user_product_id: productId,
                    additive_name: {
                        [Op.in]: additivesArray
                    },
                    status: 1
                }]
            },
            include: [
                {
                    model: additivesModel.getAdditivesModel(),
                    as: 'additive'
                },
                {
                    model: functionalityModel.getFunctionalitiesModel(),
                    as: 'functionalities'
                }
            ],
            order: [["id", "DESC"]]
        });
    }

    private async productLabelImagePathUpdate(productId: number, label_image_path: string): Promise<any> {
        return await this.product.update({ label_image_path }, {
            where: {
                [Op.and]: [{
                    id: productId,
                    status: 1
                }]
            }
        });
    }

    private async updatePreviousProductAdditivesStatus(productId: number): Promise<any> {
        return await this.productAdditives.update({ status: 0 }, {
            where: {
                [Op.and]: [{
                    user_product_id: productId,
                    status: 1
                }]
            }
        })
    }
    private async updateExistedProductAdditivesNamesStatus(productId: number, ingredients: string[]): Promise<any> {
        return await this.productAdditives.update({ status: 1 }, {
            where: {
                [Op.and]: [{
                    user_product_id: productId,
                    additive_name: {
                        [Op.in]: ingredients
                    },
                    status: 0
                }]
            }
        })
    }

    public async searchAndAddBulkProductAdditives(user_id: number, productId: number, label_image: any[], ingredients: string[], addIngredient: string, callback: Function): Promise<any> {
        try {
            let error = false;
            const findProduct = await this.product.findOne({
                where: {
                    [Op.and]: [{
                        id: productId,
                        user_id,
                        status: 1
                    }]
                }
            });
            if (!findProduct) {
                error = !findProduct;
                return callback(error, null, "PRODUCT0007");
            } else {
            if (label_image.length > 0 && addIngredient === "false") {
                await this.productLabelImagePathUpdate(productId, label_image[0].label_image_path);
            } else if (addIngredient === "false") {
                await this.productLabelImagePathUpdate(productId, "");
            }

            if (addIngredient === "false") {
                const FindExistingProductAdditivesByProductId = await this.findProductAdditivesByProductId(productId);
                if (FindExistingProductAdditivesByProductId.length > 0) {
                    await this.updatePreviousProductAdditivesStatus(productId);
                }
            }
            await this.updateExistedProductAdditivesNamesStatus(productId, ingredients);
            const SearchedProductAdditives = await this.findBulkProductAdditivesUsingArray(productId, ingredients);
            const SearchedAdditives = await additivesModel.getAdditivesModel().findAll({
                where: {
                    name: {
                        [Op.in]: ingredients
                    }
                }
            });
            let CheckNotSearchedAdditives: string[] = ingredients.filter((req: string) => !SearchedProductAdditives.some((res: any) => (req.toLowerCase() === res.dataValues.additive_name.toLowerCase())));

            if (CheckNotSearchedAdditives.length > 0) {
                let lowerCaseNames = CheckNotSearchedAdditives.map((obj: any) => obj.toLowerCase());
                let filterExistedNames = SearchedAdditives.map((obj: any) => obj.dataValues.name.toLowerCase());
                let filterNotExistedNames = lowerCaseNames.filter((value: any) => !filterExistedNames.includes(value)).map((additive_name: any) => additive_name);
                let FilterExistInDatabse = SearchedAdditives.filter((obj: any) => lowerCaseNames.includes(obj.dataValues.name.toLowerCase())).map((obj: any) => ({
                    user_product_id: productId,
                    additive_name: obj.dataValues.name,
                    additive_id: obj.dataValues.id,
                    status: 1
                }));
                let FilterNotExistInDatabse = CheckNotSearchedAdditives.filter((value: any) => !filterExistedNames.includes(value.toLowerCase())).map((additive_name: any) => ({
                    user_product_id: productId,
                    additive_name,
                    additive_id: null,
                    status: 1
                }));
                let InsertBulkNotSearchedProductAdditives: any = [...FilterExistInDatabse, ...FilterNotExistInDatabse];
                await this.productAdditives.bulkCreate(InsertBulkNotSearchedProductAdditives);
                const SearchedProductAdditivesFromAdditives = await this.findBulkProductAdditivesUsingArray(productId, filterExistedNames);
                const NotSearchedProductAdditives = await this.findBulkProductAdditivesUsingArray(productId, filterNotExistedNames);
                const searchedProductAdditives: any = SearchedProductAdditives.length > 0 ? [...SearchedProductAdditives, ...SearchedProductAdditivesFromAdditives] : SearchedProductAdditivesFromAdditives;
                return callback(false, { SearchedProductAdditives: searchedProductAdditives, NotSearchedProductAdditives }, "PRODUCT0021")
            } else {
                return callback(false, { SearchedProductAdditives, NotSearchedProductAdditives: [] }, "PRODUCT0021");
            }
            }
        } catch (error) {
            return callback(true, null, "GEN0004")
        }
    }

    public async editProductAdditive(user_id: number, productAdditive: any, callback: Function): Promise<any> {
        try {
            await this.deleteProductAdditive(user_id, productAdditive.user_product_id, productAdditive.id);
            await this.searchAndAddBulkProductAdditives(user_id, productAdditive.user_product_id, [], [productAdditive.additive_name], "true", function (error: boolean, data: any, code: string) {
                if (error) {
                    return callback(true, null, "GEN0004");
                } else {
                    return callback(false, data, "PRODUCT0022");
                }
            });
        } catch (e) {
            return callback(true, null, "GEN0004")
        }
    }

    public async deleteProductAdditive(user_id: number, productId: number, productAdditiveId: number, callback?: Function): Promise<any> {
        try {
            let error = false;
            const findProduct = await this.product.findOne({
                where: {
                    [Op.and]: [{
                        id: productId,
                        user_id,
                        status: 1
                    }]
                }
            });
            const findProductAdditive = await this.productAdditives.findOne({ where: { [Op.and]: [{ id: productAdditiveId, user_product_id: productId, status: 1 }] } });

            if (!findProduct) {
                error = !findProduct;
                return callback(error, null, "PRODUCT0007");
            } else if (!findProductAdditive) {
                error = !findProductAdditive;
                return callback(error, null, "PRODUCT0038");
            } else {
                await this.productAdditives.update({ status: 0 }, {
                    where: { [Op.and]: [{ id: productAdditiveId, status: 1 }] }
                });
                return callback && callback(false, null, "PRODUCT0023");
            }
        } catch (error) {
            return callback && callback(true, null, "GEN0004");
        }
    }

    public async updateDefaultImage(user_id: number, productId: number, imageId: number, callback: Function) {
        try {
            let error = false;
            const findProduct = await this.product.findOne({
                where: {
                    [Op.and]: [{
                        id: productId,
                        user_id,
                        status: 1
                    }]
                }
            });
            if (!findProduct) {
                error = !findProduct;
                return callback(error, null, "PRODUCT0007");
            } else {
            await this.productPhoto.update({ default_image: false }, {
                where: {
                    [Op.and]: [{
                        id: {
                            [Op.not]: imageId
                        },
                        user_product_id: productId,
                        status: 1
                    }]
                }
            });
                await this.productPhoto.update({ default_image: true }, {
                where: {
                    [Op.and]: [{
                        id: imageId,
                        user_product_id: productId,
                        status: 1
                    }]
                }
            });
                return callback(false, null, "PRODUCT0024");
            }
        } catch (error) {
            return callback(true, null, "GEN0004");
        }
    };

    public async updateStatusForCompleteProduct(productId: number, user_id: number, callback: Function) {
        try {
            const presentDateTime = new Date();
            let error = false;
            const findProduct = await this.product.findOne({
                where: {
                    [Op.and]: [{
                        id: productId,
                        user_id,
                        status: 1
                    }]
                }
            });
            if (!findProduct) {
                error = !findProduct;
                return callback(error, "PRODUCT0007");
            } else {
                await this.product.update({ completed_at: presentDateTime, completed_by: user_id }, {
                    where: {
                        [Op.and]: [{
                            id: productId,
                            user_id,
                            status: 1
                        }]
                    }
                });
                return callback(false, "PRODUCT0025");
            }
        } catch (error) {
            return callback(true, "GEN0004");
        }
    };

    public async addShareProduct(user_id: number, productId: number, encryptedProductId: string, emailsArray: string[], callback: Function): Promise<any> {
        try {
            let error = false;
            const findProduct = await this.product.findOne({ where: { [Op.and]: [{ id: productId, user_id, status: 1 }] } });
            if (!findProduct) {
                error = !findProduct;
                return callback(error, null, "PRODUCT0007")
            } else {
            const SharedWith = await this.sharedProduct.findAll({
                where: {
                    [Op.and]: [{
                        user_product_id: productId,
                        status: 1
                    }]
                }
            });
            const UserData = await userModel.getUserModel().findAll({
                where: {
                    [Op.and]: [{
                        id: {
                            [Op.ne]: user_id
                        },
                        email: {
                            [Op.in]: emailsArray
                        },
                        status: 1
                    }]
                }
            })
            const FilterEmailNotExistInDatabse: string[] = emailsArray.filter((req: string) => !UserData.some((res: any) => (req.toLowerCase() === res.dataValues.email.toLowerCase())));
            const filterExistedUserId = SharedWith.map((obj: any) => obj.dataValues.shared_with);
            const filterExistedEmails = UserData.filter((obj: any) => filterExistedUserId.includes(obj.dataValues.id)).map((obj: any) => obj.dataValues.email);
            const FilterEmailSharedWith = UserData.filter((obj: any) => !filterExistedUserId.includes(obj.dataValues.id)).map((obj: any) => obj.dataValues.email);
            const FilterEmailsExistInDatabse = UserData.filter((obj: any) => !filterExistedUserId.includes(obj.dataValues.id)).map((obj: any) => ({
                user_product_id: productId,
                shared_with: obj.dataValues.id,
                status: 1
            }));

            if (FilterEmailsExistInDatabse.length > 0) {
                await mailer.sendMultipleMail(process.env.EMAIL_ADDRESS, FilterEmailSharedWith, 'Share Product from Charaka', `Please find details below for the shared product <a href=${process.env.FE_APP_NAME + process.env.FE_PRODUCT_DETAIL_URL + encryptedProductId}>Product Link</a>`, (error: any, response: any) => {
                    if (error) {
                        return apiResponse.validationErrorWithData(response, 'GEN0004', error);
                    } else {
                        return apiResponse.successResponseWithData(response, "AUTH0019", FilterEmailSharedWith);
                    }
                });
                await this.sharedProduct.bulkCreate(FilterEmailsExistInDatabse);
                return callback(false, { EmailSharedWith: FilterEmailSharedWith, EmailAlreadySharedWith: filterExistedEmails, EmailNotExisted: FilterEmailNotExistInDatabse }, "PRODUCT0027");
            } else {
                return callback(false, { EmailSharedWith: FilterEmailSharedWith, EmailAlreadySharedWith: filterExistedEmails, EmailNotExisted: FilterEmailNotExistInDatabse }, "PRODUCT0027");
            }
            }
        } catch (e) {
            return callback(true, null, "GEN0004");
        }
    }

    public async getSharedProductsList(user_id: number, keyword: string, page: number, size: number, callback: Function): Promise<any> {
        try {
            let check = false;
            const limit = size ? size : parseInt(process.env.DEFAULT_RECORDS_LIMIT);
            const offset = page > 1 ? (page - 1) * limit : parseInt(process.env.DEFAULT_RECORDS_OFFSET);
            const queryCheck = {
                where: {
                    [Op.and]: [{
                        shared_with: user_id,
                        status: 1,
                    }]
                },
                include: [{
                    model: this.product,
                    as: 'userProducts',
                    where: {
                        status: 1,
                        ...(keyword ? {product_name: {[Op.like]: `%${keyword}%`}} : {})
                    },
                    required: true,
                    include: [
                        {
                            model: userModel.getUserModel(),
                            as: 'product_users',
                            where: {
                                status: 1
                            },
                            required: true,
                            attributes: [
                                ["id", "id"],
                                ["email", "email"],
                                ["first_name", "first_name"],
                                ["last_name", "last_name"],
                                "status"
                            ]
                        },
                        {
                            model: this.productPhoto,
                            as: 'product_photos',
                            required: false,
                            where: {
                                status: 1
                            }
                        }]
                }],
                distinct: true,
                order: [
                    ["id", "DESC"],
                    ['userProducts', 'product_photos', 'default_image', 'DESC']
                ],
                limit, offset
            };
            let sharedProductsData = await this.sharedProduct.findAndCountAll(queryCheck);
            sharedProductsData = JSON.parse(JSON.stringify(sharedProductsData));
            if (sharedProductsData === null) {
                check = true;
            }
            return callback(check, sharedProductsData, "PRODUCT0028")
        } catch (e) {
            return callback(true, null, "GEN0004");
        }
    }


    public async getEmailsProductAlreadyShareWithList(user_id: number, productId: number, callback: Function): Promise<any> {
        try {
            let error = false;
            const findProduct = await this.product.findOne({ where: { [Op.and]: [{ id: productId, user_id, status: 1 }] } });
            if (!findProduct) {
                error = !findProduct;
                return callback(error, null, "PRODUCT0007")
            } else {
            let ProductAlreadySharedWithEmailsData = await this.sharedProduct.findAll({
                where: {
                    [Op.and]: [{
                        user_product_id: productId,
                        status: 1
                    }]
                },
                include: {
                    model: userModel.getUserModel(),
                    where: { status: 1 },
                    required: false
                },
                order: [["id", "DESC"]]
            });
            ProductAlreadySharedWithEmailsData = JSON.parse(JSON.stringify(ProductAlreadySharedWithEmailsData));

            return callback(false, ProductAlreadySharedWithEmailsData, "PRODUCT0029")
            }
        } catch (e) {
            return callback(true, null, "GEN0004");
        }
    }

    public async RevokeEmailWithUserIdProductAlreadyShareWith(userId: number, productId: number, callback: Function): Promise<any> {
        try {
            await this.sharedProduct.update({ status: 0 }, { where: { [Op.and]: [{ shared_with: userId, user_product_id: productId, status: 1 }] } })
            return callback(false, {}, "PRODUCT0030")
        } catch (e) {
            return callback(true, null, "GEN0004");
        }
    }

    public async SearchProductReplacements(user_id: number, productId: number, additivesId: number[], callback: Function): Promise<any> {
        try {
            let error = false;
            const findProduct = await this.product.findOne({ where: { [Op.and]: [{ id: productId, user_id, status: 1 }] } });
            if (!findProduct) {
                error = !findProduct;
                return callback(error, null, "PRODUCT0007")
            } else {
            const FindAdditivesPlantsReplacements = await additivesModel.getAdditivesPlantsReplacementsModel().findAndCountAll({
                where: { additive_id: { [Op.in]: additivesId } },
                attributes: ["additive_id"],
                include: [
                    {
                        model: this.productAdditives,
                        as: 'productAdditve',
                        attributes: ["id", "user_product_id", "additive_name", "additive_id", "status"],
                        required: true,
                        include: [{
                            model: additivesModel.getAdditivesModel(),
                            attributes: ["id", 'name'],
                            required: true
                        }]
                    },
                    {
                        model: this.productAdditiveReplacements,
                        as: 'productAdditiveReplacements',
                        where: { [Op.and]: [{ user_product_id: productId, status: 1 }] },
                        required: false,
                        attributes: ["id", "user_product_id", "additives_plant_replacement_id", "status"]
                    },
                    {
                        model: plantsModel.getPlantsFunctionalitiesModel(),
                        as: 'plantFunctionality',
                        attributes: ["id", "plant_id", "plant_part_id", "functionality_id", "plant_sub_part", "source", "source_link", "edible_parts",
                            ["comment", "additionalInfo"],
                            ["bio_active_compounds", "bioActiveCompounds"],
                            ["explanation", "functionalityJustification"],
                            "status"
                        ],
                        required: false,
                        include: [{
                            model: functionalityModel.getFunctionalitiesModel(),
                            as: 'functionality',
                            attributes: [
                                ['id', 'functionality_id'],
                                ['name', 'functionality_name'],
                                ['description', 'functionality_desc'],
                                ['status', 'functionality_status']
                            ],
                            required: false
                        }]
                    },
                    {
                        model: plantsModel.getPlantsExtractionModel(),
                        as: 'plantExtractions',
                        attributes: ['id', 'plant_id', 'plant_part_id', 'form_id', 'preparation', 'status'],
                        where: {
                            status: 1
                        },
                        required: true,
                        include: [
                            {
                                model: plantsModel.getPlantsModel(),
                                as: 'plant',
                                attributes: [
                                    ['id', 'plant_id'],
                                    ['name', 'plant_name']
                                ],
                                required: true,
                                include: [
                                    {
                                        model: plantsModel.getPlantsImagesModel(),
                                        as: 'plantImages',
                                        attributes: ['id', 'plant_id', 'file_name', 'file_path', 'default', 'status', 'created_at', 'updated_at'],
                                        where: {
                                            status: 1
                                        },
                                        required: false
                                    }
                                ]
                            },
                            {
                                model: plantsModel.getPlantsPartsModel(),
                                as: 'plantParts',
                                attributes: [
                                    ['name', 'plants_part_name']
                                ],
                                where: {
                                    status: 1
                                },
                                required: false
                            },
                            {
                                model: plantsModel.getPlantsFormsModel(),
                                as: 'plantForms',
                                attributes: ['id', 'name', 'status'],
                                where: {
                                    status: 1
                                },
                                required: false
                            },
                            {
                                model: plantsModel.getPlantsAyurvedasModel(),
                                as: 'plantAyurvedas',
                                attributes: ['id', 'plant_id', 'plant_extraction_id', 'rasa', 'guna', 'dosha', 'panchabuta', 'temperature', 'created_at', 'updated_at'],
                                required: false
                            },
                            {
                                model: plantsModel.getPlantsNutrionalModel(),
                                as: 'plantNutrionalProperties',
                                attributes: ['calories', 'proteins', 'net_carbohydrates', 'free_sugars', 'sodium', 'total_fats', 'saturated_fats', 'mono_insaturated_fats', 'poly_insaturated_fats', 'trans_fats', 'cholesterol', 'total_fiber', 'soluble_fiber', 'insoluble_fiber', 'vitamins', 'minerals'],
                                required: false
                            },
                            {
                                model: plantsModel.getPlantsPhysicoModel(),
                                as: 'plantPhysicochemicalProperties',
                                attributes: ['melting_freezing_point', 'boiling_point', 'pka', 'ph_maximum_concentration', 'ec', 'moisture', 'coefficent_of_expansion', 'porosity', 'density', 'flammability', 'thermal_stability', 'viscosity', 'gelification_emulsification', 'crystallization', 'adhesive_strength', 'cohesive_strength', 'leavening_power', 'mic_mlc_microbial', 'oxidation', 'compressive_strength', 'tensile_strength', 'shear_resistance', 'impact', 'others'],
                                required: false
                            },
                            {
                                model: plantsModel.getPlantsOrganolepticModel(),
                                as: 'plantOrganolepticSensoryProperties',
                                attributes: ['form_shape_size', 'taste_purge_trap', 'juiciness', 'greasiness', 'texture', 'hardness', 'plasticity', 'elasticity', 'smell', 'sound', 'color_appearance'],
                                required: false
                            }
                        ]
                    }
                ],
                distinct: true,
                order: [["plant_extraction_id", "DESC"], ['plantExtractions', 'plant', 'plantImages', 'default', 'DESC']]
            });
            return callback(false, FindAdditivesPlantsReplacements, "PRODUCT0032")
            }
        } catch (error) {
            return callback(true, null, "GEN0004");
        }
    }

    public async AddProductReplacementToList(user_id: number, productId: number, additivePlantReplacementId: number, callback: Function): Promise<any> {
        try {
            let error = false;
            let productAdditiveReplacementData: any, data: any;
            const findProduct = await this.product.findOne({ where: { [Op.and]: [{ id: productId, user_id, status: 1 }] } });
            const findAdditivePlantReplacement = await additivesModel.getAdditivesPlantsReplacementsModel().findOne({ where: { id: additivePlantReplacementId } });
            const findDuplicateResult = await this.productAdditiveReplacements.findOne({ where: { [Op.and]: [{ user_product_id: productId, additives_plant_replacement_id: additivePlantReplacementId, status: 1 }] } });
            if (!findProduct) {
                error = !findProduct;
            } else if (!findAdditivePlantReplacement) {
                error = !findAdditivePlantReplacement;
            } else if (findDuplicateResult) {
                error = true;
            } else {
                productAdditiveReplacementData = await this.productAdditiveReplacements.create({ user_product_id: productId, additives_plant_replacement_id: additivePlantReplacementId });
            }
            if (productAdditiveReplacementData) {
                data = { id: productAdditiveReplacementData.id, user_product_id: productAdditiveReplacementData.user_product_id, additives_plant_replacement_id: productAdditiveReplacementData.additives_plant_replacement_id, status: productAdditiveReplacementData.status };
            }
            return callback(error, data, !findProduct && !findAdditivePlantReplacement ? "PRODUCT0005" : !findProduct ? "PRODUCT0007" : !findAdditivePlantReplacement ? "PRODUCT0042" : findDuplicateResult ? "PRODUCT0006" : "PRODUCT0033");
        } catch (error) {
            return callback(true, null, "GEN0004");
        }
    }

    public async getPopularProductsList(productIds: Array<number>, callback: Function) {
        try {
            let popularProductsData = await this.product.findAll({
                where: {
                    id: productIds,
                    status: 1
                },
                include: [{
                    model: this.productPhoto,
                    as: 'product_photos',
                    required: false,
                    where: {
                        status: 1
                    }
                }],
                order: [["id", "DESC"], ['product_photos', 'default_image', 'DESC']]
            });
            popularProductsData = JSON.parse(JSON.stringify(popularProductsData));
            return callback(false, popularProductsData, "PRODUCT0031")
        } catch (e) {
            return callback(true, null, "GEN0004");
        }
    }

    public async deleteProductReplacement(user_id: number, productId: number, productReplacementId: number, callback: Function): Promise<any> {
        try {
            let error = false;
            const findProduct = await this.product.findOne({ where: { [Op.and]: [{ id: productId, user_id, status: 1 }] } });
            const findProductAdditiveReplacement = await this.productAdditiveReplacements.findOne({ where: { [Op.and]: [{ id: productReplacementId, user_product_id: productId, status: 1 }] } });
            if (!findProduct) {
                error = !findProduct;
                return callback(error, null, "PRODUCT0007")
            } else if (!findProductAdditiveReplacement) {
                error = !findProductAdditiveReplacement;
                return callback(error, null, "PRODUCT0037");
            } else {
            const deleteWhereObj = {
                user_product_id: productId,
                id: productReplacementId,
                status: 1
            }
                await this.productAdditiveReplacements.update({ status: 0 }, {
                where: deleteWhereObj
                });
                return callback(false, null, "PRODUCT0034");
            }
        } catch (error) {
            return callback(true, null, "GEN0004");
        }
    };

    public async AddProductReplacementLog(user_id: number, replacementLogData: any, callback: Function): Promise<any> {
        try {
            let error = false;
            let productReplacementLogObj: any = {};
            const findProduct = await this.product.findOne({ where: { [Op.and]: [{ id: replacementLogData.productId, user_id, status: 1 }] } });
            const findProductAdditivesReplacement = await this.productAdditiveReplacements.findOne({ where: { [Op.and]: [{ id: replacementLogData.productAdditiveReplacementId, user_product_id: replacementLogData.productId, status: 1 }] } });
            const findProductReplacementLog = await this.productReplacementLogs.findOne({
                where: {
                    [Op.and]: [{
                        user_product_id: replacementLogData.productId,
                        user_product_additive_replacement_id: replacementLogData.productAdditiveReplacementId,
                        status: replacementLogData.status
                    }]
                }
            })
            if (!findProduct) {
                error = !findProduct;
            } else if (!findProductAdditivesReplacement) {
                error = !findProductAdditivesReplacement;
            } else if (findProductReplacementLog) {
                error = true;
            } else {
                productReplacementLogObj = await this.productReplacementLogs.create({
                    user_product_id: replacementLogData.productId,
                    user_product_additive_replacement_id: replacementLogData.productAdditiveReplacementId,
                    comment: replacementLogData.comment,
                    status: replacementLogData.status
                });
            }
            return callback(error, productReplacementLogObj, !findProduct && !findProductAdditivesReplacement ? "PRODUCT0036" : !findProduct ? "PRODUCT0007" : !findProductAdditivesReplacement ? "PRODUCT0037" : findProductReplacementLog ? "PRODUCT0006" : "PRODUCT0036");
        } catch (error) {
            return callback(true, null, "GEN0004");
        }
    }

    public async saveDataForFilesAndTags(replacementLogId: number, files: Array<any>, tags: string[], callback: Function): Promise<any> {
        try {
            if (files.length > 0 && tags.length > 0) {
                await this.saveFilesDataForProductReplacement(files);
                await this.saveTagsForProductReplacement(replacementLogId, tags, function (error: boolean, data: any, code: string) {
                    if (error) {
                        return callback(true, null, "GEN0004");
                    } else {
                        return callback(false, data, code);
                    }
                })
            } else {
                if (files.length > 0) {
                    await this.saveFilesDataForProductReplacement(files, function (error: boolean, data: any, code: string) {
                        if (error) {
                            return callback(true, null, "GEN0004");
                        } else {
                            return callback(false, data, code);
                        }
                    });
                } else if (replacementLogId && tags.length > 0) {
                    await this.saveTagsForProductReplacement(replacementLogId, tags, function (error: boolean, data: any, code: string) {
                        if (error) {
                            return callback(true, null, "GEN0004");
                        } else {
                            return callback(false, data, code);
                        }
                    })
                } else {
                    return callback(false, null, "PRODUCT0036");
                }
            }
        } catch (error) {
            return callback(true, null, "GEN0004");
        }
    }

    public async saveFilesDataForProductReplacement(files: Array<any>, callback?: Function): Promise<any> {
        try {
            await this.productReplacementLogsFiles.bulkCreate(files);
            return callback && callback(false, null, "PRODUCT0036");
        } catch (error) {
            return callback && callback(true, null, "GEN0004");
        }
    }

    public async saveTagsForProductReplacement(replacementLogId: number, tags: string[], callback: Function): Promise<any> {
        try {
            const findLogTag = await this.productReplacementLogsTags.findAll({
                where: {
                    [Op.and]: [{
                        user_product_replacement_log_id: replacementLogId,
                        tag: {
                            [Op.in]: tags
                        },
                        status: 1
                    }]
                }
            });
            const filterNewTags: string[] = tags.filter((req: string) => !findLogTag.some((res: any) => (req.toLowerCase() === res.dataValues.tag.toLowerCase())));
            const TagsDataObj = filterNewTags.map((tagName: string) => ({
                user_product_replacement_log_id: replacementLogId,
                tag: tagName,
                status: 1
            }))
            await this.productReplacementLogsTags.bulkCreate(TagsDataObj);
            return callback(false, null, "PRODUCT0036");
        } catch (error) {
            return callback(true, null, "GEN0004");
        }
    }

    public async getProductReplacementLogDetail(user_id: number, productId: number, productAdditiveReplacementId: number, productReplacementLogId: number, callback: Function): Promise<any> {
        try {
            let error = false;
            let getProductReplacementData: any;
            const findProduct = await this.product.findOne({ where: { [Op.and]: [{ id: productId, user_id, status: 1 }] } });
            const findProductAdditivesReplacement = await this.productAdditiveReplacements.findOne({ where: { [Op.and]: [{ id: productAdditiveReplacementId, status: 1 }] } });
            if (!findProduct) {
                error = !findProduct;
            } else if (!findProductAdditivesReplacement) {
                error = !findProductAdditivesReplacement;
            } else {
                getProductReplacementData = await this.productReplacementLogs.findOne({
                    where: {
                        [Op.and]: [{
                            id: productReplacementLogId,
                            user_product_id: productId,
                            user_product_additive_replacement_id: productAdditiveReplacementId,
                            status: 1
                        }]
                    },
                    include: [
                        {
                            model: this.productReplacementLogsFiles,
                            as: 'productReplacementLogsFiles',
                            where: { status: 1 },
                            required: false
                        },
                        {
                            model: this.productReplacementLogsTags,
                            as: 'productReplacementLogsTags',
                            where: { status: 1 },
                            required: false
                        }
                    ]
                });
            }
            return callback(error, getProductReplacementData, !findProduct && !findProductAdditivesReplacement ? "PRODUCT0036" : !findProduct ? "PRODUCT0007" : !findProductAdditivesReplacement ? "PRODUCT0037" : "PRODUCT0039")
        } catch (error) {
            return callback(true, null, "GEN0004");
        }
    }

    public async updateProductReplacementLog(user_id: number, replacementLogData: any, callback: Function): Promise<any> {
        try {
            let error = false;
            let updateProductReplacementLogObj: any = {};
            const findProduct = await this.product.findOne({ where: { [Op.and]: [{ id: replacementLogData.productId, user_id, status: 1 }] } });
            const findProductAdditivesReplacement = await this.productAdditiveReplacements.findOne({ where: { [Op.and]: [{ id: replacementLogData.productAdditiveReplacementId, user_product_id: replacementLogData.productId, status: 1 }] } });
            if (!findProduct) {
                error = !findProduct;
            } else if (!findProductAdditivesReplacement) {
                error = !findProductAdditivesReplacement;
            } else {
                let productreplacementLogDataObj: { [k: string]: any } = {};

                if (replacementLogData.comment) {
                    productreplacementLogDataObj.comment = replacementLogData.comment;
                }
                updateProductReplacementLogObj = await this.productReplacementLogs.update(productreplacementLogDataObj, {
                    where: {
                        [Op.and]: [{
                            id: replacementLogData.id,
                            user_product_id: replacementLogData.productId,
                            user_product_additive_replacement_id: replacementLogData.productAdditiveReplacementId,
                            status: 1
                        }]
                    }
                })
            }
            return callback(error, updateProductReplacementLogObj, !findProduct && !findProductAdditivesReplacement ? "PRODUCT0036" : !findProduct ? "PRODUCT0007" : !findProductAdditivesReplacement ? "PRODUCT0037" : "PRODUCT0040");
        } catch (error) {
            return callback(true, null, "GEN0004");
        }
    }

    public async updateDataForFilesAndTags(replacementLogId: number, files: Array<any>, tags: string[], fileIds: number[], callback: Function): Promise<any> {
        try {
            if (files.length > 0 && tags.length > 0 && fileIds.length > 0) {
                await this.updateFilesDataForProductReplacement(files);
                await this.deleteProductReplacementFilesOnUpdate(replacementLogId, fileIds)
                await this.updateTagsForProductReplacement(replacementLogId, tags, function (error: boolean, data: any, code: string) {
                    if (error) {
                        return callback(true, null, "GEN0004");
                    } else {
                        return callback(false, data, code);
                    }
                })
            } else {
                if (files.length > 0 && fileIds.length > 0) {
                    await this.deleteProductReplacementFilesOnUpdate(replacementLogId, fileIds);
                    await this.updateFilesDataForProductReplacement(files, function (error: boolean, data: any, code: string) {
                        if (error) {
                            return callback(true, null, "GEN0004");
                        } else {
                            return callback(false, data, code);
                        }
                    });
                } else if (replacementLogId && tags.length > 0 && fileIds.length > 0) {
                    await this.deleteProductReplacementFilesOnUpdate(replacementLogId, fileIds);
                    await this.updateTagsForProductReplacement(replacementLogId, tags, function (error: boolean, data: any, code: string) {
                        if (error) {
                            return callback(true, null, "GEN0004");
                        } else {
                            return callback(false, data, code);
                        }
                    })
                } else if (files.length > 0 && tags.length > 0) {
                    await this.updateFilesDataForProductReplacement(files);
                    await this.updateTagsForProductReplacement(replacementLogId, tags, function (error: boolean, data: any, code: string) {
                        if (error) {
                            return callback(true, null, "GEN0004");
                        } else {
                            return callback(false, data, code);
                        }
                    })
                } else if (files.length > 0) {
                    await this.updateFilesDataForProductReplacement(files, function (error: boolean, data: any, code: string) {
                        if (error) {
                            return callback(true, null, "GEN0004");
                        } else {
                            return callback(false, data, code);
                        }
                    });
                } else if (replacementLogId && tags.length > 0) {
                    await this.updateTagsForProductReplacement(replacementLogId, tags, function (error: boolean, data: any, code: string) {
                        if (error) {
                            return callback(true, null, "GEN0004");
                        } else {
                            return callback(false, data, code);
                        }
                    })
                } else if (fileIds.length > 0) {
                    await this.deleteProductReplacementFilesOnUpdate(replacementLogId, fileIds, function (error: boolean, data: any, code: string) {
                        if (error) {
                            return callback(true, null, "GEN0004");
                        } else {
                            return callback(false, data, code);
                        }
                    });
                } else {
                    return callback(false, null, "PRODUCT0040");
                }
            }
        } catch (error) {
            return callback(true, null, "GEN0004");
        }
    }

    public async updateFilesDataForProductReplacement(files: Array<any>, callback?: Function): Promise<any> {
        try {
            await this.productReplacementLogsFiles.bulkCreate(files);
            return callback && callback(false, null, "PRODUCT0040");
        } catch (error) {
            return callback && callback(true, null, "GEN0004");
        }
    }

    public async updateTagsForProductReplacement(replacementLogId: number, tags: string[], callback: Function): Promise<any> {
        try {
            await this.productReplacementLogsTags.update({ status: 0 }, {
                where: {
                    [Op.and]: [{
                        tag: {
                            [Op.notIn]: tags
                        },
                        user_product_replacement_log_id: replacementLogId,
                        status: 1
                    }]
                }
            });
            await this.productReplacementLogsTags.update({ status: 1 }, {
                where: {
                    [Op.and]: [{
                        tag: {
                            [Op.in]: tags
                        },
                        user_product_replacement_log_id: replacementLogId,
                    }]
                }
            });
            const findLogTag = await this.productReplacementLogsTags.findAll({
                where: {
                    [Op.and]: [{
                        user_product_replacement_log_id: replacementLogId,
                        tag: {
                            [Op.in]: tags
                        },
                        status: 1
                    }]
                }
            });
            const filterNewTags: string[] = tags.filter((req: string) => !findLogTag.some((res: any) => (req.toLowerCase() === res.dataValues.tag.toLowerCase())));
            const TagsDataObj = filterNewTags.map((tagName: string) => ({
                user_product_replacement_log_id: replacementLogId,
                tag: tagName,
                status: 1
            }))
            await this.productReplacementLogsTags.bulkCreate(TagsDataObj);
            return callback(false, null, "PRODUCT0040");
        } catch (error) {
            return callback(true, null, "GEN0004");
        }
    }
    public async deleteProductReplacementFilesOnUpdate(replacementLogId: number, fileIds: number[], callback?: Function): Promise<any> {
        try {
            await this.productReplacementLogsFiles.update({ status: 0 }, {
                where: {
                    [Op.and]: [{
                        id: {
                            [Op.in]: fileIds
                        },
                        user_product_replacement_log_id: replacementLogId,
                        status: 1
                    }]
                }
            })
            return callback && callback(false, null, "PRODUCT0040");
        } catch (error) {
            return callback && callback(true, null, "GEN0004");
        }
    }

    public async getProductReplacementDetail(user_id: number, productId: number, additivePlantReplacementId: number, callback: Function): Promise<any> {
        try {
            let error = false;
            let productAdditivePlantReplacementDetail: any;
            const findProduct = await this.product.findOne({ where: { [Op.and]: [{ id: productId, user_id, status: 1 }] } });
            const findAdditivePlantReplacement = await additivesModel.getAdditivesPlantsReplacementsModel().findOne({ where: { id: additivePlantReplacementId } });
            if (!findProduct) {
                error = !findProduct;
            } else if (!findAdditivePlantReplacement) {
                error = !findAdditivePlantReplacement;
            } else {
                productAdditivePlantReplacementDetail = await additivesModel.getAdditivesPlantsReplacementsModel().findOne({
                    where: { id: additivePlantReplacementId },
                    attributes: ["id", "additive_id", "plant_extraction_id", "plant_functionality_id"],
                    include: [
                        {
                            model: plantsModel.getPlantsFunctionalitiesModel(),
                            as: 'plantFunctionality',
                            attributes: ["id", "plant_id", "plant_part_id", "functionality_id", "plant_sub_part", "source", "source_link", "edible_parts",
                                ["comment", "additionalInfo"],
                                ["bio_active_compounds", "bioActiveCompounds"],
                                ["explanation", "functionalityJustification"],
                                "status"
                            ],
                            required: false,
                            include: [{
                                model: functionalityModel.getFunctionalitiesModel(),
                                as: 'functionality',
                                attributes: [
                                    ['id', 'functionality_id'],
                                    ['name', 'functionality_name'],
                                    ['description', 'functionality_desc'],
                                    ['status', 'functionality_status']
                                ],
                                required: false
                            }]
                        },
                        {
                            model: plantsModel.getPlantsExtractionModel(),
                            as: 'plantExtractions',
                            attributes: ['id', 'plant_id', 'plant_part_id', 'form_id', 'preparation', 'status'],
                            where: {
                                status: 1
                            },
                            required: true,
                            include: [
                                {
                                    model: plantsModel.getPlantsModel(),
                                    as: 'plant',
                                    attributes: [
                                        ['id', 'plant_id'],
                                        ['name', 'plant_name'],
                                        ['scientific_name', 'plant_scientific_name'],
                                        ['family', 'plant_family_name'],
                                        ['species', 'plant_species_name'],
                                        ['genus', 'plant_genus_name']
                                    ],
                                    required: true,
                                    include: [
                                        {
                                            model: plantsModel.getPlantsImagesModel(),
                                            as: 'plantImages',
                                            attributes: ['id', 'plant_id', 'file_name', 'file_path', 'default', 'status', 'created_at', 'updated_at'],
                                            where: {
                                                status: 1
                                            },
                                            required: false
                                        }
                                    ]
                                },
                                {
                                    model: plantsModel.getPlantsPartsModel(),
                                    as: 'plantParts',
                                    attributes: [
                                        ['name', 'plants_part_name']
                                    ],
                                    where: {
                                        status: 1
                                    },
                                    required: false
                                },
                                {
                                    model: plantsModel.getPlantsFormsModel(),
                                    as: 'plantForms',
                                    attributes: ['id', 'name', 'status'],
                                    where: {
                                        status: 1
                                    },
                                    required: false
                                },
                                {
                                    model: plantsModel.getPlantsNutrionalModel(),
                                    as: 'plantNutrionalProperties',
                                    attributes: ['calories', 'proteins', 'net_carbohydrates', 'free_sugars', 'sodium', 'total_fats', 'saturated_fats', 'mono_insaturated_fats', 'poly_insaturated_fats', 'trans_fats', 'cholesterol', 'total_fiber', 'soluble_fiber', 'insoluble_fiber', 'vitamins', 'minerals'],
                                    required: false
                                },
                                {
                                    model: plantsModel.getPlantsPhysicoModel(),
                                    as: 'plantPhysicochemicalProperties',
                                    attributes: ['melting_freezing_point', 'boiling_point', 'pka', 'ph_maximum_concentration', 'ec', 'moisture', 'coefficent_of_expansion', 'porosity', 'density', 'flammability', 'thermal_stability', 'viscosity', 'gelification_emulsification', 'crystallization', 'adhesive_strength', 'cohesive_strength', 'leavening_power', 'mic_mlc_microbial', 'oxidation', 'compressive_strength', 'tensile_strength', 'shear_resistance', 'impact', 'others'],
                                    required: false
                                },
                                {
                                    model: plantsModel.getPlantsOrganolepticModel(),
                                    as: 'plantOrganolepticSensoryProperties',
                                    attributes: ['form_shape_size', 'taste_purge_trap', 'juiciness', 'greasiness', 'texture', 'hardness', 'plasticity', 'elasticity', 'smell', 'sound', 'color_appearance'],
                                    required: false
                                }
                            ]
                        }
                    ],
                })
            }

            return callback(error, productAdditivePlantReplacementDetail ? productAdditivePlantReplacementDetail : null, !findProduct && !findAdditivePlantReplacement ? "PRODUCT0005" : !findProduct ? "PRODUCT0007" : !findAdditivePlantReplacement ? "PRODUCT0042" : "PRODUCT0041");
        } catch (error) {
            return callback(true, null, "GEN0004");
        }
    }
}
export default new productModel();
