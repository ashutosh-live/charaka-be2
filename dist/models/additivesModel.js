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
class Additives {
    constructor() {
        this.additives = databaseConfig_1.default.define("additives", {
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
            number: {
                type: sequelize_1.DataTypes.STRING,
                allowNull: false
            },
            max_level: {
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
        this.additivesTasks = databaseConfig_1.default.define("additives_tasks", {
            id: {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            additive_id: {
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
        // this.plantsRegions =  db.define("plants_regions", {
        // 	id: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false,
        // 		autoIncrement: true,
        // 		primaryKey: true
        // 	},
        // 	plant_id: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false,
        // 	},
        // 	region_id: {
        // 		type: DataTypes.INTEGER,
        // 		defaultValue: 0,
        // 		allowNull: false,
        // 	},
        // 	created_at: {
        // 		type: DataTypes.DATE,
        // 		allowNull: false,
        // 		defaultValue: DataTypes.NOW
        // 	},
        // 	created_by: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false,
        // 	},
        // 	updated_by: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // }, {
        // 		timestamps: false
        // });
        // this.plantsFunctionalities =  db.define("plants_functionalities", {
        // 	id: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false,
        // 		autoIncrement: true,
        // 		primaryKey: true
        // 	},
        // 	plant_id: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false,
        // 	},
        // 	functionality_id: {
        // 		type: DataTypes.INTEGER,
        // 		defaultValue: 0,
        // 		allowNull: false,
        // 	},
        // 	explanation: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	bio_active_compounds: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	editable_parts: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	source: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	comment: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	created_at: {
        // 		type: DataTypes.DATE,
        // 		allowNull: false,
        // 		defaultValue: DataTypes.NOW
        // 	},
        // 	created_by: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false,
        // 	},
        // 	updated_at: {
        // 		type: DataTypes.DATE,
        // 		allowNull: false,
        // 		defaultValue: DataTypes.NOW
        // 	},
        // 	updated_by: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // }, {
        // 		timestamps: false
        // });
        // this.status =  db.define("statuses", {
        // 	id: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false,
        // 		autoIncrement: true,
        // 		primaryKey: true
        // 	},
        // 	name: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	status: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // 	created_at: {
        // 		type: DataTypes.DATE,
        // 		allowNull: false,
        // 		defaultValue: DataTypes.NOW
        // 	},
        // 	created_by: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false,
        // 	},
        // 	updated_at: {
        // 		type: DataTypes.DATE,
        // 		allowNull: false,
        // 		defaultValue: DataTypes.NOW
        // 	},
        // 	updated_by: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // }, {
        // 		timestamps: false
        // });
        // this.plantsImages =  db.define("plants_images", {
        // 	id: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false,
        // 		autoIncrement: true,
        // 		primaryKey: true
        // 	},
        // 	plant_id: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false,
        // 	},
        // 	file_name: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	file_path: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	default: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // 	status: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // 	created_at: {
        // 		type: DataTypes.DATE,
        // 		allowNull: false,
        // 		defaultValue: DataTypes.NOW
        // 	},
        // 	created_by: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false,
        // 	},
        // 	updated_at: {
        // 		type: DataTypes.DATE,
        // 		allowNull: false,
        // 		defaultValue: DataTypes.NOW
        // 	},
        // 	updated_by: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // }, {
        // 		timestamps: false
        // });
        // this.plantsPhysico = db.define("plants_physicochemical_properties", {
        // 	id: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false,
        // 		autoIncrement: true,
        // 		primaryKey: true
        // 	},
        // 	plant_id: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false,
        // 	},
        // 	melting_freezing_point: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	boiling_point: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	pka: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // 	ph_maximum_concentration: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	ec: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	moisture: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // 	coefficent_of_expansion: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	porosity: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	density: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // 	flammability: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	thermal_stability: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	viscosity: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // 	gelification_emulsification: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	crystallization: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // 	adhesive_strength: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	cohesive_strength: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	leavening_power: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // 	mic_mlc_microbial: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	oxidation: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // 	compressive_strength: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	tensile_strength: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	shear_resistance: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // 	impact: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // 	others: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // 	created_at: {
        // 		type: DataTypes.DATE,
        // 		allowNull: false,
        // 		defaultValue: DataTypes.NOW
        // 	},
        // 	created_by: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false,
        // 	},
        // 	updated_at: {
        // 		type: DataTypes.DATE,
        // 		allowNull: false,
        // 		defaultValue: DataTypes.NOW
        // 	},
        // 	updated_by: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // }, {
        // 		timestamps: false
        // });
        // this.plantsNutrional = db.define("plants_nutrional_properties", {
        // 	id: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false,
        // 		autoIncrement: true,
        // 		primaryKey: true
        // 	},
        // 	plant_id: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false,
        // 	},
        // 	calories: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	proteins: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	net_carbohydrates: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // 	free_sugars: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	sodium: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	total_fats: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // 	saturated_fats: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	mono_insaturated_fats: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	poly_insaturated_fats: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // 	trans_fats: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	cholesterol: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	total_fiber: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // 	soluble_fiber: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	insoluble_fiber: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // 	vitamins: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	minerals: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	created_at: {
        // 		type: DataTypes.DATE,
        // 		allowNull: false,
        // 		defaultValue: DataTypes.NOW
        // 	},
        // 	created_by: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false,
        // 	},
        // 	updated_at: {
        // 		type: DataTypes.DATE,
        // 		allowNull: false,
        // 		defaultValue: DataTypes.NOW
        // 	},
        // 	updated_by: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // }, {
        // 		timestamps: false
        // });
        // this.plantsOrganoleptic = db.define("plants_organoleptic_sensory_properties", {
        // 	id: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false,
        // 		autoIncrement: true,
        // 		primaryKey: true
        // 	},
        // 	plant_id: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false,
        // 	},
        // 	form_shape_size: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	taste_purge_trap: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	juiciness: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // 	greasiness: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	texture: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	hardness: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	plasticity: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	elasticity: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	sound: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	smell: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // 	color_appearance: {
        // 		type: DataTypes.STRING,
        // 	},
        // 	created_at: {
        // 		type: DataTypes.DATE,
        // 		allowNull: false,
        // 		defaultValue: DataTypes.NOW
        // 	},
        // 	created_by: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false,
        // 	},
        // 	updated_at: {
        // 		type: DataTypes.DATE,
        // 		allowNull: false,
        // 		defaultValue: DataTypes.NOW
        // 	},
        // 	updated_by: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // }, {
        // 		timestamps: false
        // });
        // this.plantsCat = db.define("plants_product_categories", {
        // 	id: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false,
        // 		autoIncrement: true,
        // 		primaryKey: true
        // 	},
        // 	plant_id: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // 	product_category_id: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // 	status: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // 	created_at: {
        // 		type: DataTypes.DATE,
        // 		allowNull: false,
        // 		defaultValue: DataTypes.NOW
        // 	},
        // 	created_by: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false,
        // 	},
        // 	updated_at: {
        // 		type: DataTypes.DATE,
        // 		allowNull: false,
        // 		defaultValue: DataTypes.NOW
        // 	},
        // 	updated_by: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // }, {
        // 		timestamps: false
        // });
        // this.plantsFoodCategories = db.define("plants_food_categories", {
        // 	id: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false,
        // 		autoIncrement: true,
        // 		primaryKey: true
        // 	},
        // 	plant_id: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false
        // 	},
        // 	food_category_id: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // 	status: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false,
        // 		defaultValue: 0
        // 	},
        // 	created_at: {
        // 		type: DataTypes.DATE,
        // 		allowNull: false,
        // 		defaultValue: DataTypes.NOW
        // 	},
        // 	created_by: {
        // 		type: DataTypes.INTEGER,
        // 		allowNull: false,
        // 	},
        // 	updated_at: {
        // 		type: DataTypes.DATE
        // 	},
        // 	updated_by: {
        // 		type: DataTypes.INTEGER,
        // 	},
        // }, {
        // 		timestamps: false
        // });
        this.additives.hasOne(this.additivesTasks, { as: 'additives_task', foreignKey: 'additive_id' });
        this.additivesTasks.belongsTo(this.additives, { foreignKey: 'id' });
        this.researchStages.hasMany(this.additives, { foreignKey: 'id' });
        this.additives.belongsTo(this.researchStages, { as: 'researchStageTable', foreignKey: 'status' });
    }
    addAdditives(additivesSet, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let error = true;
                let dbSet = {
                    name: additivesSet.name,
                    number: additivesSet.number,
                    max_level: additivesSet.maxLevel,
                    status: additivesSet.status,
                    created_by: additivesSet.createdBy,
                    created_at: additivesSet.createdAt
                };
                let additivesData = yield this.additives.create(dbSet);
                if (additivesData.id) {
                    foodCategoryModel_1.default.additivesMapWithFoodCat({ additivesId: additivesData.id, foodCategoryId: additivesSet.foodCategoryId, createdBy: additivesSet.createdBy, createdAt: additivesSet.createdAt }, function (err, code) {
                        if (!err) {
                            error = false;
                        }
                        return callback(error, additivesData.id);
                    });
                }
                else {
                    return callback(error, null);
                }
            }
            catch (error) {
                console.log(error);
                return callback(true, error);
            }
        });
    }
    updateAdditives(additivesSet, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let error = false;
                let dbSet = {
                    updated_at: additivesSet.updatedAt,
                    updated_by: additivesSet.updatedBy
                };
                if (additivesSet.name) {
                    dbSet.name = additivesSet.name;
                }
                if (additivesSet.maxLevel) {
                    dbSet.max_level = additivesSet.maxLevel;
                }
                if (additivesSet.number) {
                    dbSet.number = additivesSet.number;
                }
                if (additivesSet.status) {
                    dbSet.status = additivesSet.status;
                }
                yield this.additives.update(dbSet, {
                    where: {
                        id: additivesSet.additiveId
                    }
                });
                return callback(error, additivesSet.additiveId);
            }
            catch (error) {
                console.log(error);
                return callback(true, error);
            }
        });
    }
    getAdditiveDetail(additiveId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let check = false;
                let additivesData = yield this.additives.findOne({
                    where: { id: additiveId }
                });
                additivesData = JSON.parse(JSON.stringify(additivesData));
                if (additivesData === null) {
                    check = true;
                }
                return callback(check, additivesData, "ADTIVE0003");
            }
            catch (error) {
                console.log(error);
                return callback(true, null, "GEN0004");
            }
        });
    }
    getAdditiveList(callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let check = false;
                let additivesData = yield this.additives.findAll();
                additivesData = JSON.parse(JSON.stringify(additivesData));
                if (additivesData === null) {
                    check = true;
                }
                return callback(check, additivesData, "ADTIVE0004");
            }
            catch (error) {
                return callback(true, null, "GEN0004");
            }
        });
    }
    updateAdditiveTask(request, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let insertData = [];
                let count = 1;
                request.body.forEach((element) => __awaiter(this, void 0, void 0, function* () {
                    let additiveData = yield this.additivesTasks.findOne({
                        where: { additive_id: element.additiveId }
                    });
                    if (additiveData == null) {
                        insertData.push({
                            additive_id: element.additiveId ? element.additiveId : null,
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
                            additive_id: element.additiveId ? element.additiveId : null,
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
                        yield this.additivesTasks.update(tempDataSet, {
                            where: {
                                additive_id: element.additiveId
                            }
                        });
                    }
                    if (element.researchStageId) {
                        yield this.additives.update({ status: element.researchStageId }, {
                            where: {
                                id: element.additiveId
                            }
                        });
                    }
                    if (count == request.body.length) {
                        if (insertData.length > 0) {
                            yield this.additivesTasks.bulkCreate(insertData);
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
    additiveIdIsExist(id, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let check = false;
                let queryObject = { id: id };
                let categoryData = yield this.additives.findOne({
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
    // 			attributes: [
    // 				["id","plantId"],
    // 				["scientific_name","scientificName"],
    // 				["source_database","sourceDatabase"],
    // 				["status","plantStatusId"],
    // 				['created_by', 'createdBy'],
    // 				['created_at', 'createdAt'],
    // 				['updated_by', 'updatedBy'],
    // 				[Sequelize.col('statusTable.name'),'plantStatusName'],
    // 				[Sequelize.col('plants_task.assigned_to'), 'assignedTo'],
    // 				[Sequelize.col('plants_task.comment'), 'comment'],
    // 				[Sequelize.col('plants_task.due_date'), 'dueDate'],
    // 				[Sequelize.col('plants_task.status'), 'taskStatus'],
    // 				[Sequelize.col('plants_task.created_by'), 'taskCreatedBy'],
    // 				[Sequelize.col('plants_task.created_at'), 'taskCreatedAt'],
    // 				[Sequelize.col('plants_task.updated_by'), 'taskUpdatedAt']
    // 			],
    // 			include: [{
    // 				model: this.plantsTasks,
    // 				as:'plants_task',
    // 				attributes:[],
    // 				required:true
    // 			},{
    // 				model: this.status,
    // 				as:"statusTable",
    // 				attributes:[],
    // 				required:true
    // 			}],
    // 			offset: offset,
    // 			limit: parseInt(limit),
    // 			order:[
    // 				[Sequelize.literal("plants.id"), "DESC"]
    // 			]
    // 		};
    // 		let plantWhereCondition :{ [k: string]: any } = {}
    // 		if(request.body.source){
    // 				plantWhereCondition.source_database= request.body.source
    // 		}
    // 		if(request.body.plantStatusId){
    // 				plantWhereCondition.status= request.body.plantStatusId
    // 		}
    // 		if(!_.isEmpty(plantWhereCondition)){				
    // 			condition.where = plantWhereCondition;
    // 		}
    // 		let whereCondition :{ [k: string]: any } = {}
    // 		if(request.body.assignedTo){
    // 			whereCondition.assigned_to = request.body.assignedTo;
    // 		}
    // 		if(request.body.assignedFrom){
    // 			whereCondition.created_by = request.body.assignedFrom;
    // 		}
    // 		if(request.body.taskStatus){
    // 			whereCondition.status = request.body.taskStatus;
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
    // 			condition.include[0].where = whereCondition;
    // 		}
    // 		let plantsData = await this.plants.findAll(condition);
    // 		// console.log("plantsData ==>",plantsData);
    // 		plantsData = JSON.parse(JSON.stringify(plantsData));
    // 		let plantsCount = await this.plants.findAll({
    // 			attributes: [
    // 				['status','plantStatusId'],
    // 				[Sequelize.col('statusTable.name'),'plantStatusName'],
    // 				[Sequelize.fn("COUNT", "plants.id"), "count"]
    // 			],
    // 			include: [{
    // 				model: this.status,
    // 				as:"statusTable",
    // 				attributes:[],
    // 				required:true
    // 			}],
    // 			order:[
    // 				[Sequelize.literal("plants.id"), "DESC"]
    // 			],
    // 			group: ['plants.status']
    // 		});
    // 		plantsCount = JSON.parse(JSON.stringify(plantsCount));
    // 		let data ={
    // 			plantsData,
    // 			plantsCount	
    // 		}
    // 		return callback(false, data)
    // 	} catch (error) {
    // 		console.log(error);
    // 		return callback(true, error)
    // 	}
    // }
    getAdditiveTaskDetail(additiveId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let additivesData = yield this.additives.findOne({
                    where: { 'id': additiveId },
                    attributes: [
                        ["id", "additiveId"],
                        ["name", "name"],
                        ["number", "number"],
                        ["max_level", "maxLevel"],
                        ["status", "plantStatusId"],
                        ['created_by', 'createdBy'],
                        ['created_at', 'createdAt'],
                        ['updated_by', 'updatedBy'],
                        [sequelize_1.Sequelize.col('researchStageTable.name'), 'additiveStatusName'],
                        [sequelize_1.Sequelize.col('additives_task.assigned_to'), 'assignedTo'],
                        [sequelize_1.Sequelize.col('additives_task.comment'), 'comment'],
                        [sequelize_1.Sequelize.col('additives_task.due_date'), 'dueDate'],
                        [sequelize_1.Sequelize.col('additives_task.status'), 'taskStatus'],
                        [sequelize_1.Sequelize.col('additives_task.created_by'), 'taskCreatedBy'],
                        [sequelize_1.Sequelize.col('additives_task.created_at'), 'taskCreatedAt'],
                        [sequelize_1.Sequelize.col('additives_task.updated_by'), 'taskUpdatedAt']
                    ],
                    include: [{
                            model: this.additivesTasks,
                            as: 'additives_task',
                            attributes: [],
                            required: true
                        }, {
                            model: this.researchStages,
                            as: "researchStageTable",
                            attributes: [],
                            required: true
                        }]
                });
                additivesData = JSON.parse(JSON.stringify(additivesData));
                return callback(false, additivesData);
            }
            catch (error) {
                console.log(error);
                return callback(true, error);
            }
        });
    }
    deleteAdditiveTaskByid(additiveTaskId, callback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.additivesTasks.destroy({
                    where: { 'id': additiveTaskId }
                });
                return callback(false);
            }
            catch (error) {
                return callback(true);
            }
        });
    }
}
exports.default = new Additives();
