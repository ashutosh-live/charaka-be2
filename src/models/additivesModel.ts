import { Request, Response } from 'express';
import { DataTypes, Op, Sequelize } from 'sequelize';
import db from '../helpers/databaseConfig';
import { AddFunctionalities, UpdateFunctionalities, AdditiveProductCat, updateAdditiveSynonims, addAdditiveSynonims,AdditiveFoodCat, AdditiveReplacement, AdditiveReplacementRegions } from '../interface/additives';
import { addAdditiveRegions } from '../interface/region';
import * as moment from 'moment';
import * as _ from 'lodash';

class Additives {

	private additives;
	private users;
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
	private additivesReplacements;
	private additivesReplacementsRegions;
	private foodCategory;
	private functionalities;
	private additivesProductCategories;
	private productCategory;
	private additivesSynonyms;
	private languages;
	private additivesSynonymsLanguages;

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
			public_id: {
				type: DataTypes.STRING
			},
			enumber: {
				type: DataTypes.STRING
			},
			prior_research_ids: {
				type: DataTypes.STRING
			},
			max_level: {
				type: DataTypes.STRING,
			},
			remarks: {
				type: DataTypes.STRING,
			},
			comments: {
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

		this.additivesRegions = db.define("additives_regions", {
			id: {
				type: DataTypes.INTEGER,
				allowNull: false,
				autoIncrement: true,
				primaryKey: true
			},
			additive_id: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			region_id: {
				type: DataTypes.INTEGER,
				defaultValue: 0,
				allowNull: false,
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
			updated_by: {
				type: DataTypes.INTEGER,
			},
		}, {
			timestamps: false
		});

		this.additivesSynonymsLanguages = db.define("additives_synonyms_languages", {
			id: {
				type: DataTypes.INTEGER,
				allowNull: false,
				autoIncrement: true,
				primaryKey: true
			},
			additive_synonym_id: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			language_id: {
				type: DataTypes.INTEGER,
				defaultValue: 0,
				allowNull: false,
			},
			created_at: {
				type: DataTypes.DATE,
				allowNull: false,
				defaultValue: DataTypes.NOW
			},
			created_by: {
				type: DataTypes.INTEGER,
				allowNull: false,
			}
		}, {
			timestamps: false
		});

		this.additivesFunctionalities = db.define("additives_functionalities", {
			id: {
				type: DataTypes.INTEGER,
				allowNull: false,
				autoIncrement: true,
				primaryKey: true
			},
			additive_id: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			functionality_id: {
				type: DataTypes.INTEGER,
				defaultValue: 0,
				allowNull: false,
			},
			additive_sub_part: {
				type: DataTypes.STRING,
			},
			status: {
				type: DataTypes.INTEGER,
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
				type: DataTypes.DATE,
				allowNull: false,
				defaultValue: DataTypes.NOW
			},
			updated_by: {
				type: DataTypes.INTEGER,
			},
		}, {
			timestamps: false
		});

		this.status = db.define("statuses", {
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
				type: DataTypes.DATE,
				allowNull: false,
				defaultValue: DataTypes.NOW
			},
			updated_by: {
				type: DataTypes.INTEGER,
			},
		}, {
			timestamps: false
		});

		this.languages = db.define("languages", {
			id: {
				type: DataTypes.INTEGER,
				allowNull: false,
				autoIncrement: true,
				primaryKey: true
			},
			name: {
				type: DataTypes.STRING,
			},
			short_code: {
				type: DataTypes.STRING,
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
				type: DataTypes.DATE,
				allowNull: false,
				defaultValue: DataTypes.NOW
			},
			updated_by: {
				type: DataTypes.INTEGER,
			},
		}, {
			timestamps: false
		});

		this.additivesPhysico = db.define("additives_physicochemical_mechanical_properties", {
			id: {
				type: DataTypes.INTEGER,
				allowNull: false,
				autoIncrement: true,
				primaryKey: true
			},
			additive_id: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			melting_freezing_point: {
				type: DataTypes.STRING,
			},
			boiling_point: {
				type: DataTypes.STRING,
			},
			pka: {
				type: DataTypes.INTEGER,
			},
			ph_maximum_concentration: {
				type: DataTypes.STRING,
			},
			moisture: {
				type: DataTypes.INTEGER,
			},
			coefficent_of_expansion: {
				type: DataTypes.STRING,
			},
			porosity: {
				type: DataTypes.STRING,
			},
			density: {
				type: DataTypes.INTEGER,
			},
			flammability: {
				type: DataTypes.STRING,
			},
			thermal_stability: {
				type: DataTypes.STRING,
			},
			viscosity: {
				type: DataTypes.INTEGER,
			},
			gelification_emulsification: {
				type: DataTypes.STRING,
			},
			crystallization: {
				type: DataTypes.INTEGER,
			},
			adhesive_strength: {
				type: DataTypes.STRING,
			},
			cohesive_strength: {
				type: DataTypes.STRING,
			},
			leavening_power: {
				type: DataTypes.INTEGER,
			},
			mic_mlc_microbial: {
				type: DataTypes.STRING,
			},
			oxidation: {
				type: DataTypes.INTEGER,
			},
			compressive_strength: {
				type: DataTypes.STRING,
			},
			tensile_strength: {
				type: DataTypes.STRING,
			},
			shear_resistance: {
				type: DataTypes.INTEGER,
			},
			others: {
				type: DataTypes.INTEGER,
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
				type: DataTypes.DATE,
				allowNull: false,
				defaultValue: DataTypes.NOW
			},
			updated_by: {
				type: DataTypes.INTEGER,
			},
		}, {
			timestamps: false
		});

		this.additivesOrganoleptic = db.define("additives_organoleptic_sensory_properties", {
			id: {
				type: DataTypes.INTEGER,
				allowNull: false,
				autoIncrement: true,
				primaryKey: true
			},
			additive_id: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			form_shape_size: {
				type: DataTypes.STRING,
			},
			taste_purge_trap: {
				type: DataTypes.STRING,
			},
			juiciness: {
				type: DataTypes.INTEGER,
			},
			greasiness: {
				type: DataTypes.STRING,
			},
			texture: {
				type: DataTypes.STRING,
			},
			hardness: {
				type: DataTypes.STRING,
			},
			plasticity: {
				type: DataTypes.STRING,
			},
			elasticity: {
				type: DataTypes.STRING,
			},
			smell: {
				type: DataTypes.INTEGER,
			},
			color_appearance: {
				type: DataTypes.STRING,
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
				type: DataTypes.DATE,
				allowNull: false,
				defaultValue: DataTypes.NOW
			},
			updated_by: {
				type: DataTypes.INTEGER,
			},
		}, {
			timestamps: false
		});

		this.additivesCat = db.define("additives_product_categories", {
			id: {
				type: DataTypes.INTEGER,
				allowNull: false,
				autoIncrement: true,
				primaryKey: true
			},
			additive_id: {
				type: DataTypes.INTEGER,
			},
			product_category_id: {
				type: DataTypes.INTEGER,
			},
			status: {
				type: DataTypes.INTEGER,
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
				type: DataTypes.DATE,
				allowNull: false,
				defaultValue: DataTypes.NOW
			},
			updated_by: {
				type: DataTypes.INTEGER,
			},
		}, {
			timestamps: false
		});

		this.additivesFoodCategories = db.define("additives_food_categories", {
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
			food_category_id: {
				type: DataTypes.INTEGER,
			},
			status: {
				type: DataTypes.INTEGER,
				allowNull: false,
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

		this.additivesProductCategories = db.define("additives_product_categories", {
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
			product_category_id: {
				type: DataTypes.INTEGER,
			},
			status: {
				type: DataTypes.INTEGER,
				allowNull: false,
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

		this.additivesSynonyms = db.define("additives_synonyms", {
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
			name: {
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
			timestamps: false
		});

		this.users = db.define("users", {
			id: {
				type: DataTypes.INTEGER,
				allowNull: false,
				autoIncrement: true,
				primaryKey: true
			},
			email: {
				type: DataTypes.STRING,
				allowNull: false
			},
			first_name: {
				type: DataTypes.STRING,
				allowNull: false
			},
			last_name: {
				type: DataTypes.STRING,
				allowNull: false
			},
			password: {
				type: DataTypes.STRING,
				allowNull: false
			},
			status: {
				type: DataTypes.INTEGER,
				allowNull: false,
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

		this.additivesReplacements = db.define("additives_plant_replacements", {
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
			plant_id: {
				type: DataTypes.INTEGER,
			},
			combination_group_id: {
				type: DataTypes.INTEGER,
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
			updated_by: {
				type: DataTypes.INTEGER,
			},
		}, {
			timestamps: false
		});

		this.additivesReplacementsRegions = db.define("additives_plant_replacements_regions", {
			id: {
				type: DataTypes.INTEGER,
				allowNull: false,
				autoIncrement: true,
				primaryKey: true
			},
			combination_id: {
				type: DataTypes.INTEGER,
				allowNull: false
			},
			region_id: {
				type: DataTypes.INTEGER,
			},
			created_at: {
				type: DataTypes.DATE,
				allowNull: false,
				defaultValue: DataTypes.NOW
			},
			updated_at: {
				type: DataTypes.DATE,
				allowNull: false,
				defaultValue: DataTypes.NOW
			},
			created_by: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			updated_by: {
				type: DataTypes.INTEGER,
			},
		}, {
			timestamps: false
		});

		this.functionalities = db.define("functionalities", {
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
			description: {
				type: DataTypes.STRING,
			},
			status: {
				type: DataTypes.INTEGER,
				defaultValue: 0
			},
			created_at: {
				type: DataTypes.DATE,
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

		this.foodCategory = db.define("food_categories", {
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
			description: {
				type: DataTypes.STRING,
			},
			status: {
				type: DataTypes.INTEGER,
				allowNull: false,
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

		this.productCategory = db.define("product_categories", {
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
			status: {
				type: DataTypes.INTEGER,
				allowNull: false,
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


		this.additives.hasOne(this.additivesTasks, { as: 'additives_task', foreignKey: 'additive_id' });
		this.additivesTasks.belongsTo(this.additives, { foreignKey: 'id' });

		this.researchStages.hasMany(this.additives, { foreignKey: 'id' });
		this.additives.belongsTo(this.researchStages, { as: 'researchStageTable', foreignKey: 'status' });

		this.status.hasMany(this.additives, { foreignKey: 'id' });
		this.additives.belongsTo(this.status, { as: 'statusTable', foreignKey: 'status' });

		this.users.hasMany(this.additivesTasks, { as: 'additives_task', foreignKey: 'id' });
		this.additivesTasks.belongsTo(this.users, { as: 'usersTable', foreignKey: 'updated_by' });

		this.users.hasMany(this.additivesTasks, { as: 'additives_task1', foreignKey: 'id' });
		this.additivesTasks.belongsTo(this.users, { as: 'usersTable1', foreignKey: 'assigned_to' });

		this.additivesFoodCategories.hasOne(this.foodCategory, { as: 'foodCategory', foreignKey: 'id', sourceKey: 'food_category_id' });
		this.foodCategory.belongsTo(this.additivesFoodCategories, { as: 'additivesFoodCategories', foreignKey: 'food_category_id', targetKey: 'food_category_id' });

		this.additivesProductCategories.hasOne(this.productCategory, { as: 'productCategory', foreignKey: 'id', sourceKey: 'product_category_id' });
		this.productCategory.belongsTo(this.additivesProductCategories, { as: 'additivesProductCategories', foreignKey: 'product_category_id', targetKey: 'product_category_id' });

		this.additivesFunctionalities.hasOne(this.functionalities, { as: 'functionalities', foreignKey: 'id', sourceKey: 'functionality_id' });
		this.functionalities.belongsTo(this.additivesFunctionalities, { as: 'additivesFunctionalities', foreignKey: 'functionality_id', targetKey: 'functionality_id' });

		this.additives.hasOne(this.additivesSynonyms, { as: 'additivesSynonyms', foreignKey: 'additive_id' });
		this.additivesSynonyms.belongsTo(this.additives, { foreignKey: 'id' });

	}

	public getAdditivesModel() {
		return this.additives;
	}

	public getAdditivesFunctionalitiesModel() {
		return this.additivesFunctionalities;
	}


	public async updateAdditiveProperties(request: Request, callback: Function): Promise<any> {
		try {
			let check = true;

			let propertyObject = this.getPropertyObject(request.body.propertyType);

			if (request.body.propertyName) {
				let setDb: { [k: string]: any } = {};

				let whereSet: {[key:string]:any} = {additive_id: request.body.additiveId};

				if(request.body.propertyType.toLowerCase() == "additivedetail"){
					whereSet = {id: request.body.additiveId}
				}

				let additiveSet = await propertyObject.findOne({
					where: whereSet
				});

				if (additiveSet !== null) {
					let whereSet: {[key:string]:any} = {additive_id: request.body.additiveId};

					if(request.body.propertyType.toLowerCase() == "additivedetail"){
						whereSet = {id: request.body.additiveId}
					}
					
					setDb[request.body.propertyName] = request.body.propertyValue;				
					setDb["updated_by"] =  request.headers.userId || 0;

					let returnData = await propertyObject.update(setDb, {
						where: whereSet
					});
	
					if (returnData !== null) {
						check = false;
					}
				} else {
					setDb["additive_id"] = request.body.additiveId;
					setDb["created_by"] =  request.headers.userId || 0;
					setDb[request.body.propertyName] = request.body.propertyValue;
					let returnData = await propertyObject.create(setDb);


					if (returnData !== null) {
						check = false;
					}
				}


			}

			return callback(check)

		} catch (error) {
			console.log(error);

			return callback(true)
		}
	}

	public async addAdditiveSynonims(sysnonimsData: addAdditiveSynonims, callback: Function): Promise<any> {
		try {
			let error = true;


			let dbSet = {
				additive_id: sysnonimsData.additiveId,
				name: sysnonimsData.synonims,
				created_by: sysnonimsData.createdBy
			}

			let additivesSynonyms = await this.additivesSynonyms.create(dbSet);

			if (additivesSynonyms) {
				error = false;

				let dbLangSet = {
					additive_synonym_id: additivesSynonyms.id,
					language_id: sysnonimsData.languageId,
					created_by: sysnonimsData.createdBy
				}	
				await this.additivesSynonymsLanguages.create(dbLangSet);
			}

			return callback(error, additivesSynonyms.id)


		} catch (error) {
			console.log(error);

			return callback(true)
		}
	}


	public async updateAdditiveSynonym(sysnonimsData: updateAdditiveSynonims, callback: Function): Promise<any> {
		try {
			let error = false;

			if(sysnonimsData.additiveSynonymId && sysnonimsData.synonims){
				await this.additivesSynonyms.update({
					name:sysnonimsData.synonims
				},{
					where:{
						id:sysnonimsData.additiveSynonymId
					}
				});
			}

			if(sysnonimsData.additiveSynonymId && sysnonimsData.languageId){
				await this.additivesSynonymsLanguages.update({
					language_id:sysnonimsData.languageId
				},{
					where:{
						additive_synonym_id:sysnonimsData.additiveSynonymId
					}
				});
			}

			return callback(error, sysnonimsData.additiveSynonymId)


		} catch (error) {
			console.log(error);

			return callback(true)
		}
	}

	public async deleteAdditiveSynonym(additiveId: number, additiveSynonymId: number, callback: Function): Promise<any> {
		try {
			await this.additivesSynonymsLanguages.destroy({
				where: { 'additive_synonym_id': additiveSynonymId }
			});

			await this.additivesSynonyms.destroy({
				where: { 'id': additiveSynonymId , 'additive_id': additiveId}
			});

			return callback(false)

		} catch (error) {
			console.log(error);
			
			return callback(true)
		}
	}

	private getPropertyObject(propertyType: string) {
		if (propertyType.toLowerCase() == "physicochemical") {
			return this.additivesPhysico;
		}
		if (propertyType.toLowerCase() == "organoleptic") {
			return this.additivesOrganoleptic;
		}
		if (propertyType.toLowerCase() == "additivedetail") {
			return this.additives;
		}

	}

	public async getStatusList(callback: Function): Promise<any> {
		try {
			let check = false;

			let plantData = await this.status.findAll({
				attributes: [
					'id',
					'name'
				],
				where: { status: 1 }
			});

			plantData = JSON.parse(JSON.stringify(plantData));

			if (plantData === null) {
				check = true;
			}
			return callback(check, plantData, "PLANT0035")

		} catch (error) {
			console.log(error);

			return callback(true, null, "PLANT0002")
		}
	}

	public async getLanguageList(callback: Function): Promise<any> {
		try {
			let check = false;

			let plantData = await this.languages.findAll({
				attributes: [
					['id',"value"],
					['name',"label"],
					["short_code","code"]
				]
			});

			plantData = JSON.parse(JSON.stringify(plantData));

			if (plantData === null) {
				check = true;
			}
			return callback(check, plantData, "ADTIVE0039")

		} catch (error) {
			console.log(error);

			return callback(true, null, "GEN0007")
		}
	}


	public async getLastUpdatedBy(callback: Function): Promise<any> {
		try {
			let check = false;

			let additivesData = await this.additivesTasks.findAll({
				attributes: [
					[Sequelize.col('additives_tasks.updated_by'), 'userId'],
					[Sequelize.fn("CONCAT", Sequelize.col('usersTable.first_name'), " ", Sequelize.col('usersTable.last_name')), "userName"],
				],
				include: [{
					model: this.users,
					as: "usersTable",
					attributes: [],
					required: true
				}],
				group: ['additives_tasks.updated_by']
			});

			additivesData = JSON.parse(JSON.stringify(additivesData));

			if (additivesData === null) {
				check = true;
			}
			return callback(check, additivesData, "GEN0008")

		} catch (error) {
			console.log(error);

			return callback(true, null, "PLANT0002")
		}
	}

	public async getAssignedToList(callback: Function): Promise<any> {
		try {
			let check = false;

			let additivesData = await this.additivesTasks.findAll({
				attributes: [
					[Sequelize.col('additives_tasks.assigned_to'), 'userId'],
					[Sequelize.fn("CONCAT", Sequelize.col('usersTable1.first_name'), " ", Sequelize.col('usersTable1.last_name')), "userName"],
				],
				include: [{
					model: this.users,
					as: "usersTable1",
					attributes: [],
					required: true
				}],
				group: ['additives_tasks.assigned_to']
			});

			additivesData = JSON.parse(JSON.stringify(additivesData));

			if (additivesData === null) {
				check = true;
			}
			return callback(check, additivesData, "GEN0008")

		} catch (error) {
			console.log(error);

			return callback(true, null, "PLANT0002")
		}
	}

	public async getFiltersList(callback: Function): Promise<any> {
		try {
			let check = false;
			let filterOptionsMap: { [k: string]: any } = {};

			let foodCategory = await this.foodCategory.findAll({
				attributes: [
					['id', 'value'],
					['name', 'label']
				],
				where: { status: 1 }
			});

			foodCategory = JSON.parse(JSON.stringify(foodCategory));

			if (foodCategory !== null) {
				filterOptionsMap.foodCategory = { options: foodCategory }
			}

			let functionalities = await this.functionalities.findAll({
				attributes: [
					['id', 'value'],
					['name', 'label']
				],
				where: { status: 1 }
			});

			functionalities = JSON.parse(JSON.stringify(functionalities));

			if (functionalities !== null) {
				filterOptionsMap.functionalities = { options: functionalities }
			}

			let status = await this.status.findAll({
				attributes: [
					['id', 'value'],
					['name', 'label']
				],
				where: { status: 1 }
			});

			status = JSON.parse(JSON.stringify(status));

			if (status !== null) {
				filterOptionsMap.status = { options: status }
			}

			let assignedTo = await this.additivesTasks.findAll({
				attributes: [
					[Sequelize.col('additives_tasks.assigned_to'), 'value'],
					[Sequelize.fn("CONCAT", Sequelize.fn('COALESCE', Sequelize.col('usersTable1.first_name'), ""), " ", Sequelize.fn('COALESCE', Sequelize.col('usersTable1.last_name'), "")), "label"],
				],
				include: [{
					model: this.users,
					as: "usersTable1",
					attributes: [],
					required: true
				}],
				group: ['additives_tasks.assigned_to']
			});

			assignedTo = JSON.parse(JSON.stringify(assignedTo));

			if (assignedTo !== null) {
				filterOptionsMap.assignedTo = { options: assignedTo }
			}

			let lastUpdatedBy = await this.additivesTasks.findAll({
				attributes: [
					[Sequelize.col('additives_tasks.updated_by'), 'value'],
					[Sequelize.fn("CONCAT", Sequelize.fn('COALESCE', Sequelize.col('usersTable.first_name'), ""), " ", Sequelize.fn('COALESCE', Sequelize.col('usersTable.last_name'), "")), "label"],
				],
				include: [{
					model: this.users,
					as: "usersTable",
					attributes: [],
					required: true
				}],
				group: ['additives_tasks.updated_by']
			});

			lastUpdatedBy = JSON.parse(JSON.stringify(lastUpdatedBy));

			if (lastUpdatedBy !== null) {
				filterOptionsMap.lastUpdatedBy = { options: lastUpdatedBy }
			}

			return callback(check, { filterOptionsMap }, "ADTIVE0034")

		} catch (error) {
			console.log(error);

			return callback(true, null, "GEN0007")
		}
	}


	public async additivesProperties(additiveId: number, request: Request, callback: Function): Promise<any> {
		try {
			let check = false;
			let responsedata: {[key:string]:any} = {};

			let additivesData = await this.additives.findOne({
				attributes: [
					["id", "additiveId"],
					["name", "additiveName"],
					["enumber", "eNumber"],
					["prior_research_ids", "priorResearchIds"],
					["max_level", "maxLevel"],
					["remarks", "remarks"],
					["comments", "comments"]
				],
				where: { id: additiveId }
			});

			additivesData = JSON.parse(JSON.stringify(additivesData));

			additivesData && additivesData.additiveName ? responsedata.additiveName = additivesData.additiveName :null;

			if (request.body && request.body.additiveDetail) {

				let additivesFoodCatData = await this.additivesFoodCategories.findOne({
					attributes: [
						["food_category_id", "foodCategoryId"],
						[Sequelize.col('foodCategory.name'), 'foodCategoryName'],
					],
					include: [{
						model: this.foodCategory,
						as: "foodCategory",
						attributes: [],
						required: false
					}],
					where: { additive_id: additiveId }
				});
				additivesFoodCatData = JSON.parse(JSON.stringify(additivesFoodCatData));

				let additivesProductCatData = await this.additivesProductCategories.findOne({
					attributes: [
						["product_category_id", "productCategoryId"],
						[Sequelize.col('productCategory.name'), 'productCategoryName'],
					],
					include: [{
						model: this.productCategory,
						as: "productCategory",
						attributes: [],
						required: false
					}],
					where: { additive_id: additiveId }
				});
				additivesProductCatData = JSON.parse(JSON.stringify(additivesProductCatData));

				let additivesFunctionalitiesData = await this.additivesFunctionalities.findOne({
					attributes: [
						["functionality_id", "functionalityId"],
						[Sequelize.col('functionalities.name'), 'functionalityName'],
					],
					include: [{
						model: this.functionalities,
						as: "functionalities",
						attributes: [],
						required: false
					}],
					where: { additive_id: additiveId }
				});
				additivesFunctionalitiesData = JSON.parse(JSON.stringify(additivesFunctionalitiesData));


				responsedata.additiveDetail = {

					productCategoryId: additivesProductCatData && additivesProductCatData.productCategoryId ? additivesProductCatData.productCategoryId : null,

					productCategoryName: additivesProductCatData && additivesProductCatData.productCategoryName ? additivesProductCatData.productCategoryName : null,

					foodCategoryId: additivesFoodCatData && additivesFoodCatData.foodCategoryId ? additivesFoodCatData.foodCategoryId : null,

					foodCategoryName: additivesFoodCatData && additivesFoodCatData.foodCategoryName ? additivesFoodCatData.foodCategoryName : null,

					functionalityId: additivesFunctionalitiesData && additivesFunctionalitiesData.functionalityId ? additivesFunctionalitiesData.functionalityId : null,

					functionalityName: additivesFunctionalitiesData && additivesFunctionalitiesData.functionalityName ? additivesFunctionalitiesData.functionalityName : null,

					additiveId: additivesData && additivesData.additiveId ? additivesData.additiveId : null,
					additiveName: additivesData && additivesData.additiveName ? additivesData.additiveName : null,

					eNumber: additivesData && additivesData.enumber ? additivesData.enumber : null,

					maxLevel: additivesData && additivesData.maxLevel ? additivesData.maxLevel : null,

					comments: additivesData && additivesData.comments ? additivesData.comments : null,

					remarks: additivesData && additivesData.remarks ? additivesData.remarks : null


				}
			}

			if (request.body && request.body.physicoChemical) {
				let additivesPhysico = await this.additivesPhysico.findOne({
					attributes: [
						["id", "id"],
						["additive_id", "additiveId"],
						["melting_freezing_point", "meltingFreezingPoint"],
						["boiling_point", "boilingPoint"],
						["pka", "pka"],
						["ph_maximum_concentration", "phMaximumConcentration"],
						["moisture", "moisture"],
						["coefficent_of_expansion", "coefficentOfExpansion"],
						["porosity", "porosity"],
						["density", "density"],
						["flammability", "flammability"],
						["thermal_stability", "thermalStability"],
						["viscosity", "viscosity"],
						["gelification_emulsification", "gelificationEmulsification"],
						["crystallization", "crystallization"],
						["adhesive_strength", "adhesiveStrength"],
						["cohesive_strength", "cohesiveStrength"],
						["leavening_power", "leaveningPower"],
						["mic_mlc_microbial", "micMlcMicrobial"],
						["oxidation", "oxidation"],
						["compressive_strength", "compressiveStrength"],
						["tensile_strength", "tensileStrength"],
						["shear_resistance", "shearResistance"],
						["others", "others"]
					],
					where: { "additive_id": additiveId },
				});

				additivesPhysico = JSON.parse(JSON.stringify(additivesPhysico));

				responsedata.physicoChemical = additivesPhysico;
			}

			if (request.body && request.body.organoleptic) {
				let organoleptic = await this.additivesOrganoleptic.findOne({
					attributes: [
						["id", "id"],
						["additive_id", "additiveId"],
						["form_shape_size", "formShapeSize"],
						["taste_purge_trap", "tastePurgeTrap"],
						["juiciness", "juiciness"],
						["greasiness", "greasiness"],
						["texture", "texture"],
						["hardness", "hardness"],
						["plasticity", "plasticity"],
						["elasticity", "elasticity"],
						["smell", "smell"],
						["color_appearance", "colorAppearance"]
					],
					where: { "additive_id": additiveId },
				});

				organoleptic = JSON.parse(JSON.stringify(organoleptic));

				responsedata.organoleptic = organoleptic;
			}

			return callback(check, responsedata, "ADTIVE0003")

		} catch (error) {
			console.log(error);

			return callback(true, null, "GEN0004")
		}
	}


	public async updateAdditiveTask(request: Request, callback: Function): Promise<any> {
		try {
			let insertData = [];
			let count = 1;
			request.body.forEach(async (element) => {
				let additiveData = await this.additivesTasks.findOne({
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
				} else {
					let tempDataSet: { [k: string]: any } = {
						additive_id: element.additiveId ? element.additiveId : null,
						updated_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
						updated_by: request.headers.userId ? request.headers.userId : 0
					}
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

					await this.additivesTasks.update(tempDataSet, {
						where: {
							additive_id: element.additiveId
						}
					});
				}

				if (element.researchStageId) {
					await this.additives.update({ status: element.researchStageId }, {
						where: {
							id: element.additiveId
						}
					});
				}

				if (count == request.body.length) {

					if (insertData.length > 0) {
						await this.additivesTasks.bulkCreate(insertData);
					}

					return callback(false)
				}
				count++;

			});


		} catch (error) {

			return callback(true, error)
		}
	}

	public async additiveIdIsExist(id: number, callback: Function): Promise<any> {
		try {
			let check = false;
			let queryObject = { id: id };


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

	public async languageIdIsExist(id: number, callback: Function): Promise<any> {
		try {
			let check = false;
			let queryObject = { id: id };


			let categoryData = await this.languages.findOne({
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

	public async combinationIdIsExist(id: number, callback: Function): Promise<any> {
		try {
			let check = false;
			let queryObject = { combination_group_id: id };


			let categoryData = await this.additivesReplacements.findOne({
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

	public async getAdditiveCount(callback: Function): Promise<any> {
		try {

			let additivesCount = await this.additives.findAll({
				attributes: [
					['status', 'statusId'],
					[Sequelize.col('statusTable.name'), 'statusName'],
					[Sequelize.fn("COUNT", "additives.id"), "count"]
				],
				include: [{
					model: this.status,
					as: "statusTable",
					attributes: [],
					required: true
				}],
				group: ['additives.status']
			});
			const totalCount = await this.additives.count();


			additivesCount = JSON.parse(JSON.stringify(additivesCount));

			additivesCount.forEach(data => {
				data.percentage = ((data.count / totalCount) * 100).toFixed(2);
			});

			return callback(false, additivesCount, "ADTIVE0026")

		} catch (error) {
			console.log(error);

			return callback(true, null, "GEN0004")
		}
	}

	public async getAdditiveTaskDetail(additiveId: number, callback: Function): Promise<any> {
		try {

			let additivesData = await this.additives.findOne({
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
					[Sequelize.col('researchStageTable.name'), 'additiveStatusName'],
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
			return callback(false, additivesData)

		} catch (error) {
			console.log(error);

			return callback(true, error)
		}
	}

	public async deleteAdditiveTaskByid(additiveTaskId: number, callback: Function): Promise<any> {
		try {

			await this.additivesTasks.destroy({
				where: { 'id': additiveTaskId }
			});

			return callback(false)

		} catch (error) {
			return callback(true)
		}
	}


	public async addAdditivesRegions(regionsData: addAdditiveRegions, callback: Function): Promise<any> {
		try {
			let error = true;


			let dbSet = {
				additive_id: regionsData.additiveId,
				region_id: regionsData.regionId,
				created_by: regionsData.createdBy,
				created_at: regionsData.createdAt
			}

			let additivesRegionsData = await this.additivesRegions.create(dbSet);

			if (additivesRegionsData) {
				error = false;
			}

			return callback(error, additivesRegionsData.id)


		} catch (error) {
			console.log(error);

			return callback(true)
		}
	}

	public async getAdditivesRegionsList(additiveId: number, callback: Function): Promise<any> {
		try {

			let additivesRegionsData = await this.additivesRegions.findAll({
				where: { 'additive_id': additiveId }
			});

			additivesRegionsData = JSON.parse(JSON.stringify(additivesRegionsData));
			return callback(false, additivesRegionsData)

		} catch (error) {
			console.log(error);

			return callback(true, error)
		}
	}

	public async getAdditiveRegionsDetail(additiveRegionId: number, callback: Function): Promise<any> {
		try {

			let additivesRegionsData = await this.additivesRegions.findOne({
				where: { 'id': additiveRegionId }
			});

			additivesRegionsData = JSON.parse(JSON.stringify(additivesRegionsData));
			return callback(false, additivesRegionsData)

		} catch (error) {
			console.log(error);

			return callback(true, error)
		}
	}

	public async addFunctionalities(functionalitiesData: AddFunctionalities, callback: Function): Promise<any> {
		try {

			let error = true;


			let dbSet = {
				additive_id: functionalitiesData.additiveId,
				functionality_id: functionalitiesData.functionalityId,
				additive_sub_part: functionalitiesData.additiveSubPart,
				created_by: functionalitiesData.createdBy,
				created_at: functionalitiesData.createdAt
			}

			let additivesFunctionalities = await this.additivesFunctionalities.create(dbSet);

			if (additivesFunctionalities.id) {
				error = false;
			}
			console.log(additivesFunctionalities.id);

			return callback(error, additivesFunctionalities.id)

		} catch (error) {
			console.log(error);

			return callback(true, error)
		}
	}


	public async updateAdditiveFunctionalities(functionalitiesData: UpdateFunctionalities, callback: Function): Promise<any> {
		try {

			let error = false;

			let dbSet: { [k: string]: any } = {
				updated_at: functionalitiesData.updatedAt,
				updated_by: functionalitiesData.updatedBy
			}

			if (functionalitiesData.additiveId) {
				dbSet.additive_id = functionalitiesData.additiveId;
			}

			if (functionalitiesData.functionalityId) {
				dbSet.functionality_id = functionalitiesData.functionalityId;
			}

			if (functionalitiesData.additiveSubPart) {
				dbSet.additive_sub_part = functionalitiesData.additiveSubPart;
			}

			await this.additivesFunctionalities.update(dbSet, {
				where: {
					id: functionalitiesData.additiveFunctionalitiesId
				}
			});


			return callback(error, functionalitiesData.additiveFunctionalitiesId);

		} catch (error) {
			console.log(error);

			return callback(true, error)
		}
	}

	public async getAdditiveFunctionalities(additiveId: number, callback: Function): Promise<any> {
		try {

			let additivesFunctionalities = await this.additivesFunctionalities.findAll({
				where: { 'additive_id': additiveId }
			});

			additivesFunctionalities = JSON.parse(JSON.stringify(additivesFunctionalities));
			return callback(false, additivesFunctionalities)

		} catch (error) {
			console.log(error);

			return callback(true, error)
		}
	}

	public async getAdditiveFunctionalitiesDetail(additiveFunctionalitiesId: number, callback: Function): Promise<any> {
		try {

			let additivesFunctionalities = await this.additivesFunctionalities.findOne({
				where: { 'id': additiveFunctionalitiesId }
			});

			additivesFunctionalities = JSON.parse(JSON.stringify(additivesFunctionalities));
			return callback(false, additivesFunctionalities)

		} catch (error) {
			console.log(error);

			return callback(true, error)
		}
	}

	public async deleteFunctionalitiesByid(additiveFunctionalitiesId: number, callback: Function): Promise<any> {
		try {

			await this.additivesFunctionalities.destroy({
				where: { 'id': additiveFunctionalitiesId }
			});

			return callback(false)

		} catch (error) {
			return callback(true)
		}
	}

	public async deleteFunctionalities(additiveId: number, callback: Function): Promise<any> {
		try {

			await this.additivesFunctionalities.destroy({
				where: { 'additive_id': additiveId }
			});

			return callback(false)

		} catch (error) {
			return callback(true)
		}
	}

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

	public async seachTasks(searchObject, callback: Function): Promise<any> {
		try {
			let condition: { [k: string]: any } = {};
			condition = {
				attributes: [
					["id", "additiveId"],
					["name", "name"],
					["number", "number"],
					["max_level", "maxLevel"],
					["status", "additivesStatusId"],
					['created_by', 'createdBy'],
					['created_at', 'createdAt'],
					['updated_by', 'updatedBy'],
					[Sequelize.col('researchStageTable.name'), 'plantStatusName']
				],
				include: [{
					model: this.researchStages,
					as: "researchStageTable",
					attributes: [],
					required: true
				}],
				order: [
					[Sequelize.literal("additives.id"), "DESC"]
				]
			};

			let additivesWhereCondition: { [k: string]: any } = {}

			if (searchObject.name) {
				additivesWhereCondition.name = { [Op.like]: "%" + searchObject.name + "%" };
			}

			if (!_.isEmpty(additivesWhereCondition)) {
				condition.where = additivesWhereCondition;
			}

			let additivesData = await this.additives.findAll(condition);

			additivesData = JSON.parse(JSON.stringify(additivesData));

			return callback(false, additivesData)

		} catch (error) {
			console.log(error);

			return callback(true, error)
		}
	}

	public async updatePhysicoChemicalAdditives(additiveData, callback: Function): Promise<any> {
		try {
			let additivesSet = await this.additivesPhysico.findOne({
				where: { 'additive_id': additiveData.additive_id }
			});

			if (additivesSet !== null) {
				delete additiveData.created_at;
				delete additiveData.created_by;
				await this.additivesPhysico.update(additiveData, {
					where: { 'additive_id': additiveData.additive_id }
				});

			} else {
				delete additiveData.updated_at;
				delete additiveData.updated_by;
				await this.additivesPhysico.create(additiveData);
			}


			return callback(false)

		} catch (error) {
			console.log(error);

			return callback(true)
		}
	}

	public async getPhysicoChemicalDetail(additiveId: number, callback: Function): Promise<any> {
		try {

			let additivesPhysico = await this.additivesPhysico.findOne({
				where: { 'additive_id': additiveId }
			});

			additivesPhysico = JSON.parse(JSON.stringify(additivesPhysico));
			return callback(false, additivesPhysico)

		} catch (error) {
			console.log(error);

			return callback(true, error)
		}
	}


	public async updateOrganolepticAdditives(additiveData, callback: Function): Promise<any> {
		try {
			let additiveSet = await this.additivesOrganoleptic.findOne({
				where: { 'additive_id': additiveData.additive_id }
			});

			if (additiveSet !== null) {
				delete additiveData.created_at;
				delete additiveData.created_by;
				await this.additivesOrganoleptic.update(additiveData, {
					where: { 'additive_id': additiveData.additive_id }
				});

			} else {
				delete additiveData.updated_at;
				delete additiveData.updated_by;
				await this.additivesOrganoleptic.create(additiveData);
			}


			return callback(false)

		} catch (error) {
			console.log(error);

			return callback(true)
		}
	}

	public async getOrganolepticDetail(additiveId: number, callback: Function): Promise<any> {
		try {

			let additivePhysico = await this.additivesOrganoleptic.findOne({
				where: { 'additive_id': additiveId }
			});

			additivePhysico = JSON.parse(JSON.stringify(additivePhysico));
			return callback(false, additivePhysico)

		} catch (error) {

			return callback(true, error)
		}
	}

	public async addAdditiveProductCat(additiveSet: AdditiveProductCat, callback: Function): Promise<any> {
		try {
			let error = true;


			let dbSet = {
				additive_id: additiveSet.additiveId,
				product_category_id: additiveSet.productCategoryId,
				status: additiveSet.status,
				created_by: additiveSet.createdBy,
				created_at: additiveSet.createdAt
			}

			let additiveData = await this.additivesCat.create(dbSet);

			if (additiveData.id) {
				error = false;
			}

			return callback(error, additiveData.id)


		} catch (error) {

			return callback(true, error)
		}
	}

	public async getAdditiveProductCatList(additiveId: number, callback: Function): Promise<any> {
		try {

			let additivesCat = await this.additivesCat.findAll({
				where: { 'additive_id': additiveId }
			});

			additivesCat = JSON.parse(JSON.stringify(additivesCat));
			return callback(false, additivesCat)

		} catch (error) {

			return callback(true, error)
		}
	}

	public async getProductCatDetail(additiveProductCatId: number, callback: Function): Promise<any> {
		try {

			let additivesCat = await this.additivesCat.findOne({
				where: { 'id': additiveProductCatId }
			});

			additivesCat = JSON.parse(JSON.stringify(additivesCat));
			return callback(false, additivesCat)

		} catch (error) {

			return callback(true, error)
		}
	}

	public async deleteProductCatByid(additiveProductCatId: number, callback: Function): Promise<any> {
		try {

			await this.additivesCat.destroy({
				where: { 'id': additiveProductCatId }
			});

			return callback(false)

		} catch (error) {

			return callback(true)
		}
	}

	public async deleteProductCat(additiveId: number, callback: Function): Promise<any> {
		try {

			await this.additivesCat.destroy({
				where: { 'additive_id': additiveId }
			});

			return callback(false)

		} catch (error) {

			return callback(true)
		}
	}

	public async addAdditiveFoodCat(additiveSet: AdditiveFoodCat, callback: Function): Promise<any> {
		try {
			let error = true;


			let dbSet = {
				additive_id: additiveSet.additiveId,
				food_category_id: additiveSet.foodCategoryId,
				status: additiveSet.status,
				created_by: additiveSet.createdBy,
				created_at: additiveSet.createdAt
			}

			let additiveData = await this.additivesFoodCategories.create(dbSet);

			if (additiveData.id) {
				error = false;
			}

			return callback(error, additiveData.id)


		} catch (error) {

			return callback(true, error)
		}
	}

	public async getAdditiveFoodCatList(additiveId: number, callback: Function): Promise<any> {
		try {

			let additiveCat = await this.additivesFoodCategories.findAll({
				where: { 'additive_id': additiveId }
			});

			additiveCat = JSON.parse(JSON.stringify(additiveCat));
			return callback(false, additiveCat)

		} catch (error) {

			return callback(true, error)
		}
	}

	public async getFoodCatDetail(additiveFoodCatId: number, callback: Function): Promise<any> {
		try {

			let additivesCat = await this.additivesFoodCategories.findOne({
				where: { 'id': additiveFoodCatId }
			});

			additivesCat = JSON.parse(JSON.stringify(additivesCat));
			return callback(false, additivesCat)

		} catch (error) {

			return callback(true, error)
		}
	}

	public async deleteFoodCatByid(additiveFoodCatId: number, callback: Function): Promise<any> {
		try {

			await this.additivesFoodCategories.destroy({
				where: { 'id': additiveFoodCatId }
			});

			return callback(false)

		} catch (error) {

			return callback(true)
		}
	}

	public async deleteFoodCat(additiveId: number, callback: Function): Promise<any> {
		try {

			await this.additivesFoodCategories.destroy({
				where: { 'additive_id': additiveId }
			});

			return callback(false)

		} catch (error) {

			return callback(true)
		}
	}


	public async addReplacement(additiveSet: AdditiveReplacement, callback: Function): Promise<any> {
		try {
			let error = true;
			let combinationGroupId = 0;

			let additiveReplacement = await this.additivesReplacements.findOne({
				where: { 'additive_id': additiveSet.additiveId }
			});

			if (additiveReplacement != null) {
				combinationGroupId = additiveReplacement.combination_group_id;
			} else {
				let additiveReplacementTemp = await this.additivesReplacements.findOne({
					attributes: [
						[Sequelize.fn('MAX', Sequelize.col('combination_group_id')), 'maxId']
					]
				});

				additiveReplacementTemp = JSON.parse(JSON.stringify(additiveReplacementTemp));
				combinationGroupId = parseInt(additiveReplacementTemp.maxId) + 1;
			}

			let dbSet = {
				additive_id: additiveSet.additiveId,
				plant_id: additiveSet.plantId,
				plant_part_id: additiveSet.plantPartId,
				combination_group_id: combinationGroupId,
				created_by: additiveSet.createdBy,
				created_at: additiveSet.createdAt
			}

			let additiveData = await this.additivesReplacements.create(dbSet);

			if (additiveData.id) {
				error = false;
			}

			return callback(error, additiveData.id)


		} catch (error) {

			return callback(true, error)
		}
	}

	public async getAdditiveReplacement(additiveId: number, callback: Function): Promise<any> {
		try {

			let additiveReplacement = await this.additivesReplacements.findAll({
				where: { 'additive_id': additiveId }
			});

			additiveReplacement = JSON.parse(JSON.stringify(additiveReplacement));
			return callback(false, additiveReplacement)

		} catch (error) {

			return callback(true, error)
		}
	}

	public async deleteReplacementById(additiveReplacementId: number, callback: Function): Promise<any> {
		try {

			await this.additivesReplacements.destroy({
				where: { 'id': additiveReplacementId }
			});

			return callback(false)

		} catch (error) {

			return callback(true)
		}
	}

	public async addReplacementRegions(additiveSet: AdditiveReplacementRegions, callback: Function): Promise<any> {
		try {
			let error = true;


			let dbSet = {
				combination_id: additiveSet.combinationId,
				region_id: additiveSet.regionId,
				created_by: additiveSet.createdBy,
				created_at: additiveSet.createdAt
			}

			let additiveData = await this.additivesReplacementsRegions.create(dbSet);

			if (additiveData.id) {
				error = false;
			}

			return callback(error, additiveData.id)


		} catch (error) {

			return callback(true, error)
		}
	}

	public async getAdditiveReplacementRegions(id: number, callback: Function): Promise<any> {
		try {
			console.log(id);

			let additiveReplacementRegions = await this.additivesReplacementsRegions.findOne({
				where: { 'id': id }
			});

			additiveReplacementRegions = JSON.parse(JSON.stringify(additiveReplacementRegions));
			return callback(false, additiveReplacementRegions)

		} catch (error) {

			return callback(true, error)
		}
	}


	public async deleteReplacementRegionsById(id: number, callback: Function): Promise<any> {
		try {

			await this.additivesReplacementsRegions.destroy({
				where: { 'id': id }
			});

			return callback(false)

		} catch (error) {

			return callback(true)
		}
	}
	public async getAdditivesListWithPagination(keyword: string, page: number, size: number, callback: Function): Promise<any> {
		try {
			let check = false;
			const limit = size ? size : parseInt(process.env.DEFAULT_RECORDS_LIMIT);
			const offset = page > 1 ? (page - 1) * limit : parseInt(process.env.DEFAULT_RECORDS_OFFSET);
			const queryCheck = keyword ? {
				where: {
					name: {
						[Op.like]: `%${keyword}%`
					}
				},
				order: [
					["id", "DESC"]
				],
				limit, offset
			} : {
				order: [
					["id", "DESC"]
				],
				limit, offset
			};
			let additivesData = await this.additives.findAndCountAll(queryCheck);
			additivesData = JSON.parse(JSON.stringify(additivesData));
			if (additivesData === null) {
				check = true;
			}
			return callback(check, additivesData, "ADTIVE0004")
		} catch (error) {
			return callback(true, null, "GEN0004")
		}
	}
}

export default new Additives();