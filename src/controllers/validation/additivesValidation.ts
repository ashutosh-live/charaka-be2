import { body,check }  from  "express-validator";
import foodCategoryModel from  "../../models/foodCategoryModel";
import additivesModel from  "../../models/additivesModel";
import responseCode from '../../helpers/response';
import userModel from  "../../models/userModel";
import researchStagesModel from  "../../models/researchStagesModel";
import regionModel from '../../models/regionModel';
import functionalityModel from '../../models/functionalityModel';
import productCategoryModel from '../../models/productCategoryModel';

// valication for registation request

class AdditivesPlants {


	public addAdditives(){
		return [
			body("name").isLength({ min: 1, max:50 }).trim().withMessage("Name has not empty."),
			body("number").isNumeric().trim().withMessage("Number should be numaric."),
			body("maxLevel").optional().isLength({ min: 1, max:100 }).withMessage("Max level should be numaric."),
			body("foodCategoryId").optional().isNumeric().withMessage("Invalid Food Category.").custom((value) => {
				return new Promise(function(resolve, reject) {
					foodCategoryModel.foodCategoryIsExist(value,function(error,data){							
							if (!error) {
								reject(responseCode['VAL0007'].msg);
							}else{
								resolve(false);
							}
						});
					});
			}),
			
			// Sanitize fields.
			body("name").escape(),
			body("number").escape(),
			body("maxLevel").escape(),

		]
	}

	public updateAdditives(){
		return [
			body("name").optional().isLength({ min: 1, max:50 }).trim().withMessage("Name has not empty."),
			body("number").optional().isNumeric().trim().withMessage("Number should be numaric."),
			body("maxLevel").optional().isLength({ min: 1, max:100 }).withMessage("Max level should be numaric."),

			// Sanitize fields.
			body("name").escape(),
			body("number").escape(),
			body("maxLevel").escape(),

		]
	}

	public updateAdditiveTask(){
		return [
			body("*.additiveId").isNumeric().withMessage("Additive Id Should be numaric.").custom((value) => {
				return new Promise(function(resolve, reject) {
					additivesModel.additiveIdIsExist(value,function(error,data){							
							if (!error) {
								reject(responseCode['ADTIVE0007'].msg);
							}else{
								resolve(false);
							}
						});
					});
			}),
			body("*.assignedTo").isNumeric().withMessage("User Id Should be numaric.").custom((value) => {
				return new Promise(function(resolve, reject) {
					userModel.userIsExist(value,function(error,data){							
							if (error) {
								reject(responseCode['VAL0004'].msg);
							}else{
								resolve(false);
							}
						});
					});
			}),
			body("*.researchStageId").isNumeric().withMessage("Status Should be numaric.").custom((value) => {
				return new Promise(function(resolve, reject) {
					researchStagesModel.researchStageIdIsExist(value,function(error,data){							
							if (!error) {
								reject(responseCode['PLANT0008'].msg);
							}else{
								resolve(false);
							}
						});
					});
			}),
			body("*.comment").optional().isLength({ min: 1, max:500 }).withMessage("Comment length should be less then 500 characters."),
			body("*.dueDate").isDate().withMessage("Invalid Due Date.").custom((value) => {
				return new Promise(function(resolve, reject) {
					var specific_date = new Date(value);
					var current_date = new Date();
					if(current_date.getTime() > specific_date.getTime()){
						reject("Due Date should grater than current date");
					}else{
						resolve(false);
					}
				});
			}),
			body("*.status").optional().isNumeric().withMessage("Status Should be numaric."),

			// Sanitize fields.
			body("*.additiveId").escape(),
			body("*.assignedTo").escape(),
			body("*.researchStageId").escape(),
			body("*.comment").escape(),
			body("*.dueDate").escape(),
			body("*.status").escape()
		]
	}

