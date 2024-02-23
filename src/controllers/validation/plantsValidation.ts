import { body,param, check } from "express-validator";
import foodCategoryModel from "../../models/foodCategoryModel";
import plantsModel from "../../models/plantsModel";
import responseCode from '../../helpers/response';
import userModel from "../../models/userModel";
import researchStagesModel from "../../models/researchStagesModel";
import regionModel from '../../models/regionModel';
import functionalityModel from '../../models/functionalityModel';
import plantPartsModel from '../../models/plantPartsModel';
import productCategoryModel from '../../models/productCategoryModel';
import additivesModel from "../../models/additivesModel";

// valication for registation request

class AddPlants {


	public addPlants() {
		return [
			body("commonName").isLength({ min: 1, max: 200 }).trim().withMessage("Common name has not empty and non-alphanumeric characters."),
			body("scientificName").isLength({ min: 1, max: 100 }).trim().withMessage("Scientific name has not empty and non-alphanumeric characters."),
			body("species").isLength({ min: 1, max: 50 }).trim().withMessage("Species has not empty and non-alphanumeric characters."),
			body("foodCategoryId").isNumeric().withMessage("Invalid Food Category.").custom((value) => {
				return new Promise(function (resolve, reject) {
					foodCategoryModel.foodCategoryIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['VAL0007'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("sourceId").isNumeric().withMessage("Invalid source Id.").custom((value) => {
				return new Promise(function (resolve, reject) {
					plantsModel.sourceIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['VAL0008'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("genus").isLength({ min: 1, max: 50 }).trim().withMessage("Genus has not empty."),
			body("family").isLength({ min: 1, max: 50 }).trim().withMessage("Family has not empty."),
			body("edibleRating").isLength({ min: 1, max: 100 }).withMessage("Edible Rating has not empty."),
			body("remarks").isLength({ min: 1 }).withMessage("Remarks has not empty."),
			body("edibleParts").isLength({ min: 1, max: 250 }).withMessage("Edible parts has not empty."),

		]
	}

	public updatePlants() {
		return [
			body("commonName").optional().isLength({ min: 1, max: 200 }).trim().withMessage("Common name should not empty."),
			body("sourceId").optional().isNumeric().withMessage("Invalid source Id.").custom((value) => {
				return new Promise(function (resolve, reject) {
					plantsModel.sourceIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['VAL0008'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			// body("scientificName").optional().isLength({ min: 1, max:100 }).trim().withMessage("Scientific name has not empty and non-alphanumeric characters."),
			// body("family").optional().isLength({ min: 1, max:50 }).trim().withMessage("Family has not empty."),
			// body("edibleUse").optional().isLength({ min: 1, max:100 }).withMessage("Edible use has not empty."),
			// body("remarks").optional().isLength({ min: 1, max:500 }).withMessage("remarks has not empty."),
			// body("edibleParts").optional().isLength({ min: 1, max:250 }).withMessage("Edible parts has not empty."),
			// body("comment").optional().isLength({ min: 0, max:250 }).withMessage("Comment has not empty."),
		]
	}

	public updatePlantTask() {
		return [
			body("*.plantId").isNumeric().withMessage("Plant Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					plantsModel.plantIdIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0007'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("*.assignedTo").optional().isNumeric().withMessage("User Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					userModel.userIsExist(value, function (error, data) {
						if (error) {
							reject(responseCode['VAL0004'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("*.stage").optional().isNumeric().withMessage("Stage Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					researchStagesModel.researchStageIdIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0008'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("*.comment").optional().isLength({ min: 1, max: 500 }).withMessage("Comment length should be less then 500 characters."),
			body("*.dueDate").optional().isNumeric().withMessage("Invalid Due Date.")

		]
	}

	public getPlantTaskList() {
		return [
			body("currentStatus").optional().isNumeric().withMessage("Current Status Id Should be numeric."),
			body("taskStatus").optional().isNumeric().withMessage("Task Status Id Should be numeric."),
			body("lastUpdatedBy").optional().isNumeric().withMessage("User Id Should be numeric."),
			body("assignedFrom").optional().isNumeric().withMessage("User Id Should be numeric."),
			body("assignedTo").optional().isNumeric().withMessage("User Id Should be numeric."),
			// body("dueDateFrom").optional().isDate().withMessage("Invalid Date Formate."),
			// body("dueDateTo").optional().isDate().withMessage("Invalid Date Formate."),
			body("sourceId").optional().isNumeric().withMessage("Source Should be numeric."),
			body("page").optional().isNumeric().withMessage("page Should be numeric."),
			body("limit").optional().isNumeric().withMessage("Limit Should be numeric."),

		];
	}

	public addPlantRegions() {
		return [
			body("plantId").isNumeric().withMessage("Plant Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					plantsModel.plantIdIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0007'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("regionId").isNumeric().withMessage("Region Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					regionModel.regionIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['REGION0001'].msg);
						} else {
							resolve(false);
						}
					});
				});
			})

		]
	}

	public setDefaultImage() {
		return [
			body("plantId").isNumeric().withMessage("Plant Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					plantsModel.plantIdIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0007'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("plantImageId").isNumeric().withMessage("Image Id Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					plantsModel.imageIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0043'].msg);
						} else {
							resolve(false);
						}
					});
				});
			})

		]
	}

	public addFunctionalities() {
		return [
			body("plantId").isNumeric().withMessage("Plant Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					plantsModel.plantIdIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0007'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("plantPart").isNumeric().withMessage("Plant Part Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					plantPartsModel.plantPartsIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0032'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("source").optional().isNumeric().withMessage("Invalid source Id.").custom((value) => {
				return new Promise(function (resolve, reject) {
					plantsModel.sourceIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['VAL0008'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("functionality").isNumeric().withMessage("Functionality Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					functionalityModel.functionalityIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0011'].msg);
						} else {
							resolve(false);
						}
					});
				});
			})
		]
	}

	public updatePlantFunctionalities() {
		return [
			body("plantId").optional().isNumeric().withMessage("Plant Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					plantsModel.plantIdIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0007'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("plantPart").optional().isNumeric().withMessage("Plant Part Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					plantPartsModel.plantPartsIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0032'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("source").optional().isNumeric().withMessage("Invalid source Id.").custom((value) => {
				return new Promise(function (resolve, reject) {
					plantsModel.sourceIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['VAL0008'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("functionality").optional().isNumeric().withMessage("Functionality Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					functionalityModel.functionalityIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0011'].msg);
						} else {
							resolve(false);
						}
					});
				});
			})
		]
	}

	public updatePhysicoChemicalPlant() {
		return [
			body("plantId").isNumeric().withMessage("Plant Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {

					plantsModel.plantIdIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0007'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("plantPartId").optional().isNumeric().withMessage("Plant Part Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					plantPartsModel.plantPartsIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0032'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("meltingFreezingPoint").optional().isLength({ min: 1, max: 250 }).withMessage("meltingFreezingPoint less than 250 char."),
			body("boilingPoint").optional().isLength({ min: 1, max: 250 }).withMessage("boilingPoint less than 250 char."),
			body("pka").optional().isLength({ min: 1, max: 250 }).withMessage("pka less than 250 char."),
			body("phMaximumConcentration").optional().isLength({ min: 1, max: 250 }).withMessage("phMaximumConcentration less than 250 char."),
			body("ec").optional().isLength({ min: 1, max: 250 }).withMessage("ec less than 250 char."),
			body("moisture").optional().isLength({ min: 1, max: 250 }).withMessage("moisture less than 250 char."),
			body("coefficentOfExpansion").optional().isLength({ min: 1, max: 250 }).withMessage("coefficentOfExpansion less than 250 char."),
			body("porosity").optional().isLength({ min: 1, max: 250 }).withMessage("porosity less than 250 char."),
			body("density").optional().isLength({ min: 1, max: 250 }).withMessage("density less than 250 char."),
			body("flammability").optional().isLength({ min: 1, max: 250 }).withMessage("flammability less than 250 char."),
			body("thermalStability").optional().isLength({ min: 1, max: 250 }).withMessage("thermalStability less than 250 char."),
			body("viscosity").optional().isLength({ min: 1, max: 250 }).withMessage("viscosity less than 250 char."),
			body("gelificationEmulsification").optional().isLength({ min: 1, max: 250 }).withMessage("gelificationEmulsification less than 250 char."),
			body("crystallization").optional().isLength({ min: 1, max: 250 }).withMessage("crystallization less than 250 char."),
			body("adhesiveStrength").optional().isLength({ min: 1, max: 250 }).withMessage("adhesiveStrength less than 250 char."),
			body("cohesiveStrength").optional().isLength({ min: 1, max: 250 }).withMessage("cohesiveStrength less than 250 char."),

			body("leaveningPower").optional().isLength({ min: 1, max: 250 }).withMessage("leaveningPower less than 250 char."),
			body("micMlcMicrobial").optional().isLength({ min: 1, max: 250 }).withMessage("micMlcMicrobial less than 250 char."),
			body("oxidation").optional().isLength({ min: 1, max: 250 }).withMessage("oxidation less than 250 char."),
			body("compressiveStrength").optional().isLength({ min: 1, max: 250 }).withMessage("compressiveStrength less than 250 char."),
			body("tensileStrength").optional().isLength({ min: 1, max: 250 }).withMessage("tensileStrength less than 250 char."),
			body("shearResistance").optional().isLength({ min: 1, max: 250 }).withMessage("shearResistance less than 250 char."),
			body("impact").optional().isLength({ min: 1, max: 250 }).withMessage("impact less than 250 char."),
			body("others").optional().isLength({ min: 1, max: 250 }).withMessage("others less than 250 char."),
			body("zetaPotential").optional().isLength({ min: 1, max: 250 }).withMessage("zeta potential less than 250 char."),

		]
	}

	public updateNutrionalInformationPlant() {
		return [
			body("plantId").isNumeric().withMessage("Plant Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {

					plantsModel.plantIdIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0007'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("plantPartId").optional().isNumeric().withMessage("Plant Part Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					plantPartsModel.plantPartsIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0032'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("calories").optional().isLength({ min: 1, max: 250 }).withMessage("calories less than 250 char."),
			body("proteins").optional().isLength({ min: 1, max: 250 }).withMessage("proteins less than 250 char."),
			body("netCarbohydrates").optional().isLength({ min: 1, max: 250 }).withMessage("netCarbohydrates less than 250 char."),
			body("freeSugars").optional().isLength({ min: 1, max: 250 }).withMessage("freeSugars less than 250 char."),
			body("sodium").optional().isLength({ min: 1, max: 250 }).withMessage("sodium less than 250 char."),
			body("totalFats").optional().isLength({ min: 1, max: 250 }).withMessage("totalFats less than 250 char."),
			body("saturatedFats").optional().isLength({ min: 1, max: 250 }).withMessage("saturatedFats less than 250 char."),
			body("monoInsaturatedFats").optional().isLength({ min: 1, max: 250 }).withMessage("monoInsaturatedFats less than 250 char."),
			body("polyInsaturatedFats").optional().isLength({ min: 1, max: 250 }).withMessage("polyInsaturatedFats less than 250 char."),
			body("transFats").optional().isLength({ min: 1, max: 250 }).withMessage("transFats less than 250 char."),
			body("cholesterol").optional().isLength({ min: 1, max: 250 }).withMessage("cholesterol less than 250 char."),
			body("totalFiber").optional().isLength({ min: 1, max: 250 }).withMessage("totalFiber less than 250 char."),
			body("solubleFiber").optional().isLength({ min: 1, max: 250 }).withMessage("solubleFiber less than 250 char."),
			body("insolubleFiber").optional().isLength({ min: 1, max: 250 }).withMessage("insolubleFiber less than 250 char."),
			body("vitamins").optional().isLength({ min: 1, max: 250 }).withMessage("vitamins less than 250 char."),
			body("minerals").optional().isLength({ min: 1, max: 250 }).withMessage("minerals less than 250 char.")
		]
	}

	public updateOrganolepticPlant() {
		return [
			body("plantId").isNumeric().withMessage("Plant Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {

					plantsModel.plantIdIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0007'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("plantPartId").optional().isNumeric().withMessage("Plant Part Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					plantPartsModel.plantPartsIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0032'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("formShapeSize").optional().isLength({ min: 1, max: 250 }).withMessage("formShapeSize less than 250 char."),
			body("tastePurgeTrap").optional().isLength({ min: 1, max: 250 }).withMessage("tastePurgeTrap less than 250 char."),
			body("dosha").optional().isLength({ min: 1, max: 250 }).withMessage("dosha less than 250 char."),
			body("panchabuta").optional().isLength({ min: 1, max: 250 }).withMessage("panchabuta less than 250 char."),
			body("temperature").optional().isLength({ min: 1, max: 250 }).withMessage("temperature less than 250 char."),
		]
	}

	public updateToxicologyPlant() {
		return [
			body("plantId").isNumeric().withMessage("Plant Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {

					plantsModel.plantIdIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0007'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("plantPartId").optional().isNumeric().withMessage("Plant Part Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					plantPartsModel.plantPartsIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0032'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("toxicity").optional().isBoolean().withMessage("toxicity should be Yes or No."),
		    //body("healthRelatedConcern").optional().isLength({ min: 1, max: 500 }).withMessage("healthRelatedConcern should less than 500 char."),
			//body("explanation").optional().isLength({ min: 1, max: 500 }).withMessage("explanation less than 500 char.")
		]
	}

	public updateSustainabilityPlant() {
		return [
			body("plantId").isNumeric().withMessage("Plant Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {

					plantsModel.plantIdIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0007'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("plantPartId").optional().isNumeric().withMessage("Plant Part Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					plantPartsModel.plantPartsIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0032'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("socialConcerns").optional().isBoolean().withMessage("socialConcerns should be Yes or No."),
			body("landConsumption").optional().isLength({ min: 1, max: 250 }).withMessage("landConsumption less than 250 char."),
			body("waterConsumption").optional().isLength({ min: 1, max: 250 }).withMessage("waterConsumption less than 250 char."),
			body("energyConsumption").optional().isLength({ min: 1, max: 250 }).withMessage("energyConsumption less than 250 char."),
			body("timeConsumption").optional().isLength({ min: 1, max: 250 }).withMessage("timeConsumption less than 250 char."),
			// body("zoneAvailability").optional().isLength({ min: 1 }).withMessage("zoneAvailability less than 250 char."),
			// body("carbonFootprint").optional().isLength({ min: 1, max: 250 }).withMessage("carbonFootprint less than 250 char."),
			//body("socialConcernsExplanation").optional().isLength({ min: 1, max: 250 }).withMessage("elasticity less than 250 char."),
			//body("sourcesOfInfo").optional().isLength({ min: 1, max: 250 }).withMessage("sourcesOfInfo less than 250 char.")
		]
	}

	public updateAyurvedaPlant() {
		return [
			body("plantId").isNumeric().withMessage("Plant Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {

					plantsModel.plantIdIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0007'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("plantPartId").optional().isNumeric().withMessage("Plant Part Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					plantPartsModel.plantPartsIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0032'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("temperature").optional().isLength({ min: 1, max: 250 }).withMessage("Temperature will be numeric."),
			//body("guna").optional().isLength({ min: 1, max: 250 }).withMessage("guna less than 250 char."),
			
		]
	}

	public updatePlantProperties() {
		return [
			body("plantId").isNumeric().withMessage("Plant Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {

					plantsModel.plantIdIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0007'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("propertyType").custom((value) => {
				let tables = ["physicochemical", "organoleptic", "nutrional", "toxicology", "sustainability", "ayurveda"];				
				if (tables.indexOf(value.toLowerCase()) === -1) {
					return Promise.reject("Invalid property Type");
				}
				return Promise.resolve(false);


			}),
			body("plantExtractionId").isNumeric().withMessage("Plant Extraction Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					plantsModel.plantExtractionIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0051'].msg);
						} else {
							resolve(false);
						}
					});
				});
			})
		]
	}

	public updatePlantSusatainAyurveda() {
		return [
			body("plantId").isNumeric().withMessage("Plant Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {

					plantsModel.plantIdIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0007'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("propertyType").custom((value) => {
				let tables = ["sustainability", "ayurveda"];				
				if (tables.indexOf(value.toLowerCase()) === -1) {
					return Promise.reject("Invalid property Type");
				}
				return Promise.resolve(false);
			})
		]
	}

	public addPlantProductCat() {
		return [
			body("plantId").isNumeric().withMessage("Plant Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {

					plantsModel.plantIdIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0007'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("productCategoryId").isNumeric().withMessage("product Category Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {

					productCategoryModel.productCategoryIdIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0026'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
		]
	}

	public addPlantFoodCat() {
		return [
			body("plantId").isNumeric().withMessage("Plant Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {

					plantsModel.plantIdIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0007'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("foodCategoryId").isNumeric().withMessage("Invalid Food Category.").custom((value) => {
				return new Promise(function (resolve, reject) {
					foodCategoryModel.foodCategoryIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['VAL0007'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
		]
	}

	public getPlantFunctionalities() {
		return [
			body("page").optional().isNumeric().withMessage("page Should be numeric."),
			body("limit").optional().isNumeric().withMessage("Limit Should be numeric."),
		];
	}

	public addPlantExtraction() {
		return [
			body("plantId").isNumeric().withMessage("Plant Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {

					plantsModel.plantIdIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0007'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("plantPart").isNumeric().withMessage("Plant Part Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					plantPartsModel.plantPartsIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0032'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("plantForm").isNumeric().withMessage("Form Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					plantsModel.formIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0045'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("preparation").isLength({ min: 1 }).withMessage("Preparation is required Field.")

		];
	}

	public updatePlantExtraction() {
		return [
			body("plantPart").optional().isNumeric().withMessage("Plant Part Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					plantPartsModel.plantPartsIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0032'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("plantForm").optional().isNumeric().withMessage("Form Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					plantsModel.formIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0045'].msg);
						} else {
							resolve(false);
						}
					});
				});
			})

		];
	}

	public additivePeparationLink() {
		return [
			body("additiveId").isNumeric().withMessage("Additive Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					additivesModel.additiveIdIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['ADTIVE0007'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("plantExtractionId").isLength({ min: 1 }).withMessage("Preparation is required Field.")]
	}

	// public plantReplacementSuggestion() {
	// 	return [
	// 		// body("boilingPoint").optional().isNumeric().withMessage("Boling point should be numeric"),
	// 		// body("freezingPoint").optional().isNumeric().withMessage("Frezzing point should be numeric"),
	// 		body("propertValue").optional().isNumeric().withMessage("PH concentration should be numeric"),
			
	// 		param("functionalitiesId").isNumeric().withMessage("Functionality id Should be numeric").custom((value) => {
	// 			return new Promise(function (resolve, reject) {
	// 				plantsModel.functionalityIdIsExist(value, function (error, data) {
	// 					if (!error) {
	// 						reject(responseCode['PLANT0055'].msg);
	// 					} else {
	// 						resolve(false);
	// 					}
	// 				});
	// 			});
	// 		})
	// 	];
	// }
}

export default AddPlants;