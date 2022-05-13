import { Request, Response } from 'express';
import { DataTypes, Op,Sequelize } from 'sequelize';
import db from '../helpers/databaseConfig';
import { AddAdditives, UpdateAdditives } from '../interface/additives';
import { addPlantRegions } from '../interface/region';
import foodCategoryModel from './foodCategoryModel';
import * as moment from 'moment';
import * as _ from  'lodash';
import { log } from 'util';

class Additives {

	private additives;
	private additivesTasks;
	private researchStages;
	private additivesRegions;
	private additivesFunctionalities;
	private status;
	private additivesImages;
	private additivesPhysico;
	private additivesNutrional;
	private additivesOrganoleptic;
	private additivesCat;
	private additivesFoodCategories;

	constructor() {
		this.additives = db.define("additives", {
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
			number: {
				type: DataTypes.STRING,
				allowNull: false
			},
			max_level: {
				type: DataTypes.STRING,
			},
			status: {
				type: DataTypes.INTEGER,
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
				timestamps: false
		});

		this.additivesTasks = db.define("additives_tasks", {
			id: {
				type: DataTypes.INTEGER,
				allowNull: false,
				autoIncrement: true,
				primaryKey: true
			},
			additive_id: {
				type: DataTypes.INTEGER,
				allowNull: false
			},
			assigned_to: {
				type: DataTypes.INTEGER,
				allowNull: false
			},
			research_stage_id: {
				type: DataTypes.INTEGER,
				allowNull: false
			},
			comment: {
				type: DataTypes.STRING,
			},
			due_date: {
				type: DataTypes.DATE,
				allowNull: false
			},
			completed_at: {
				type: DataTypes.DATE,
			},
			status: {
				type: DataTypes.INTEGER,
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
				timestamps: false
		});

		this.researchStages = db.define("research_stages", {
			id: {
				type: DataTypes.INTEGER,
				allowNull: false,
				autoIncrement: true,
				primaryKey: true
			},
			name: {
				type: DataTypes.STRING,
			},
			status: {
				type: DataTypes.INTEGER,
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

		this.additives.hasOne(this.additivesTasks,{as:'additives_task',foreignKey: 'additive_id'});
		this.additivesTasks.belongsTo(this.additives,{foreignKey: 'id'});

		this.researchStages.hasMany(this.additives,{foreignKey: 'id'});
		this.additives.belongsTo(this.researchStages,{as:'researchStageTable',foreignKey: 'status'});

	}


	public async addAdditives(additivesSet:AddAdditives, callback: Function): Promise<any> {
		try {
			let error = true;

			
			let dbSet = {
				name: additivesSet.name,
				number: additivesSet.number,
				max_level: additivesSet.maxLevel,
				status: additivesSet.status,
				created_by: additivesSet.createdBy,
				created_at: additivesSet.createdAt
			}

			let additivesData = await this.additives.create(dbSet);
			
			if (additivesData.id) {
				foodCategoryModel.additivesMapWithFoodCat({ additivesId: additivesData.id, foodCategoryId: additivesSet.foodCategoryId,  createdBy: additivesSet.createdBy,createdAt: additivesSet.createdAt}, function (err, code) {

					if (!err) {
						error = false;
					}
					return callback(error,additivesData.id);
				})
			}else{
				return callback(error,null)

			}

		} catch (error) {
			console.log(error);
			
			return callback(true, error)
		}
	}

	public async updateAdditives(additivesSet:UpdateAdditives, callback: Function): Promise<any> {
		try {
			let error = false;

			
			let dbSet: { [k: string]: any } = {
				updated_at:additivesSet.updatedAt,
				updated_by:additivesSet.updatedBy
			}

			if(additivesSet.name){
				dbSet.name = additivesSet.name; 
			}

			if(additivesSet.maxLevel){
				dbSet.max_level = additivesSet.maxLevel; 
			}

			if(additivesSet.number){
				dbSet.number = additivesSet.number; 
			}

			if(additivesSet.status){
				dbSet.status = additivesSet.status; 
			}
			
			await this.additives.update(dbSet, {
				where: {
					id: additivesSet.additiveId
				}
			});

			
			return callback(error,additivesSet.additiveId);

		} catch (error) {
			console.log(error);

			return callback(true, error)
		}
	}

	public async getAdditiveDetail(additiveId: number, callback: Function): Promise<any> {
		try {
			let check = false;
			
			let additivesData = await this.additives.findOne({
				where: { id: additiveId }
			});

			additivesData = JSON.parse(JSON.stringify(additivesData));
			
			if (additivesData === null) {
				check = true;
			}
			return callback(check, additivesData,"ADTIVE0003")

		} catch (error) {
			console.log(error);
			
			return callback(true, null,"GEN0004")
		}
	}

	public async getAdditiveList(callback: Function): Promise<any> {
		try {
			let check = false;
			
			let additivesData = await this.additives.findAll();

			additivesData = JSON.parse(JSON.stringify(additivesData));
			
			if (additivesData === null) {
				check = true;
			}
			return callback(check, additivesData,"ADTIVE0004")

		} catch (error) {
			
			return callback(true, null,"GEN0004")
		}
	}

	public async updateAdditiveTask(request: Request,callback: Function): Promise<any> {
		try{
			let insertData = [];
			let count =1;
			request.body.forEach(async (element) => {
				let additiveData = await this.additivesTasks.findOne({
					where: { additive_id: element.additiveId }
				});
				
				if(additiveData == null){
					insertData.push({
						additive_id: element.additiveId ? element.additiveId : null,
						assigned_to: element.assignedTo ? element.assignedTo : null,
						research_stage_id: element.researchStageId ? element.researchStageId : null,
						comment: element.comment ? element.comment :null,
						due_date: element.dueDate ? moment(element.dueDate). format("YYYY-MM-DD HH:mm:ss") : null,
						status: element.status ? element.status : 1,
						created_at: moment(new Date()). format("YYYY-MM-DD HH:mm:ss"),
						created_by: request.headers.userId? request.headers.userId: 0
					});
				}else{
					let tempDataSet: { [k: string]: any } = {
						additive_id: element.additiveId ? element.additiveId : null,
						updated_at: moment(new Date()). format("YYYY-MM-DD HH:mm:ss"),
						updated_by: request.headers.userId? request.headers.userId: 0
					}
					if(element.assignedTo){
						tempDataSet.assigned_to= element.assignedTo;
					}
					if(element.researchStageId){
						tempDataSet.research_stage_id= element.researchStageId;
					}
					if(element.comment){
						tempDataSet.comment= element.comment;
					}
					if(element.dueDate){
						tempDataSet.due_date= element.dueDate;
					}
					if(element.status){
						tempDataSet.status= element.status;
					}
					if(element.completedAt){
						tempDataSet.completed_at= element.completedAt;
					}
					
					await this.additivesTasks.update(tempDataSet, {
						where: {
							additive_id: element.additiveId
						}
					});				
				}

				if(element.researchStageId){
					await this.additives.update({status:element.researchStageId}, {
						where: {
							id: element.additiveId
						}
					});		
				}

				if(count == request.body.length){
		
					if(insertData.length > 0){
						await this.additivesTasks.bulkCreate(insertData);
					}
		
					return callback(false)
				}
				count++;

			});


		}catch(error){
			
			return callback(true, error)
		}
	}

	public async additiveIdIsExist(id: number, callback: Function): Promise<any> {
		try {
			let check = false;
			let queryObject = { id: id};


			let categoryData = await this.additives.findOne({
				where: queryObject
			})

			if (categoryData !== null) {
				check = true;
			}
			return callback(check, null)

		} catch (error) {
			return callback(true, error)
		}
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

	public async getAdditiveTaskDetail(additiveId: number, callback: Function): Promise<any>{
		try {

			let additivesData = await this.additives.findOne({
				where:{'id':additiveId},
				attributes: [
					["id","additiveId"],
					["name","name"],
					["number","number"],
					["max_level","maxLevel"],
					["status","plantStatusId"],
					['created_by', 'createdBy'],
					['created_at', 'createdAt'],
					['updated_by', 'updatedBy'],
					[Sequelize.col('researchStageTable.name'),'additiveStatusName'],
					[Sequelize.col('additives_task.assigned_to'), 'assignedTo'],
					[Sequelize.col('additives_task.comment'), 'comment'],
					[Sequelize.col('additives_task.due_date'), 'dueDate'],
					[Sequelize.col('additives_task.status'), 'taskStatus'],
					[Sequelize.col('additives_task.created_by'), 'taskCreatedBy'],
					[Sequelize.col('additives_task.created_at'), 'taskCreatedAt'],
					[Sequelize.col('additives_task.updated_by'), 'taskUpdatedAt']
				],
				include: [{
					model: this.additivesTasks,
					as:'additives_task',
					attributes:[],
					required:true
				},{
					model: this.researchStages,
					as:"researchStageTable",
					attributes:[],
					required:true
				}]
			});

			additivesData = JSON.parse(JSON.stringify(additivesData));
			return callback(false, additivesData)

		} catch (error) {
			console.log(error);
			
			return callback(true, error)
		}
	}

	public async deleteAdditiveTaskByid(additiveTaskId: number, callback: Function): Promise<any>{
		try {
			
			await this.additivesTasks.destroy({
				where:{'id':additiveTaskId}
			});

			return callback(false)

		} catch (error) {
			return callback(true)
		}
	}


	// public async addPlantRegions(regionsData: addPlantRegions, callback: Function): Promise<any>{
	// 	try {
	// 		let error = true;

			
	// 		let dbSet = {
	// 			plant_id  : regionsData.plantId,
	// 			region_id: regionsData.regionId,
	// 			created_by: regionsData.createdBy,
	// 			created_at: regionsData.createdAt
	// 		}

	// 		let plantsRegionsData = await this.plantsRegions.create(dbSet);

	// 		if (plantsRegionsData.id) {
	// 			error = false;
	// 		}

	// 		return callback(error,plantsRegionsData.id)

		
	// 	} catch (error) {
			
	// 		return callback(true)
	// 	}
	// }

	// public async getPlantRegionsList(plantId: number, callback: Function): Promise<any>{
	// 	try {

	// 		let plantsRegionsData = await this.plantsRegions.findAll({
	// 			where:{'plant_id':plantId}
	// 		});

	// 		plantsRegionsData = JSON.parse(JSON.stringify(plantsRegionsData));
	// 		return callback(false, plantsRegionsData)

	// 	} catch (error) {
	// 		console.log(error);
			
	// 		return callback(true, error)
	// 	}
	// }

	// public async getPlantRegionsDetail(plantRegionId: number, callback: Function): Promise<any>{
	// 	try {

	// 		let plantsRegionsData = await this.plantsRegions.findOne({
	// 			where:{'id':plantRegionId}
	// 		});

	// 		plantsRegionsData = JSON.parse(JSON.stringify(plantsRegionsData));
	// 		return callback(false, plantsRegionsData)

	// 	} catch (error) {
	// 		console.log(error);
			
	// 		return callback(true, error)
	// 	}
	// }

	// public async addFunctionalities(functionalitiesData: AddFunctionalities, callback: Function): Promise<any>{
	// 	try {

	// 		let error = true;

			
	// 		let dbSet = {
	// 			plant_id: functionalitiesData.plantId,
	// 			functionality_id: functionalitiesData.functionalityId,
	// 			explanation: functionalitiesData.explanation,
	// 			bio_active_compounds: functionalitiesData.bioActiveCompounds,
	// 			comment: functionalitiesData.comment,
	// 			editable_parts: functionalitiesData.editableParts,
	// 			source: functionalitiesData.source,
	// 			source_id: functionalitiesData.sourceId,
	// 			source_link: functionalitiesData.sourceLink,
	// 			created_by: functionalitiesData.createdBy,
	// 			created_at: functionalitiesData.createdAt
	// 		}

	// 		let plantsFunctionalities = await this.plantsFunctionalities.create(dbSet);

	// 		if (plantsFunctionalities.id) {
	// 			error = false;
	// 		}

	// 		return callback(error,plantsFunctionalities.id)			

	// 	} catch (error) {
	// 		console.log(error);
			
	// 		return callback(true, error)
	// 	}
	// }


	// public async updatePlantFunctionalities(functionalitiesData: UpdateFunctionalities, callback: Function): Promise<any>{
	// 	try {

	// 		let error = false;

	// 		let dbSet: { [k: string]: any } = {
	// 			updated_at:functionalitiesData.updatedAt,
	// 			updated_by:functionalitiesData.updatedBy
	// 		}

	// 		if(functionalitiesData.plantId){
	// 			dbSet.plant_id = functionalitiesData.plantId; 
	// 		}

	// 		if(functionalitiesData.functionalityId){
	// 			dbSet.functionality_id = functionalitiesData.functionalityId; 
	// 		}

	// 		if(functionalitiesData.explanation){
	// 			dbSet.explanation = functionalitiesData.explanation; 
	// 		}

	// 		if(functionalitiesData.bioActiveCompounds){
	// 			dbSet.bio_active_compounds = functionalitiesData.bioActiveCompounds; 
	// 		}

	// 		if(functionalitiesData.comment){
	// 			dbSet.comment = functionalitiesData.comment; 
	// 		}

	// 		if(functionalitiesData.source){
	// 			dbSet.source = functionalitiesData.source; 
	// 		}

	// 		if(functionalitiesData.sourceId){
	// 			dbSet.source_id = functionalitiesData.sourceId; 
	// 		}

	// 		if(functionalitiesData.sourceLink){
	// 			dbSet.source_link = functionalitiesData.sourceLink; 
	// 		}

	// 		if(functionalitiesData.editableParts){
	// 			dbSet.editable_parts = functionalitiesData.editableParts; 
	// 		}
			
	// 		await this.plantsFunctionalities.update(dbSet, {
	// 			where: {
	// 				id: functionalitiesData.plantFunctionalitiesId
	// 			}
	// 		});

			
	// 		return callback(error,functionalitiesData.plantFunctionalitiesId);

	// 	} catch (error) {
	// 		console.log(error);
			
	// 		return callback(true, error)
	// 	}
	// }

	// public async getPlantFunctionalities(plantId: number, callback: Function): Promise<any>{
	// 	try {

	// 		let plantsFunctionalities = await this.plantsFunctionalities.findAll({
	// 			where:{'plant_id':plantId}
	// 		});

	// 		plantsFunctionalities = JSON.parse(JSON.stringify(plantsFunctionalities));
	// 		return callback(false, plantsFunctionalities)

	// 	} catch (error) {
	// 		console.log(error);
			
	// 		return callback(true, error)
	// 	}
	// }

	// public async getPlantFunctionalitiesDetail(plantFunctionalitiesId: number, callback: Function): Promise<any>{
	// 	try {

	// 		let plantsFunctionalities = await this.plantsFunctionalities.findOne({
	// 			where:{'id':plantFunctionalitiesId}
	// 		});

	// 		plantsFunctionalities = JSON.parse(JSON.stringify(plantsFunctionalities));
	// 		return callback(false, plantsFunctionalities)

	// 	} catch (error) {
	// 		console.log(error);
			
	// 		return callback(true, error)
	// 	}
	// }

	// public async deleteFunctionalitiesByid(plantFunctionalitiesId: number, callback: Function): Promise<any>{
	// 	try {
			
	// 		await this.plantsFunctionalities.destroy({
	// 			where:{'id':plantFunctionalitiesId}
	// 		});

	// 		return callback(false)

	// 	} catch (error) {
	// 		return callback(true)
	// 	}
	// }

	// public async deleteFunctionalities(plantId: number, callback: Function): Promise<any>{
	// 	try {
			
	// 		await this.plantsFunctionalities.destroy({
	// 			where:{'plant_id':plantId}
	// 		});

	// 		return callback(false)

	// 	} catch (error) {
	// 		return callback(true)
	// 	}
	// }

	// public async additiveStatusIdIsExist(id: number, callback: Function): Promise<any> {
	// 	try {
	// 		let check = false;
	// 		let queryObject = { id: id ,status:1};


	// 		let categoryData = await this.status.findOne({
	// 			where: queryObject
	// 		})

	// 		if (categoryData !== null) {
	// 			check = true;
	// 		}
	// 		return callback(check, null)

	// 	} catch (error) {
	// 		return callback(true, error)
	// 	}
	// }

	// public async seachTasks(searchObject, callback: Function): Promise<any> {
	// 	try{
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
	// 			order:[
	// 				[Sequelize.literal("plants.id"), "DESC"]
	// 			]
	// 		};

	// 		let plantWhereCondition :{ [k: string]: any } = {}

	// 		if(searchObject.scientificName){
	// 				plantWhereCondition.scientific_name = {[Op.like] : "%"+searchObject.scientificName+"%"};
	// 		}

	// 		if(!_.isEmpty(plantWhereCondition)){				
	// 			condition.where = plantWhereCondition;
	// 		}
			
	// 		let plantsData = await this.plants.findAll(condition);
			
	// 		plantsData = JSON.parse(JSON.stringify(plantsData));

	// 		return callback(false, plantsData)

	// 	}catch(error){
	// 		return callback(true, error)
	// 	}
	// }

	// public async saveFileData(files, callback: Function): Promise<any> {
	// 	try {
	// 		let error = true;
			
	// 		let imagesData = await this.plantsImages.bulkCreate(files);

	// 		if(imagesData !== null){
	// 			error = false;
	// 		}

	// 		return callback(error)

	// 	} catch (error) {
			
	// 		return callback(true)
	// 	}	
	// }

	// public async deleteImagePlant(imageId: number, callback: Function): Promise<any>{
	// 	try {
	// 		console.log(imageId);
			
	// 		await this.plantsImages.update({status:2},{
	// 			where:{'id':imageId}
	// 		});

	// 		return callback(false)

	// 	} catch (error) {
	// 		console.log(error);
			
	// 		return callback(true)
	// 	}
	// }

	// public async getImagePlantList(plantId: number,statusId:any, callback: Function): Promise<any>{
	// 	try {

	// 		let plantsImages = await this.plantsImages.findAll({
	// 			where:{'plant_id':plantId, 'status':statusId}
	// 		});

	// 		plantsImages = JSON.parse(JSON.stringify(plantsImages));
	// 		return callback(false, plantsImages)

	// 	} catch (error) {
			
	// 		return callback(true, error)
	// 	}
	// }

	// public async getImagePlantDetail(imageId: number, callback: Function): Promise<any>{
	// 	try {

	// 		let plantsImages = await this.plantsImages.findOne({
	// 			where:{'id':imageId}
	// 		});

	// 		plantsImages = JSON.parse(JSON.stringify(plantsImages));
	// 		return callback(false, plantsImages)

	// 	} catch (error) {
			
	// 		return callback(true, error)
	// 	}
	// }

	// public async updatePhysicoChemicalPlant(plantData, callback: Function): Promise<any>{
	// 	try {
	// 		let plantsSet = await this.plantsPhysico.findOne({
	// 			where:{'plant_id':plantData.plant_id}
	// 		});
			
	// 		if(plantsSet !== null){
	// 			delete plantData.created_at;
	// 			delete plantData.created_by;
	// 			await this.plantsPhysico.update(plantData,{
	// 				where:{'plant_id':plantData.plant_id}
	// 			});
	
	// 		}else{
	// 			delete plantData.updated_at;
	// 			delete plantData.updated_by;
	// 			await this.plantsPhysico.create(plantData);
	// 		}


	// 		return callback(false)

	// 	} catch (error) {
	// 		console.log(error);
			
	// 		return callback(true)
	// 	}
	// }

	// public async getPhysicoChemicalDetail(plantId: number, callback: Function): Promise<any>{
	// 	try {

	// 		let plantsPhysico = await this.plantsPhysico.findOne({
	// 			where:{'plant_id':plantId}
	// 		});

	// 		plantsPhysico = JSON.parse(JSON.stringify(plantsPhysico));
	// 		return callback(false, plantsPhysico)

	// 	} catch (error) {
			
	// 		return callback(true, error)
	// 	}
	// }

	// public async updateNutrionalInformationPlant(plantData, callback: Function): Promise<any>{
	// 	try {
	// 		let plantsSet = await this.plantsNutrional.findOne({
	// 			where:{'plant_id':plantData.plant_id}
	// 		});
			
	// 		if(plantsSet !== null){
	// 			delete plantData.created_at;
	// 			delete plantData.created_by;
	// 			await this.plantsNutrional.update(plantData,{
	// 				where:{'plant_id':plantData.plant_id}
	// 			});
	
	// 		}else{
	// 			delete plantData.updated_at;
	// 			delete plantData.updated_by;
	// 			await this.plantsNutrional.create(plantData);
	// 		}


	// 		return callback(false)

	// 	} catch (error) {
	// 		console.log(error);
			
	// 		return callback(true)
	// 	}
	// }

	// public async getNutrionalInformationDetail(plantId: number, callback: Function): Promise<any>{
	// 	try {

	// 		let plantsPhysico = await this.plantsNutrional.findOne({
	// 			where:{'plant_id':plantId}
	// 		});

	// 		plantsPhysico = JSON.parse(JSON.stringify(plantsPhysico));
	// 		return callback(false, plantsPhysico)

	// 	} catch (error) {
			
	// 		return callback(true, error)
	// 	}
	// }

	// public async updateOrganolepticPlant(plantData, callback: Function): Promise<any>{
	// 	try {
	// 		let plantsSet = await this.plantsOrganoleptic.findOne({
	// 			where:{'plant_id':plantData.plant_id}
	// 		});
			
	// 		if(plantsSet !== null){
	// 			delete plantData.created_at;
	// 			delete plantData.created_by;
	// 			await this.plantsOrganoleptic.update(plantData,{
	// 				where:{'plant_id':plantData.plant_id}
	// 			});
	
	// 		}else{
	// 			delete plantData.updated_at;
	// 			delete plantData.updated_by;
	// 			await this.plantsOrganoleptic.create(plantData);
	// 		}


	// 		return callback(false)

	// 	} catch (error) {
	// 		console.log(error);
			
	// 		return callback(true)
	// 	}
	// }

	// public async getOrganolepticDetail(plantId: number, callback: Function): Promise<any>{
	// 	try {

	// 		let plantsPhysico = await this.plantsOrganoleptic.findOne({
	// 			where:{'plant_id':plantId}
	// 		});

	// 		plantsPhysico = JSON.parse(JSON.stringify(plantsPhysico));
	// 		return callback(false, plantsPhysico)

	// 	} catch (error) {
			
	// 		return callback(true, error)
	// 	}
	// }

	// public async addPlantProductCat(plantSet:PlantProductCat, callback: Function): Promise<any> {
	// 	try {
	// 		let error = true;

			
	// 		let dbSet = {
	// 			plant_id: plantSet.plantId,
	// 			product_category_id: plantSet.productCategoryId,
	// 			status: plantSet.status,
	// 			created_by: plantSet.createdBy,
	// 			created_at: plantSet.createdAt
	// 		}

	// 		let plantData = await this.plantsCat.create(dbSet);

	// 		if (plantData.id) {
	// 			error = false;
	// 		}
			
	// 		return callback(error,plantData.id)


	// 	} catch (error) {
			
	// 		return callback(true, error)
	// 	}
	// }

	// public async getPlantProductCatList(plantId: number, callback: Function): Promise<any>{
	// 	try {

	// 		let plantsCat = await this.plantsCat.findAll({
	// 			where:{'plant_id':plantId}
	// 		});

	// 		plantsCat = JSON.parse(JSON.stringify(plantsCat));
	// 		return callback(false, plantsCat)

	// 	} catch (error) {
			
	// 		return callback(true, error)
	// 	}
	// }

	// public async getProductCatDetail(plantProductCatId: number, callback: Function): Promise<any>{
	// 	try {

	// 		let plantsCat = await this.plantsCat.findOne({
	// 			where:{'id':plantProductCatId}
	// 		});

	// 		plantsCat = JSON.parse(JSON.stringify(plantsCat));
	// 		return callback(false, plantsCat)

	// 	} catch (error) {
			
	// 		return callback(true, error)
	// 	}
	// }

	// public async deleteProductCatByid(plantProductCatId: number, callback: Function): Promise<any>{
	// 	try {
			
	// 		await this.plantsCat.destroy({
	// 			where:{'id':plantProductCatId}
	// 		});

	// 		return callback(false)

	// 	} catch (error) {
			
	// 		return callback(true)
	// 	}
	// }

	// public async deleteProductCat(plantId: number, callback: Function): Promise<any>{
	// 	try {
			
	// 		await this.plantsCat.destroy({
	// 			where:{'plant_id':plantId}
	// 		});

	// 		return callback(false)

	// 	} catch (error) {
			
	// 		return callback(true)
	// 	}
	// }

	// public async addPlantFoodCat(plantSet:PlantFoodCat, callback: Function): Promise<any> {
	// 	try {
	// 		let error = true;

			
	// 		let dbSet = {
	// 			plant_id: plantSet.plantId,
	// 			food_category_id: plantSet.foodCategoryId,
	// 			status: plantSet.status,
	// 			created_by: plantSet.createdBy,
	// 			created_at: plantSet.createdAt
	// 		}

	// 		let plantData = await this.plantsFoodCategories.create(dbSet);

	// 		if (plantData.id) {
	// 			error = false;
	// 		}
			
	// 		return callback(error,plantData.id)


	// 	} catch (error) {
			
	// 		return callback(true, error)
	// 	}
	// }

	// public async getPlantFoodCatList(plantId: number, callback: Function): Promise<any>{
	// 	try {

	// 		let plantsCat = await this.plantsFoodCategories.findAll({
	// 			where:{'plant_id':plantId}
	// 		});

	// 		plantsCat = JSON.parse(JSON.stringify(plantsCat));
	// 		return callback(false, plantsCat)

	// 	} catch (error) {
			
	// 		return callback(true, error)
	// 	}
	// }

	// public async getFoodCatDetail(plantFoodCatId: number, callback: Function): Promise<any>{
	// 	try {

	// 		let plantsCat = await this.plantsFoodCategories.findOne({
	// 			where:{'id':plantFoodCatId}
	// 		});

	// 		plantsCat = JSON.parse(JSON.stringify(plantsCat));
	// 		return callback(false, plantsCat)

	// 	} catch (error) {
			
	// 		return callback(true, error)
	// 	}
	// }

	// public async deleteFoodCatByid(plantFoodCatId: number, callback: Function): Promise<any>{
	// 	try {
			
	// 		await this.plantsFoodCategories.destroy({
	// 			where:{'id':plantFoodCatId}
	// 		});

	// 		return callback(false)

	// 	} catch (error) {
			
	// 		return callback(true)
	// 	}
	// }

	// public async deleteFoodCat(plantId: number, callback: Function): Promise<any>{
	// 	try {
			
	// 		await this.plantsFoodCategories.destroy({
	// 			where:{'plant_id':plantId}
	// 		});

	// 		return callback(false)

	// 	} catch (error) {
			
	// 		return callback(true)
	// 	}
	// }
}

export default new Additives();