	// public getPlantTaskList(){
	// 	return [
	// 		body("plantStatusId").optional().isNumeric().withMessage("Plant Status Id Should be numaric."),
	// 		body("taskStatus").optional().isNumeric().withMessage("Task Status Id Should be numaric."),
	// 		body("lastUpdatedBy").optional().isNumeric().withMessage("User Id Should be numaric."),
	// 		body("assignedFrom").optional().isNumeric().withMessage("User Id Should be numaric."),
	// 		body("assignedTo").optional().isNumeric().withMessage("User Id Should be numaric."),
	// 		body("dueDateFrom").optional().isDate().withMessage("Invalid Date Formate."),
	// 		body("dueDateTo").optional().isDate().withMessage("Invalid Date Formate."),
	// 		body("source").optional().isLength({ min: 1, max:50 }).withMessage("Invalid Source."),
	// 		body("page").optional().isNumeric().withMessage("page Should be numaric."),
	// 		body("limit").optional().isNumeric().withMessage("Limit Should be numaric."),

	// 		body("source").escape(),
	// 		body("page").escape(),
	// 		body("limit").escape(),
	// 		body("dueDateTo").escape(),
	// 		body("dueDateFrom").escape(),
	// 		body("assignedTo").escape(),
	// 		body("assignedFrom").escape(),
	// 		body("lastUpdatedBy").escape(),
	// 		body("status").escape()
	// 	];
	// }

	// public addPlantRegions(){
	// 	return [
	// 		body("plantId").isNumeric().withMessage("Plant Id Should be numaric.").custom((value) => {
	// 			return new Promise(function(resolve, reject) {
	// 				plantsModel.plantIdIsExist(value,function(error,data){							
	// 						if (!error) {
	// 							reject(responseCode['PLANT0007'].msg);
	// 						}else{
	// 							resolve(false);
	// 						}
	// 					});
	// 				});
	// 		}),
	// 		body("regionId").isNumeric().withMessage("Region Id Should be numaric.").custom((value) => {
	// 			return new Promise(function(resolve, reject) {
	// 				regionModel.regionIsExist(value,function(error,data){							
	// 						if (!error) {
	// 							reject(responseCode['REGION0001'].msg);
	// 						}else{
	// 							resolve(false);
	// 						}
	// 					});
	// 				});
	// 		}),
	// 		body("plantId").escape(),
	// 		body("regionId").escape(),

	// 	]
	// }

	// public addFunctionalities(){
	// 	return[
	// 		body("plantId").isNumeric().withMessage("Plant Id Should be numaric.").custom((value) => {
	// 			return new Promise(function(resolve, reject) {
	// 				plantsModel.plantIdIsExist(value,function(error,data){							
	// 						if (!error) {
	// 							reject(responseCode['PLANT0007'].msg);
	// 						}else{
	// 							resolve(false);
	// 						}
	// 					});
	// 				});
	// 		}),
	// 		body("functionalityId").isNumeric().withMessage("Functionality Id Should be numaric.").custom((value) => {
	// 			return new Promise(function(resolve, reject) {
	// 				functionalityModel.functionalityIsExist(value,function(error,data){							
	// 						if (!error) {
	// 							reject(responseCode['PLANT0011'].msg);
	// 						}else{
	// 							resolve(false);
	// 						}
	// 					});
	// 				});
	// 		}),
	// 		body("explanation").optional().isLength({ min: 1, max:500 }).withMessage("Invalid explanation."),
	// 		body("bioActiveCompounds").optional().isLength({ min: 1, max:500 }).withMessage("Invalid Bio Active Compounds."),
	// 		body("comment").optional().isLength({ min: 1, max:500 }).withMessage("Invalid comment."),
	// 		body("sourceLink").optional().isLength({ min: 1, max:500 }).withMessage("Invalid Source Link."),
	// 		body("source").optional().isLength({ min: 1, max:250 }).withMessage("Invalid Source."),
	// 		body("editableParts").optional().isLength({ min: 1, max:250 }).withMessage("Invalid editable Parts."),
	// 		body("sourceId").optional().isNumeric().withMessage("Source Id Should be numaric."),
	// 		body("plantIdfunctionalityId").escape(),
	// 		body("functionalityId").escape(),
	// 		body("bioActiveCompounds").escape(),
	// 		body("comment").escape(),
	// 		body("source").escape(),
	// 		body("editableParts").escape(),

