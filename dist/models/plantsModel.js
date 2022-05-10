"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const databaseConfig_1 = require("../helpers/databaseConfig");
const foodCategoryModel_1 = require("./foodCategoryModel");
const moment = require("moment");
const _ = require("lodash");
class Plants {
    constructor() {
        this.plants = databaseConfig_1.default.define("plants", {
            id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            name: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false
            },
            scientific_name: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false
            },
            part_of_the_plant: {
                type: sequelize_1.DataTypes.STRING,
            },
            species: {
                type: sequelize_1.DataTypes.STRING,
            },
            image_link: {
                type: sequelize_1.DataTypes.TEXT,
            },
            genus: {
                type: sequelize_1.DataTypes.STRING,
            },
            family: {
                type: sequelize_1.DataTypes.STRING,
            },
            edible_rating: {
                type: sequelize_1.DataTypes.STRING,
            },
            description: {
                type: sequelize_1.DataTypes.STRING,
            },
            edible_parts: {
                type: sequelize_1.DataTypes.STRING,
            },
            source_database: {
                type: sequelize_1.DataTypes.STRING,
            },
            source_database_id: {
                type: sequelize_1.DataTypes.STRING,
            },
            status: {
                type: sequelize_1.DataTypes.INTEGER,
                defaultValue: 0
            },
            created_at: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false,
                defaultValue: sequelize_1.DataTypes.NOW
            },
            created_by: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
            },
            updated_at: {
                type: sequelize_1.DataTypes.DATE
            },
            updated_by: {
                type: sequelize_1.DataTypes.INTEGER,
            },
        }, {
            timestamps: false
        });
        this.plantsTasks = databaseConfig_1.default.define("plants_tasks", {
            id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            plant_id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false
            },
            assigned_to: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false
            },
            research_stage_id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false
            },
            comment: {
                type: sequelize_1.DataTypes.STRING,
            },
            due_date: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false
            },
            completed_at: {
                type: sequelize_1.DataTypes.DATE,
            },
            status: {
                type: sequelize_1.DataTypes.INTEGER,
                defaultValue: 0
            },
            created_at: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false,
                defaultValue: sequelize_1.DataTypes.NOW
            },
            created_by: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
            },
            updated_at: {
                type: sequelize_1.DataTypes.DATE
            },
            updated_by: {
                type: sequelize_1.DataTypes.INTEGER,
            },
        }, {
            timestamps: false
        });
        this.researchStages = databaseConfig_1.default.define("research_stages", {
            id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            name: {
                type: sequelize_1.DataTypes.STRING,
            },
            status: {
                type: sequelize_1.DataTypes.INTEGER,
                defaultValue: 0
            },
            created_at: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false,
                defaultValue: sequelize_1.DataTypes.NOW
            },
            created_by: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
            },
            updated_at: {
                type: sequelize_1.DataTypes.DATE
            },
            updated_by: {
                type: sequelize_1.DataTypes.INTEGER,
            },
        }, {
            timestamps: false
        });
        this.plantsRegions = databaseConfig_1.default.define("plants_regions", {
            id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            plant_id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
            },
            region_id: {
                type: sequelize_1.DataTypes.INTEGER,
                defaultValue: 0,
                allowNull: false,
            },
            created_at: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false,
                defaultValue: sequelize_1.DataTypes.NOW
            },
            created_by: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
            },
            updated_by: {
                type: sequelize_1.DataTypes.INTEGER,
            },
        }, {
            timestamps: false
        });
        this.plantsFunctionalities = databaseConfig_1.default.define("plants_functionalities", {
            id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            plant_id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
            },
            functionality_id: {
                type: sequelize_1.DataTypes.INTEGER,
                defaultValue: 0,
                allowNull: false,
            },
            explanation: {
                type: sequelize_1.DataTypes.STRING,
            },
            bio_active_compounds: {
                type: sequelize_1.DataTypes.STRING,
            },
            editable_parts: {
                type: sequelize_1.DataTypes.STRING,
            },
            source: {
                type: sequelize_1.DataTypes.STRING,
            },
            comment: {
                type: sequelize_1.DataTypes.STRING,
            },
            created_at: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false,
                defaultValue: sequelize_1.DataTypes.NOW
            },
            created_by: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
            },
            updated_at: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false,
                defaultValue: sequelize_1.DataTypes.NOW
            },
            updated_by: {
                type: sequelize_1.DataTypes.INTEGER,
            },
        }, {
            timestamps: false
        });
        this.status = databaseConfig_1.default.define("statuses", {
            id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            name: {
                type: sequelize_1.DataTypes.STRING,
            },
            status: {
                type: sequelize_1.DataTypes.INTEGER,
            },
            created_at: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false,
                defaultValue: sequelize_1.DataTypes.NOW
            },
            created_by: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
            },
            updated_at: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false,
                defaultValue: sequelize_1.DataTypes.NOW
            },
            updated_by: {
                type: sequelize_1.DataTypes.INTEGER,
            },
        }, {
            timestamps: false
        });
        this.plantsImages = databaseConfig_1.default.define("plants_images", {
            id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            plant_id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
            },
            file_name: {
                type: sequelize_1.DataTypes.STRING,
            },
            file_path: {
                type: sequelize_1.DataTypes.STRING,
            },
            default: {
                type: sequelize_1.DataTypes.INTEGER,
            },
            status: {
                type: sequelize_1.DataTypes.INTEGER,
            },
            created_at: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false,
                defaultValue: sequelize_1.DataTypes.NOW
            },
            created_by: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
            },
            updated_at: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false,
                defaultValue: sequelize_1.DataTypes.NOW
            },
            updated_by: {
                type: sequelize_1.DataTypes.INTEGER,
            },
        }, {
            timestamps: false
        });
        this.plantsPhysico = databaseConfig_1.default.define("plants_physicochemical_properties", {
            id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            plant_id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
            },
            melting_freezing_point: {
                type: sequelize_1.DataTypes.STRING,
            },
            boiling_point: {
                type: sequelize_1.DataTypes.STRING,
            },
            pka: {
                type: sequelize_1.DataTypes.INTEGER,
            },
            ph_maximum_concentration: {
                type: sequelize_1.DataTypes.STRING,
            },
            ec: {
                type: sequelize_1.DataTypes.STRING,
            },
            moisture: {
                type: sequelize_1.DataTypes.INTEGER,
            },
            coefficent_of_expansion: {
                type: sequelize_1.DataTypes.STRING,
            },
            porosity: {
                type: sequelize_1.DataTypes.STRING,
            },
            density: {
                type: sequelize_1.DataTypes.INTEGER,
            },
            flammability: {
                type: sequelize_1.DataTypes.STRING,
            },
            thermal_stability: {
                type: sequelize_1.DataTypes.STRING,
            },
            viscosity: {
                type: sequelize_1.DataTypes.INTEGER,
            },
            gelification_emulsification: {
                type: sequelize_1.DataTypes.STRING,
            },
            crystallization: {
                type: sequelize_1.DataTypes.INTEGER,
            },
            adhesive_strength: {
                type: sequelize_1.DataTypes.STRING,
            },
            cohesive_strength: {
                type: sequelize_1.DataTypes.STRING,
            },
            leavening_power: {
                type: sequelize_1.DataTypes.INTEGER,
            },
            mic_mlc_microbial: {
                type: sequelize_1.DataTypes.STRING,
            },
            oxidation: {
                type: sequelize_1.DataTypes.INTEGER,
            },
            compressive_strength: {
                type: sequelize_1.DataTypes.STRING,
            },
            tensile_strength: {
                type: sequelize_1.DataTypes.STRING,
            },
            shear_resistance: {
                type: sequelize_1.DataTypes.INTEGER,
            },
            impact: {
                type: sequelize_1.DataTypes.INTEGER,
            },
            others: {
                type: sequelize_1.DataTypes.INTEGER,
            },
            created_at: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false,
                defaultValue: sequelize_1.DataTypes.NOW
            },
            created_by: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
            },
            updated_at: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false,
                defaultValue: sequelize_1.DataTypes.NOW
            },
            updated_by: {
                type: sequelize_1.DataTypes.INTEGER,
            },
        }, {
            timestamps: false
        });
        this.plantsNutrional = databaseConfig_1.default.define("plants_nutrional_properties", {
            id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            plant_id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
            },
            calories: {
                type: sequelize_1.DataTypes.STRING,
            },
            proteins: {
                type: sequelize_1.DataTypes.STRING,
            },
            net_carbohydrates: {
                type: sequelize_1.DataTypes.INTEGER,
            },
            free_sugars: {
                type: sequelize_1.DataTypes.STRING,
            },
            sodium: {
                type: sequelize_1.DataTypes.STRING,
            },
            total_fats: {
                type: sequelize_1.DataTypes.INTEGER,
            },
            saturated_fats: {
                type: sequelize_1.DataTypes.STRING,
            },
            mono_insaturated_fats: {
                type: sequelize_1.DataTypes.STRING,
            },
            poly_insaturated_fats: {
                type: sequelize_1.DataTypes.INTEGER,
            },
            trans_fats: {
                type: sequelize_1.DataTypes.STRING,
            },
            cholesterol: {
                type: sequelize_1.DataTypes.STRING,
            },
            total_fiber: {
                type: sequelize_1.DataTypes.INTEGER,
            },
            soluble_fiber: {
                type: sequelize_1.DataTypes.STRING,
            },
            insoluble_fiber: {
                type: sequelize_1.DataTypes.INTEGER,
            },
            vitamins: {
                type: sequelize_1.DataTypes.STRING,
            },
            minerals: {
                type: sequelize_1.DataTypes.STRING,
            },
            created_at: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false,
                defaultValue: sequelize_1.DataTypes.NOW
            },
            created_by: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
            },
            updated_at: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false,
                defaultValue: sequelize_1.DataTypes.NOW
            },
            updated_by: {
                type: sequelize_1.DataTypes.INTEGER,
            },
        }, {
            timestamps: false
        });
        this.plantsOrganoleptic = databaseConfig_1.default.define("plants_organoleptic_sensory_properties", {
            id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            plant_id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
            },
            form_shape_size: {
                type: sequelize_1.DataTypes.STRING,
            },
            taste_purge_trap: {
                type: sequelize_1.DataTypes.STRING,
            },
            juiciness: {
                type: sequelize_1.DataTypes.INTEGER,
            },
            greasiness: {
                type: sequelize_1.DataTypes.STRING,
            },
            texture: {
                type: sequelize_1.DataTypes.STRING,
            },
            hardness: {
                type: sequelize_1.DataTypes.STRING,
            },
            plasticity: {
                type: sequelize_1.DataTypes.STRING,
            },
            elasticity: {
                type: sequelize_1.DataTypes.STRING,
            },
            sound: {
                type: sequelize_1.DataTypes.STRING,
            },
            smell: {
                type: sequelize_1.DataTypes.INTEGER,
            },
            color_appearance: {
                type: sequelize_1.DataTypes.STRING,
            },
            created_at: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false,
                defaultValue: sequelize_1.DataTypes.NOW
            },
            created_by: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
            },
            updated_at: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false,
                defaultValue: sequelize_1.DataTypes.NOW
            },
            updated_by: {
                type: sequelize_1.DataTypes.INTEGER,
            },
        }, {
            timestamps: false
        });
        this.plantsCat = databaseConfig_1.default.define("plants_product_categories", {
            id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            plant_id: {
                type: sequelize_1.DataTypes.INTEGER,
            },
            product_category_id: {
                type: sequelize_1.DataTypes.INTEGER,
            },
            status: {
                type: sequelize_1.DataTypes.INTEGER,
            },
            created_at: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false,
                defaultValue: sequelize_1.DataTypes.NOW
            },
            created_by: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
            },
            updated_at: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false,
                defaultValue: sequelize_1.DataTypes.NOW
            },
            updated_by: {
                type: sequelize_1.DataTypes.INTEGER,
            },
        }, {
            timestamps: false
        });
        this.plantsFoodCategories = databaseConfig_1.default.define("plants_food_categories", {
            id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            plant_id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false
            },
            food_category_id: {
                type: sequelize_1.DataTypes.INTEGER,
            },
            status: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 0
            },
            created_at: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false,
                defaultValue: sequelize_1.DataTypes.NOW
            },
            created_by: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
            },
            updated_at: {
                type: sequelize_1.DataTypes.DATE
            },
            updated_by: {
                type: sequelize_1.DataTypes.INTEGER,
            },
        }, {
            timestamps: false
        });
        this.plants.hasOne(this.plantsTasks, { as: 'plants_task', foreignKey: 'plant_id' });
        this.plantsTasks.belongsTo(this.plants, { foreignKey: 'id' });
        this.status.hasMany(this.plants, { foreignKey: 'id' });
        this.plants.belongsTo(this.status, { as: 'statusTable', foreignKey: 'status' });
        // this.researchStages.hasMany(this.plantsTasks,{foreignKey: 'research_stage_id'});
        // this.plantsTasks.belongsTo(this.researchStages,{foreignKey: 'research_stage_id'});
    }
    addPlants(plantSet, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let error = true;
                let dbSet = {
                    name: plantSet.commonName,
                    scientific_name: plantSet.scientificName,
                    part_of_the_plant: plantSet.partOfThePlant,
                    species: plantSet.species,
                    genus: plantSet.genus,
                    family: plantSet.family,
                    edible_rating: plantSet.edibleRating,
                    description: plantSet.description,
                    edible_parts: plantSet.edibleParts,
                    status: plantSet.status,
                    created_by: plantSet.createdBy,
                    created_at: plantSet.createdAt
                };
                let plantData = yield this.plants.create(dbSet);
                if (plantData.id) {
                    foodCategoryModel_1.default.plantMapWithFoodCat({ plantId: plantData.id, foodCategoryId: plantSet.foodCategoryId, createdBy: plantSet.createdBy, createdAt: plantSet.createdAt }, function (err, code) {
                        if (!err) {
                            error = false;
                        }
                        return callback(error, plantData.id);
                    });
                }
                else {
                    return callback(error, null);
                }
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
    updatePlants(plantSet, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let error = false;
                let dbSet = {
                    updated_at: plantSet.updatedAt,
                    updated_by: plantSet.updatedBy
                };
                if (plantSet.commonName) {
                    dbSet.name = plantSet.commonName;
                }
                if (plantSet.scientificName) {
                    dbSet.scientific_name = plantSet.scientificName;
                }
                if (plantSet.partOfThePlant) {
                    dbSet.part_of_the_plant = plantSet.partOfThePlant;
                }
                if (plantSet.species) {
                    dbSet.species = plantSet.species;
                }
                if (plantSet.genus) {
                    dbSet.genus = plantSet.genus;
                }
                if (plantSet.family) {
                    dbSet.family = plantSet.family;
                }
                if (plantSet.edibleRating) {
                    dbSet.edible_rating = plantSet.edibleRating;
                }
                if (plantSet.edibleParts) {
                    dbSet.edible_parts = plantSet.edibleParts;
                }
                if (plantSet.status) {
                    dbSet.status = plantSet.status;
                }
                yield this.plants.update(dbSet, {
                    where: {
                        id: plantSet.plantId
                    }
                });
                return callback(error, plantSet.plantId);
            }
            catch (error) {
                console.log(error);
                return callback(true, error);
            }
        });
    }
    getPlantDetail(plantId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let check = false;
                let plantData = yield this.plants.findOne({
                    where: { id: plantId }
                });
                plantData = JSON.parse(JSON.stringify(plantData));
                if (plantData === null) {
                    check = true;
                }
                return callback(check, plantData, "PLANT0004");
            }
            catch (error) {
                console.log(error);
                return callback(true, null, "GEN0004");
            }
        });
    }
    getPlantList(callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let check = false;
                let plantsData = yield this.plants.findAll();
                plantsData = JSON.parse(JSON.stringify(plantsData));
                if (plantsData === null) {
                    check = true;
                }
                return callback(check, plantsData, "PLANT0005");
            }
            catch (error) {
                return callback(true, null, "GEN0004");
            }
        });
    }
    updatePlantTask(request, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let insertData = [];
                let count = 1;
                request.body.forEach((element) => __awaiter(this, void 0, void 0, function* () {
                    let plantData = yield this.plantsTasks.findOne({
                        where: { plant_id: element.plantId }
                    });
                    if (plantData == null) {
                        insertData.push({
                            plant_id: element.plantId ? element.plantId : null,
                            assigned_to: element.assignedTo ? element.assignedTo : null,
                            research_stage_id: element.researchStageId ? element.researchStageId : null,
                            comment: element.comment ? element.comment : null,
                            due_date: element.dueDate ? moment(element.dueDate).format("YYYY-MM-DD HH:mm:ss") : null,
                            status: element.status ? element.status : 1,
                            created_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
                            created_by: request.headers.userId ? request.headers.userId : 0
                        });
                    }
                    else {
                        let tempDataSet = {
                            plant_id: element.plantId ? element.plantId : null,
                            updated_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
                            updated_by: request.headers.userId ? request.headers.userId : 0
                        };
                        if (element.assignedTo) {
                            tempDataSet.assigned_to = element.assignedTo;
                        }
                        if (element.researchStageId) {
                            tempDataSet.research_stage_id = element.researchStageId;
                        }
                        if (element.comment) {
                            tempDataSet.comment = element.comment;
                        }
                        if (element.dueDate) {
                            tempDataSet.due_date = element.dueDate;
                        }
                        if (element.status) {
                            tempDataSet.status = element.status;
                        }
                        if (element.completedAt) {
                            tempDataSet.completed_at = element.completedAt;
                        }
                        yield this.plantsTasks.update(tempDataSet, {
                            where: {
                                plant_id: element.plantId
                            }
                        });
                    }
                    if (element.plantStatusId) {
                        yield this.plants.update({ status: element.plantStatusId }, {
                            where: {
                                id: element.plantId
                            }
                        });
                    }
                    if (count == request.body.length) {
                        if (insertData.length > 0) {
                            yield this.plantsTasks.bulkCreate(insertData);
                        }
                        return callback(false);
                    }
                    count++;
                }));
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
    plantIdIsExist(id, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let check = false;
                let queryObject = { id: id, status: 1 };
                let categoryData = yield this.plants.findOne({
                    where: queryObject
                });
                if (categoryData !== null) {
                    check = true;
                }
                return callback(check, null);
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
    // public async getPlantTaskList(request: Request, callback: Function): Promise<any>{
    // 	try {
    // 		let limit = request.body.limit ? request.body.limit : 10;
    // 		let page = request.body.page ? request.body.page : 1;
    // 		let offset = 0 + (page - 1) * limit
    // 		let condition: { [k: string]: any } = {};
    // 		condition = {
    // 			attributes: [["plant_id","plantId"],[Sequelize.col('research_stage.name'),'statusName'],[Sequelize.col("plant.scientific_name"),"scientificName"],[Sequelize.col("plant.source_database"),"sourceDatabase"],['assigned_to', 'assignedTo'],['comment', 'comment'],['research_stage_id', 'researchStageId'],['due_date', 'dueDate'],['created_by', 'createdBy'],['created_at', 'createdAt'],['updated_by', 'updatedBy'],['completed_at', 'completedAt'],['status', 'status']],
    // 			include: [{
    // 				model: this.plants,
    // 				attributes:[],
    // 				required:true
    // 			},{
    // 				model: this.researchStages,
    // 				attributes:[],
    // 				required:true
    // 			}],
    // 			offset: offset,
    // 			limit: limit,
    // 			order:[
    // 				[Sequelize.literal("plants_tasks.id"), "DESC"]
    // 			]
    // 		};
    // 		if(request.body.source){
    // 			condition.include[0].where = {
    // 				source_database: request.body.source
    // 			};
    // 		}
    // 		let whereCondition :{ [k: string]: any } = {}
    // 		if(request.body.assignedTo){
    // 			whereCondition.assigned_to = request.body.assignedTo;
    // 		}
    // 		if(request.body.assignedFrom){
    // 			whereCondition.created_by = request.body.assignedFrom;
    // 		}
    // 		if(request.body.status){
    // 			whereCondition.research_stage_id = request.body.status;
    // 		}
    // 		if(request.body.lastUpdatedBy){
    // 			whereCondition.updated_by = request.body.lastUpdatedBy;
    // 		}
    // 		if(request.body.dueDateFrom){
    // 			whereCondition['Op.gte'] = {due_date : request.body.dueDateFrom};
    // 		}
    // 		if(request.body.dueDateTo){
    // 			whereCondition['Op.lte'] = {due_date : request.body.dueDateTo};
    // 		}
    // 		if(!_.isEmpty(whereCondition)){				
    // 			condition.where = whereCondition;
    // 		}
    // 		let plantsData = await this.plantsTasks.findAll(condition);
    // 		plantsData = JSON.parse(JSON.stringify(plantsData));
    // 		let plantsTasksCount = await this.plantsTasks.findAll({
    // 			attributes: [['research_stage_id','statusId'],[Sequelize.col('research_stage.name'),'statusName'],[Sequelize.fn("COUNT", Sequelize.col("plants_tasks.id")), "count"]],
    // 			include: [{
    // 				model: this.plants,
    // 				attributes:[],
    // 				required:true
    // 			},{
    // 				model: this.researchStages,
    // 				attributes:[],
    // 				required:true
    // 			}],
    // 			offset: offset,
    // 			limit: limit,
    // 			order:[
    // 				[Sequelize.literal("plants_tasks.id"), "DESC"]
    // 			],
    // 			group: ['plants_tasks.research_stage_id']
    // 		});
    // 		plantsTasksCount = JSON.parse(JSON.stringify(plantsTasksCount));
    // 		let data ={
    // 			plantsData,
    // 			plantsTasksCount	
    // 		}
    // 		return callback(false, data)
    // 	} catch (error) {
    // 		return callback(true, error)
    // 	}
    // }
    getPlantTaskList(request, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let limit = request.body.limit ? request.body.limit : 10;
                let page = request.body.page ? request.body.page : 1;
                let offset = 0 + (page - 1) * limit;
                let condition = {};
                condition = {
                    attributes: [
                        ["id", "plantId"],
                        ["scientific_name", "scientificName"],
                        ["source_database", "sourceDatabase"],
                        ["status", "plantStatusId"],
                        ['created_by', 'createdBy'],
                        ['created_at', 'createdAt'],
                        ['updated_by', 'updatedBy'],
                        [sequelize_1.Sequelize.col('statusTable.name'), 'plantStatusName'],
                        [sequelize_1.Sequelize.col('plants_task.assigned_to'), 'assignedTo'],
                        [sequelize_1.Sequelize.col('plants_task.comment'), 'comment'],
                        [sequelize_1.Sequelize.col('plants_task.due_date'), 'dueDate'],
                        [sequelize_1.Sequelize.col('plants_task.status'), 'taskStatus'],
                        [sequelize_1.Sequelize.col('plants_task.created_by'), 'taskCreatedBy'],
                        [sequelize_1.Sequelize.col('plants_task.created_at'), 'taskCreatedAt'],
                        [sequelize_1.Sequelize.col('plants_task.updated_by'), 'taskUpdatedAt']
                    ],
                    include: [{
                            model: this.plantsTasks,
                            as: 'plants_task',
                            attributes: [],
                            required: true
                        }, {
                            model: this.status,
                            as: "statusTable",
                            attributes: [],
                            required: true
                        }],
                    offset: offset,
                    limit: parseInt(limit),
                    order: [
                        [sequelize_1.Sequelize.literal("plants.id"), "DESC"]
                    ]
                };
                let plantWhereCondition = {};
                if (request.body.source) {
                    plantWhereCondition.source_database = request.body.source;
                }
                if (request.body.plantStatusId) {
                    plantWhereCondition.status = request.body.plantStatusId;
                }
                if (!_.isEmpty(plantWhereCondition)) {
                    condition.where = plantWhereCondition;
                }
                let whereCondition = {};
                if (request.body.assignedTo) {
                    whereCondition.assigned_to = request.body.assignedTo;
                }
                if (request.body.assignedFrom) {
                    whereCondition.created_by = request.body.assignedFrom;
                }
                if (request.body.taskStatus) {
                    whereCondition.status = request.body.taskStatus;
                }
                if (request.body.lastUpdatedBy) {
                    whereCondition.updated_by = request.body.lastUpdatedBy;
                }
                if (request.body.dueDateFrom) {
                    whereCondition['Op.gte'] = { due_date: request.body.dueDateFrom };
                }
                if (request.body.dueDateTo) {
                    whereCondition['Op.lte'] = { due_date: request.body.dueDateTo };
                }
                if (!_.isEmpty(whereCondition)) {
                    condition.include[0].where = whereCondition;
                }
                let plantsData = yield this.plants.findAll(condition);
                // console.log("plantsData ==>",plantsData);
                plantsData = JSON.parse(JSON.stringify(plantsData));
                let plantsCount = yield this.plants.findAll({
                    attributes: [
                        ['status', 'plantStatusId'],
                        [sequelize_1.Sequelize.col('statusTable.name'), 'plantStatusName'],
                        [sequelize_1.Sequelize.fn("COUNT", "plants.id"), "count"]
                    ],
                    include: [{
                            model: this.status,
                            as: "statusTable",
                            attributes: [],
                            required: true
                        }],
                    order: [
                        [sequelize_1.Sequelize.literal("plants.id"), "DESC"]
                    ],
                    group: ['plants.status']
                });
                plantsCount = JSON.parse(JSON.stringify(plantsCount));
                let data = {
                    plantsData,
                    plantsCount
                };
                return callback(false, data);
            }
            catch (error) {
                console.log(error);
                return callback(true, error);
            }
        });
    }
    getPlantTaskDetail(plantId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let plantsData = yield this.plants.findOne({
                    where: { 'id': plantId },
                    attributes: [
                        ["id", "plantId"],
                        ["scientific_name", "scientificName"],
                        ["source_database", "sourceDatabase"],
                        ["status", "plantStatusId"],
                        ['created_by', 'createdBy'],
                        ['created_at', 'createdAt'],
                        ['updated_by', 'updatedBy'],
                        [sequelize_1.Sequelize.col('statusTable.name'), 'plantStatusName'],
                        [sequelize_1.Sequelize.col('plants_task.assigned_to'), 'assignedTo'],
                        [sequelize_1.Sequelize.col('plants_task.comment'), 'comment'],
                        [sequelize_1.Sequelize.col('plants_task.due_date'), 'dueDate'],
                        [sequelize_1.Sequelize.col('plants_task.status'), 'taskStatus'],
                        [sequelize_1.Sequelize.col('plants_task.created_by'), 'taskCreatedBy'],
                        [sequelize_1.Sequelize.col('plants_task.created_at'), 'taskCreatedAt'],
                        [sequelize_1.Sequelize.col('plants_task.updated_by'), 'taskUpdatedAt']
                    ],
                    include: [{
                            model: this.plantsTasks,
                            as: 'plants_task',
                            attributes: [],
                            required: true
                        }, {
                            model: this.status,
                            as: "statusTable",
                            attributes: [],
                            required: true
                        }]
                });
                plantsData = JSON.parse(JSON.stringify(plantsData));
                return callback(false, plantsData);
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
    deletePlantTaskByid(plantTaskId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.plantsTasks.destroy({
                    where: { 'id': plantTaskId }
                });
                return callback(false);
            }
            catch (error) {
                return callback(true);
            }
        });
    }
    deletePlantTask(plantId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.plantsTasks.destroy({
                    where: { 'plant_id': plantId }
                });
                return callback(false);
            }
            catch (error) {
                return callback(true);
            }
        });
    }
    addPlantRegions(regionsData, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let error = true;
                let dbSet = {
                    plant_id: regionsData.plantId,
                    region_id: regionsData.regionId,
                    created_by: regionsData.createdBy,
                    created_at: regionsData.createdAt
                };
                let plantsRegionsData = yield this.plantsRegions.create(dbSet);
                if (plantsRegionsData.id) {
                    error = false;
                }
                return callback(error, plantsRegionsData.id);
            }
            catch (error) {
                return callback(true);
            }
        });
    }
    getPlantRegionsList(plantId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let plantsRegionsData = yield this.plantsRegions.findAll({
                    where: { 'plant_id': plantId }
                });
                plantsRegionsData = JSON.parse(JSON.stringify(plantsRegionsData));
                return callback(false, plantsRegionsData);
            }
            catch (error) {
                console.log(error);
                return callback(true, error);
            }
        });
    }
    getPlantRegionsDetail(plantRegionId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let plantsRegionsData = yield this.plantsRegions.findOne({
                    where: { 'id': plantRegionId }
                });
                plantsRegionsData = JSON.parse(JSON.stringify(plantsRegionsData));
                return callback(false, plantsRegionsData);
            }
            catch (error) {
                console.log(error);
                return callback(true, error);
            }
        });
    }
    addFunctionalities(functionalitiesData, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let error = true;
                let dbSet = {
                    plant_id: functionalitiesData.plantId,
                    functionality_id: functionalitiesData.functionalityId,
                    explanation: functionalitiesData.explanation,
                    bio_active_compounds: functionalitiesData.bioActiveCompounds,
                    comment: functionalitiesData.comment,
                    editable_parts: functionalitiesData.editableParts,
                    source: functionalitiesData.source,
                    source_id: functionalitiesData.sourceId,
                    source_link: functionalitiesData.sourceLink,
                    created_by: functionalitiesData.createdBy,
                    created_at: functionalitiesData.createdAt
                };
                let plantsFunctionalities = yield this.plantsFunctionalities.create(dbSet);
                if (plantsFunctionalities.id) {
                    error = false;
                }
                return callback(error, plantsFunctionalities.id);
            }
            catch (error) {
                console.log(error);
                return callback(true, error);
            }
        });
    }
    updatePlantFunctionalities(functionalitiesData, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let error = false;
                let dbSet = {
                    updated_at: functionalitiesData.updatedAt,
                    updated_by: functionalitiesData.updatedBy
                };
                if (functionalitiesData.plantId) {
                    dbSet.plant_id = functionalitiesData.plantId;
                }
                if (functionalitiesData.functionalityId) {
                    dbSet.functionality_id = functionalitiesData.functionalityId;
                }
                if (functionalitiesData.explanation) {
                    dbSet.explanation = functionalitiesData.explanation;
                }
                if (functionalitiesData.bioActiveCompounds) {
                    dbSet.bio_active_compounds = functionalitiesData.bioActiveCompounds;
                }
                if (functionalitiesData.comment) {
                    dbSet.comment = functionalitiesData.comment;
                }
                if (functionalitiesData.source) {
                    dbSet.source = functionalitiesData.source;
                }
                if (functionalitiesData.sourceId) {
                    dbSet.source_id = functionalitiesData.sourceId;
                }
                if (functionalitiesData.sourceLink) {
                    dbSet.source_link = functionalitiesData.sourceLink;
                }
                if (functionalitiesData.editableParts) {
                    dbSet.editable_parts = functionalitiesData.editableParts;
                }
                yield this.plantsFunctionalities.update(dbSet, {
                    where: {
                        id: functionalitiesData.plantFunctionalitiesId
                    }
                });
                return callback(error, functionalitiesData.plantFunctionalitiesId);
            }
            catch (error) {
                console.log(error);
                return callback(true, error);
            }
        });
    }
    getPlantFunctionalities(plantId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let plantsFunctionalities = yield this.plantsFunctionalities.findAll({
                    where: { 'plant_id': plantId }
                });
                plantsFunctionalities = JSON.parse(JSON.stringify(plantsFunctionalities));
                return callback(false, plantsFunctionalities);
            }
            catch (error) {
                console.log(error);
                return callback(true, error);
            }
        });
    }
    getPlantFunctionalitiesDetail(plantFunctionalitiesId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let plantsFunctionalities = yield this.plantsFunctionalities.findOne({
                    where: { 'id': plantFunctionalitiesId }
                });
                plantsFunctionalities = JSON.parse(JSON.stringify(plantsFunctionalities));
                return callback(false, plantsFunctionalities);
            }
            catch (error) {
                console.log(error);
                return callback(true, error);
            }
        });
    }
    deleteFunctionalitiesByid(plantFunctionalitiesId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.plantsFunctionalities.destroy({
                    where: { 'id': plantFunctionalitiesId }
                });
                return callback(false);
            }
            catch (error) {
                return callback(true);
            }
        });
    }
    deleteFunctionalities(plantId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.plantsFunctionalities.destroy({
                    where: { 'plant_id': plantId }
                });
                return callback(false);
            }
            catch (error) {
                return callback(true);
            }
        });
    }
    plantStatusIdIsExist(id, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let check = false;
                let queryObject = { id: id, status: 1 };
                let categoryData = yield this.status.findOne({
                    where: queryObject
                });
                if (categoryData !== null) {
                    check = true;
                }
                return callback(check, null);
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
    seachTasks(searchObject, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let condition = {};
                condition = {
                    attributes: [
                        ["id", "plantId"],
                        ["scientific_name", "scientificName"],
                        ["source_database", "sourceDatabase"],
                        ["status", "plantStatusId"],
                        ['created_by', 'createdBy'],
                        ['created_at', 'createdAt'],
                        ['updated_by', 'updatedBy'],
                        [sequelize_1.Sequelize.col('statusTable.name'), 'plantStatusName'],
                        [sequelize_1.Sequelize.col('plants_task.assigned_to'), 'assignedTo'],
                        [sequelize_1.Sequelize.col('plants_task.comment'), 'comment'],
                        [sequelize_1.Sequelize.col('plants_task.due_date'), 'dueDate'],
                        [sequelize_1.Sequelize.col('plants_task.status'), 'taskStatus'],
                        [sequelize_1.Sequelize.col('plants_task.created_by'), 'taskCreatedBy'],
                        [sequelize_1.Sequelize.col('plants_task.created_at'), 'taskCreatedAt'],
                        [sequelize_1.Sequelize.col('plants_task.updated_by'), 'taskUpdatedAt']
                    ],
                    include: [{
                            model: this.plantsTasks,
                            as: 'plants_task',
                            attributes: [],
                            required: true
                        }, {
                            model: this.status,
                            as: "statusTable",
                            attributes: [],
                            required: true
                        }],
                    order: [
                        [sequelize_1.Sequelize.literal("plants.id"), "DESC"]
                    ]
                };
                let plantWhereCondition = {};
                if (searchObject.scientificName) {
                    plantWhereCondition.scientific_name = { [sequelize_1.Op.like]: "%" + searchObject.scientificName + "%" };
                }
                if (!_.isEmpty(plantWhereCondition)) {
                    condition.where = plantWhereCondition;
                }
                let plantsData = yield this.plants.findAll(condition);
                plantsData = JSON.parse(JSON.stringify(plantsData));
                return callback(false, plantsData);
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
    saveFileData(files, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let error = true;
                let imagesData = yield this.plantsImages.bulkCreate(files);
                if (imagesData !== null) {
                    error = false;
                }
                return callback(error);
            }
            catch (error) {
                return callback(true);
            }
        });
    }
    deleteImagePlant(imageId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log(imageId);
                yield this.plantsImages.update({ status: 2 }, {
                    where: { 'id': imageId }
                });
                return callback(false);
            }
            catch (error) {
                console.log(error);
                return callback(true);
            }
        });
    }
    getImagePlantList(plantId, statusId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let plantsImages = yield this.plantsImages.findAll({
                    where: { 'plant_id': plantId, 'status': statusId }
                });
                plantsImages = JSON.parse(JSON.stringify(plantsImages));
                return callback(false, plantsImages);
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
    getImagePlantDetail(imageId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let plantsImages = yield this.plantsImages.findOne({
                    where: { 'id': imageId }
                });
                plantsImages = JSON.parse(JSON.stringify(plantsImages));
                return callback(false, plantsImages);
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
    updatePhysicoChemicalPlant(plantData, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let plantsSet = yield this.plantsPhysico.findOne({
                    where: { 'plant_id': plantData.plant_id }
                });
                if (plantsSet !== null) {
                    delete plantData.created_at;
                    delete plantData.created_by;
                    yield this.plantsPhysico.update(plantData, {
                        where: { 'plant_id': plantData.plant_id }
                    });
                }
                else {
                    delete plantData.updated_at;
                    delete plantData.updated_by;
                    yield this.plantsPhysico.create(plantData);
                }
                return callback(false);
            }
            catch (error) {
                console.log(error);
                return callback(true);
            }
        });
    }
    getPhysicoChemicalDetail(plantId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let plantsPhysico = yield this.plantsPhysico.findOne({
                    where: { 'plant_id': plantId }
                });
                plantsPhysico = JSON.parse(JSON.stringify(plantsPhysico));
                return callback(false, plantsPhysico);
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
    updateNutrionalInformationPlant(plantData, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let plantsSet = yield this.plantsNutrional.findOne({
                    where: { 'plant_id': plantData.plant_id }
                });
                if (plantsSet !== null) {
                    delete plantData.created_at;
                    delete plantData.created_by;
                    yield this.plantsNutrional.update(plantData, {
                        where: { 'plant_id': plantData.plant_id }
                    });
                }
                else {
                    delete plantData.updated_at;
                    delete plantData.updated_by;
                    yield this.plantsNutrional.create(plantData);
                }
                return callback(false);
            }
            catch (error) {
                console.log(error);
                return callback(true);
            }
        });
    }
    getNutrionalInformationDetail(plantId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let plantsPhysico = yield this.plantsNutrional.findOne({
                    where: { 'plant_id': plantId }
                });
                plantsPhysico = JSON.parse(JSON.stringify(plantsPhysico));
                return callback(false, plantsPhysico);
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
    updateOrganolepticPlant(plantData, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let plantsSet = yield this.plantsOrganoleptic.findOne({
                    where: { 'plant_id': plantData.plant_id }
                });
                if (plantsSet !== null) {
                    delete plantData.created_at;
                    delete plantData.created_by;
                    yield this.plantsOrganoleptic.update(plantData, {
                        where: { 'plant_id': plantData.plant_id }
                    });
                }
                else {
                    delete plantData.updated_at;
                    delete plantData.updated_by;
                    yield this.plantsOrganoleptic.create(plantData);
                }
                return callback(false);
            }
            catch (error) {
                console.log(error);
                return callback(true);
            }
        });
    }
    getOrganolepticDetail(plantId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let plantsPhysico = yield this.plantsOrganoleptic.findOne({
                    where: { 'plant_id': plantId }
                });
                plantsPhysico = JSON.parse(JSON.stringify(plantsPhysico));
                return callback(false, plantsPhysico);
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
    addPlantProductCat(plantSet, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let error = true;
                let dbSet = {
                    plant_id: plantSet.plantId,
                    product_category_id: plantSet.productCategoryId,
                    status: plantSet.status,
                    created_by: plantSet.createdBy,
                    created_at: plantSet.createdAt
                };
                let plantData = yield this.plantsCat.create(dbSet);
                if (plantData.id) {
                    error = false;
                }
                return callback(error, plantData.id);
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
    getPlantProductCatList(plantId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let plantsCat = yield this.plantsCat.findAll({
                    where: { 'plant_id': plantId }
                });
                plantsCat = JSON.parse(JSON.stringify(plantsCat));
                return callback(false, plantsCat);
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
    getProductCatDetail(plantProductCatId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let plantsCat = yield this.plantsCat.findOne({
                    where: { 'id': plantProductCatId }
                });
                plantsCat = JSON.parse(JSON.stringify(plantsCat));
                return callback(false, plantsCat);
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
    deleteProductCatByid(plantProductCatId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.plantsCat.destroy({
                    where: { 'id': plantProductCatId }
                });
                return callback(false);
            }
            catch (error) {
                return callback(true);
            }
        });
    }
    deleteProductCat(plantId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.plantsCat.destroy({
                    where: { 'plant_id': plantId }
                });
                return callback(false);
            }
            catch (error) {
                return callback(true);
            }
        });
    }
    addPlantFoodCat(plantSet, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let error = true;
                let dbSet = {
                    plant_id: plantSet.plantId,
                    food_category_id: plantSet.foodCategoryId,
                    status: plantSet.status,
                    created_by: plantSet.createdBy,
                    created_at: plantSet.createdAt
                };
                let plantData = yield this.plantsFoodCategories.create(dbSet);
                if (plantData.id) {
                    error = false;
                }
                return callback(error, plantData.id);
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
    getPlantFoodCatList(plantId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let plantsCat = yield this.plantsFoodCategories.findAll({
                    where: { 'plant_id': plantId }
                });
                plantsCat = JSON.parse(JSON.stringify(plantsCat));
                return callback(false, plantsCat);
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
    getFoodCatDetail(plantFoodCatId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let plantsCat = yield this.plantsFoodCategories.findOne({
                    where: { 'id': plantFoodCatId }
                });
                plantsCat = JSON.parse(JSON.stringify(plantsCat));
                return callback(false, plantsCat);
            }
            catch (error) {
                return callback(true, error);
            }
        });
    }
    deleteFoodCatByid(plantFoodCatId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.plantsFoodCategories.destroy({
                    where: { 'id': plantFoodCatId }
                });
                return callback(false);
            }
            catch (error) {
                return callback(true);
            }
        });
    }
    deleteFoodCat(plantId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.plantsFoodCategories.destroy({
                    where: { 'plant_id': plantId }
                });
                return callback(false);
            }
            catch (error) {
                return callback(true);
            }
        });
    }
}
exports.default = new Plants();