	// 	]
	// }

	// public updatePlantFunctionalities(){
	// 	return[
	// 		body("plantId").optional().isNumeric().withMessage("Plant Id Should be numaric.").custom((value) => {
	// 			return new Promise(function(resolve, reject) {
	// 				plantsModel.plantIdIsExist(value,function(error,data){							
	// 						if (!error) {
	// 							reject(responseCode['PLANT0007'].msg);
	// 						}else{
	// 							resolve(false);
	// 						}
	// 					});
	// 				});
	// 		}),
	// 		body("functionalityId").optional().isNumeric().withMessage("Functionality Id Should be numaric.").custom((value) => {
	// 			return new Promise(function(resolve, reject) {
	// 				functionalityModel.functionalityIsExist(value,function(error,data){							
	// 						if (!error) {
	// 							reject(responseCode['PLANT0011'].msg);
	// 						}else{
	// 							resolve(false);
	// 						}
	// 					});
	// 				});
	// 		}),
	// 		body("sourceId").optional().isNumeric().withMessage("Source Id Should be numaric."),
	// 		body("explanation").optional().isLength({ min: 1, max:500 }).withMessage("Invalid explanation."),
	// 		body("bioActiveCompounds").optional().isLength({ min: 1, max:500 }).withMessage("Invalid Bio Active Compounds."),
	// 		body("comment").optional().isLength({ min: 1, max:500 }).withMessage("Invalid comment."),
	// 		body("source").optional().isLength({ min: 1, max:250 }).withMessage("Invalid Source."),
	// 		body("editableParts").optional().isLength({ min: 1, max:250 }).withMessage("Invalid editable Parts."),
	// 		body("sourceLink").optional().isLength({ min: 1, max:500 }).withMessage("Invalid Source Link."),

	// 		body("plantIdfunctionalityId").escape(),
	// 		body("functionalityId").escape(),
	// 		body("bioActiveCompounds").escape(),
	// 		body("comment").escape(),
	// 		body("source").escape(),
	// 		body("editableParts").escape(),

	// 	]
	// }

	// public updatePhysicoChemicalPlant(){
	// 	return[
	// 		body("plantId").isNumeric().withMessage("Plant Id Should be numaric.").custom((value) => {
	// 			return new Promise(function(resolve, reject) {
					
	// 				plantsModel.plantIdIsExist(value,function(error,data){							
	// 						if (!error) {
	// 							reject(responseCode['PLANT0007'].msg);
	// 						}else{
	// 							resolve(false);
	// 						}
	// 					});
	// 				});
	// 		}),
	// 		body("meltingFreezingPoint").optional().isLength({ min: 1, max:250 }).withMessage("meltingFreezingPoint less than 250 char."),
	// 		body("boilingPoint").optional().isLength({ min: 1, max:250 }).withMessage("boilingPoint less than 250 char."),
	// 		body("pka").optional().isLength({ min: 1, max:250 }).withMessage("pka less than 250 char."),
	// 		body("phMaximumConcentration").optional().isLength({ min: 1, max:250 }).withMessage("phMaximumConcentration less than 250 char."),
	// 		body("ec").optional().isLength({ min: 1, max:250 }).withMessage("ec less than 250 char."),
	// 		body("moisture").optional().isLength({ min: 1, max:250 }).withMessage("moisture less than 250 char."),
	// 		body("coefficentOfExpansion").optional().isLength({ min: 1, max:250 }).withMessage("coefficentOfExpansion less than 250 char."),
	// 		body("porosity").optional().isLength({ min: 1, max:250 }).withMessage("porosity less than 250 char."),
	// 		body("density").optional().isLength({ min: 1, max:250 }).withMessage("density less than 250 char."),
	// 		body("flammability").optional().isLength({ min: 1, max:250 }).withMessage("flammability less than 250 char."),
	// 		body("thermalStability").optional().isLength({ min: 1, max:250 }).withMessage("thermalStability less than 250 char."),
	// 		body("viscosity").optional().isLength({ min: 1, max:250 }).withMessage("viscosity less than 250 char."),
	// 		body("gelificationEmulsification").optional().isLength({ min: 1, max:250 }).withMessage("gelificationEmulsification less than 250 char."),
	// 		body("crystallization").optional().isLength({ min: 1, max:250 }).withMessage("crystallization less than 250 char."),
	// 		body("adhesiveStrength").optional().isLength({ min: 1, max:250 }).withMessage("adhesiveStrength less than 250 char."),
	// 		body("cohesiveStrength").optional().isLength({ min: 1, max:250 }).withMessage("cohesiveStrength less than 250 char."),

	// 		body("leaveningPower").optional().isLength({ min: 1, max:250 }).withMessage("leaveningPower less than 250 char."),
	// 		body("micMlcMicrobial").optional().isLength({ min: 1, max:250 }).withMessage("micMlcMicrobial less than 250 char."),
	// 		body("oxidation").optional().isLength({ min: 1, max:250 }).withMessage("oxidation less than 250 char."),
	// 		body("compressiveStrength").optional().isLength({ min: 1, max:250 }).withMessage("compressiveStrength less than 250 char."),
	// 		body("tensileStrength").optional().isLength({ min: 1, max:250 }).withMessage("tensileStrength less than 250 char."),
	// 		body("shearResistance").optional().isLength({ min: 1, max:250 }).withMessage("shearResistance less than 250 char."),
	// 		body("impact").optional().isLength({ min: 1, max:250 }).withMessage("impact less than 250 char."),
	// 		body("others").optional().isLength({ min: 1, max:250 }).withMessage("others less than 250 char."),

	// 	]
	// }

	// public updateNutrionalInformationPlant(){
	// 	return[
	// 		body("plantId").isNumeric().withMessage("Plant Id Should be numaric.").custom((value) => {
	// 			return new Promise(function(resolve, reject) {
					
	// 				plantsModel.plantIdIsExist(value,function(error,data){							
	// 						if (!error) {
	// 							reject(responseCode['PLANT0007'].msg);
	// 						}else{
	// 							resolve(false);
	// 						}
	// 					});
	// 				});
	// 		}),
	// 		body("calories").optional().isLength({ min: 1, max:250 }).withMessage("calories less than 250 char."),
	// 		body("proteins").optional().isLength({ min: 1, max:250 }).withMessage("proteins less than 250 char."),
	// 		body("netCarbohydrates").optional().isLength({ min: 1, max:250 }).withMessage("netCarbohydrates less than 250 char."),
	// 		body("freeSugars").optional().isLength({ min: 1, max:250 }).withMessage("freeSugars less than 250 char."),
	// 		body("sodium").optional().isLength({ min: 1, max:250 }).withMessage("sodium less than 250 char."),
	// 		body("totalFats").optional().isLength({ min: 1, max:250 }).withMessage("totalFats less than 250 char."),
	// 		body("saturatedFats").optional().isLength({ min: 1, max:250 }).withMessage("saturatedFats less than 250 char."),
	// 		body("monoInsaturatedFats").optional().isLength({ min: 1, max:250 }).withMessage("monoInsaturatedFats less than 250 char."),
	// 		body("polyInsaturatedFats").optional().isLength({ min: 1, max:250 }).withMessage("polyInsaturatedFats less than 250 char."),
	// 		body("transFats").optional().isLength({ min: 1, max:250 }).withMessage("transFats less than 250 char."),
	// 		body("cholesterol").optional().isLength({ min: 1, max:250 }).withMessage("cholesterol less than 250 char."),
	// 		body("totalFiber").optional().isLength({ min: 1, max:250 }).withMessage("totalFiber less than 250 char."),
	// 		body("solubleFiber").optional().isLength({ min: 1, max:250 }).withMessage("solubleFiber less than 250 char."),
	// 		body("insolubleFiber").optional().isLength({ min: 1, max:250 }).withMessage("insolubleFiber less than 250 char."),
	// 		body("vitamins").optional().isLength({ min: 1, max:250 }).withMessage("vitamins less than 250 char."),
	// 		body("minerals").optional().isLength({ min: 1, max:250 }).withMessage("minerals less than 250 char.")
	// 	]
	// }

	// public updateOrganolepticPlant(){
	// 	return[
	// 		body("plantId").isNumeric().withMessage("Plant Id Should be numaric.").custom((value) => {
	// 			return new Promise(function(resolve, reject) {
					
	// 				plantsModel.plantIdIsExist(value,function(error,data){							
	// 						if (!error) {
	// 							reject(responseCode['PLANT0007'].msg);
	// 						}else{
	// 							resolve(false);
	// 						}
	// 					});
	// 				});
	// 		}),
	// 		body("formShapeSize").optional().isLength({ min: 1, max:250 }).withMessage("formShapeSize less than 250 char."),
	// 		body("tastePurgeTrap").optional().isLength({ min: 1, max:250 }).withMessage("tastePurgeTrap less than 250 char."),
	// 		body("juiciness").optional().isLength({ min: 1, max:250 }).withMessage("juiciness less than 250 char."),
	// 		body("greasiness").optional().isLength({ min: 1, max:250 }).withMessage("greasiness less than 250 char."),
	// 		body("texture").optional().isLength({ min: 1, max:250 }).withMessage("texture less than 250 char."),
	// 		body("hardness").optional().isLength({ min: 1, max:250 }).withMessage("hardness less than 250 char."),
	// 		body("plasticity").optional().isLength({ min: 1, max:250 }).withMessage("plasticity less than 250 char."),
	// 		body("elasticity").optional().isLength({ min: 1, max:250 }).withMessage("elasticity less than 250 char."),
	// 		body("smell").optional().isLength({ min: 1, max:250 }).withMessage("smell less than 250 char."),
	// 		body("sound").optional().isLength({ min: 1, max:250 }).withMessage("sound less than 250 char."),
	// 		body("colorAppearance").optional().isLength({ min: 1, max:250 }).withMessage("colorAppearance less than 250 char.")
	// 	]
	// }

	// public addPlantProductCat(){
	// 	return[
	// 		body("plantId").isNumeric().withMessage("Plant Id Should be numaric.").custom((value) => {
	// 			return new Promise(function(resolve, reject) {
					
	// 				plantsModel.plantIdIsExist(value,function(error,data){							
	// 						if (!error) {
	// 							reject(responseCode['PLANT0007'].msg);
	// 						}else{
	// 							resolve(false);
	// 						}
	// 					});
	// 				});
	// 		}),
	// 		body("productCategoryId").isNumeric().withMessage("product Category Id Should be numaric.").custom((value) => {
	// 			return new Promise(function(resolve, reject) {
					
	// 				productCategoryModel.productCategoryIdIsExist(value,function(error,data){							
	// 						if (!error) {
	// 							reject(responseCode['PLANT0026'].msg);
	// 						}else{
	// 							resolve(false);
	// 						}
	// 					});
	// 				});
	// 		}),
	// 	]
	// }

	// public addPlantFoodCat(){
	// 	return[
	// 		body("plantId").isNumeric().withMessage("Plant Id Should be numaric.").custom((value) => {
	// 			return new Promise(function(resolve, reject) {
					
	// 				plantsModel.plantIdIsExist(value,function(error,data){							
	// 						if (!error) {
	// 							reject(responseCode['PLANT0007'].msg);
	// 						}else{
	// 							resolve(false);
	// 						}
	// 					});
	// 				});
	// 		}),
	// 		body("foodCategoryId").isNumeric().withMessage("Invalid Food Category.").custom((value) => {
	// 			return new Promise(function(resolve, reject) {
	// 				foodCategoryModel.foodCategoryIsExist(value,function(error,data){							
	// 						if (!error) {
	// 							reject(responseCode['VAL0007'].msg);
	// 						}else{
	// 							resolve(false);
	// 						}
	// 					});
	// 				});
	// 		}),
	// 	]
	// }
}

export default AdditivesPlants;