import { body,check ,param}  from  "express-validator";
import foodCategoryModel from  "../../models/foodCategoryModel";
import additivesModel from  "../../models/additivesModel";
import plantsModel from  "../../models/plantsModel";
import responseCode from '../../helpers/response';
import userModel from  "../../models/userModel";
import researchStagesModel from  "../../models/researchStagesModel";
import regionModel from '../../models/regionModel';
import functionalityModel from '../../models/functionalityModel';
import productCategoryModel from '../../models/productCategoryModel';
import plantPartsModel from '../../models/plantPartsModel';

// valication for registation request

class AdditivesPlants {

	public updateAdditiveProperties() {
		return [
			body("additiveId").isNumeric().withMessage("Additive Id Should be numeric.").custom((value) => {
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
			body("propertyType").custom((value) => {
				let tables = ["physicoChemical", "organoleptic", "additiveDetail", "animalIngredient", "ultraIngredient", "sustainability", "animalUseHealth", "ultraProcessedHealth"];				
				if (tables.indexOf(value) === -1) {
					return Promise.reject("Invalid property Type");
				}
				return Promise.resolve(false);


			})
		]
	}

	public addAdditivesynonyms(){
		return [
			body("synonyms").isLength({ min: 1, max:250 }).withMessage("synonyms should be string and less than 250 char."),
			// body("languageId").isNumeric().withMessage("Language Id Should be numeric.").custom((value) => {
			// 	return new Promise(function(resolve, reject) {
			// 		additivesModel.languageIdIsExist(value,function(error,data){							
			// 				if (!error) {
			// 					reject(responseCode['ADTIVE0036'].msg);
			// 				}else{
			// 					resolve(false);
			// 				}
			// 			});
			// 		});
			// }),
		]
	}

	public updateAdditivesynonyms(){
		return [
			body("synonyms").optional().isLength({ min: 1, max:250 }).withMessage("synonyms should be string and less than 250 char."),
			// body("languageId").optional().isNumeric().withMessage("Language Id Should be numeric.").custom((value) => {
			// 	return new Promise(function(resolve, reject) {
			// 		additivesModel.languageIdIsExist(value,function(error,data){							
			// 				if (!error) {
			// 					reject(responseCode['ADTIVE0036'].msg);
			// 				}else{
			// 					resolve(false);
			// 				}
			// 			});
			// 		});
			// }),
		]
	}

	public updateAdditiveTask(){
		return [
			body("*.additiveId").isNumeric().withMessage("Additive Id Should be numeric.").custom((value) => {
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

	// public getPlantTaskList(){
	// 	return [
	// 		body("plantStatusId").optional().isNumeric().withMessage("Plant Status Id Should be numeric."),
	// 		body("taskStatus").optional().isNumeric().withMessage("Task Status Id Should be numeric."),
	// 		body("lastUpdatedBy").optional().isNumeric().withMessage("User Id Should be numeric."),
	// 		body("assignedFrom").optional().isNumeric().withMessage("User Id Should be numeric."),
	// 		body("assignedTo").optional().isNumeric().withMessage("User Id Should be numeric."),
	// 		body("dueDateFrom").optional().isDate().withMessage("Invalid Date Formate."),
	// 		body("dueDateTo").optional().isDate().withMessage("Invalid Date Formate."),
	// 		body("source").optional().isLength({ min: 1, max:50 }).withMessage("Invalid Source."),
	// 		body("page").optional().isNumeric().withMessage("page Should be numeric."),
	// 		body("limit").optional().isNumeric().withMessage("Limit Should be numeric."),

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

	public addAdditivesRegions(){
		return [
			body("additiveId").isNumeric().withMessage("Additive Id Should be numeric.").custom((value) => {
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
			body("regionId").isNumeric().withMessage("Region Id Should be numeric.").custom((value) => {
				return new Promise(function(resolve, reject) {
					regionModel.regionIsExist(value,function(error,data){							
							if (!error) {
								reject(responseCode['REGION0001'].msg);
							}else{
								resolve(false);
							}
						});
					});
			}),
			body("additiveId").escape(),
			body("regionId").escape(),

		]
	}

	public addFunctionalities(){
		return[
			body("additiveId").isNumeric().withMessage("Additive Id Should be numeric.").custom((value) => {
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
			body("functionalityId").isNumeric().withMessage("Functionality Id Should be numeric.").custom((value) => {
				return new Promise(function(resolve, reject) {
					functionalityModel.functionalityIsExist(value,function(error,data){							
							if (!error) {
								reject(responseCode['PLANT0011'].msg);
							}else{
								resolve(false);
							}
						});
					});
			})

		]
	}

	public updateAdditiveFunctionalities(){
		return[
			body("additiveId").isNumeric().withMessage("Additive Id Should be numeric.").custom((value) => {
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
			body("functionalityId").optional().isNumeric().withMessage("Functionality Id Should be numeric.").custom((value) => {
				return new Promise(function(resolve, reject) {
					functionalityModel.functionalityIsExist(value,function(error,data){							
							if (!error) {
								reject(responseCode['PLANT0011'].msg);
							}else{
								resolve(false);
							}
						});
					});
			}),

		]
	}

	public updatePhysicoChemicalAdditives(){
		return[
			body("additiveId").isNumeric().withMessage("Additive Id Should be numeric.").custom((value) => {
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
			body("meltingFreezingPoint").optional().isLength({ min: 1, max:250 }).withMessage("meltingFreezingPoint less than 250 char."),
			body("boilingPoint").optional().isLength({ min: 1, max:250 }).withMessage("boilingPoint less than 250 char."),
			body("pka").optional().isLength({ min: 1, max:250 }).withMessage("pka less than 250 char."),
			body("phMaximumConcentration").optional().isLength({ min: 1, max:250 }).withMessage("phMaximumConcentration less than 250 char."),
			body("moisture").optional().isLength({ min: 1, max:250 }).withMessage("moisture less than 250 char."),
			body("coefficentOfExpansion").optional().isLength({ min: 1, max:250 }).withMessage("coefficentOfExpansion less than 250 char."),
			body("porosity").optional().isLength({ min: 1, max:250 }).withMessage("porosity less than 250 char."),
			body("density").optional().isLength({ min: 1, max:250 }).withMessage("density less than 250 char."),
			body("flammability").optional().isLength({ min: 1, max:250 }).withMessage("flammability less than 250 char."),
			body("thermalStability").optional().isLength({ min: 1, max:250 }).withMessage("thermalStability less than 250 char."),
			body("viscosity").optional().isLength({ min: 1, max:250 }).withMessage("viscosity less than 250 char."),
			body("gelificationEmulsification").optional().isLength({ min: 1, max:250 }).withMessage("gelificationEmulsification less than 250 char."),
			body("crystallization").optional().isLength({ min: 1, max:250 }).withMessage("crystallization less than 250 char."),
			body("adhesiveStrength").optional().isLength({ min: 1, max:250 }).withMessage("adhesiveStrength less than 250 char."),
			body("cohesiveStrength").optional().isLength({ min: 1, max:250 }).withMessage("cohesiveStrength less than 250 char."),

			body("leaveningPower").optional().isLength({ min: 1, max:250 }).withMessage("leaveningPower less than 250 char."),
			body("micMlcMicrobial").optional().isLength({ min: 1, max:250 }).withMessage("micMlcMicrobial less than 250 char."),
			body("oxidation").optional().isLength({ min: 1, max:250 }).withMessage("oxidation less than 250 char."),
			body("compressiveStrength").optional().isLength({ min: 1, max:250 }).withMessage("compressiveStrength less than 250 char."),
			body("tensileStrength").optional().isLength({ min: 1, max:250 }).withMessage("tensileStrength less than 250 char."),
			body("shearResistance").optional().isLength({ min: 1, max:250 }).withMessage("shearResistance less than 250 char."),
			body("others").optional().isLength({ min: 1, max:250 }).withMessage("others less than 250 char."),
		]
	}

	public updateOrganolepticAdditives(){
		return[
			body("additiveId").isNumeric().withMessage("Additive Id Should be numeric.").custom((value) => {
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
			body("formShapeSize").optional().isLength({ min: 1, max:250 }).withMessage("formShapeSize less than 250 char."),
			body("tastePurgeTrap").optional().isLength({ min: 1, max:250 }).withMessage("tastePurgeTrap less than 250 char."),
			body("juiciness").optional().isLength({ min: 1, max:250 }).withMessage("juiciness less than 250 char."),
			body("greasiness").optional().isLength({ min: 1, max:250 }).withMessage("greasiness less than 250 char."),
			body("texture").optional().isLength({ min: 1, max:250 }).withMessage("texture less than 250 char."),
			body("hardness").optional().isLength({ min: 1, max:250 }).withMessage("hardness less than 250 char."),
			body("plasticity").optional().isLength({ min: 1, max:250 }).withMessage("plasticity less than 250 char."),
			body("elasticity").optional().isLength({ min: 1, max:250 }).withMessage("elasticity less than 250 char."),
			body("smell").optional().isLength({ min: 1, max:250 }).withMessage("smell less than 250 char."),
			body("colorAppearance").optional().isLength({ min: 1, max:250 }).withMessage("colorAppearance less than 250 char.")
		]
	}

	public addAdditiveProductCat(){
		return[
			body("additiveId").isNumeric().withMessage("Additive Id Should be numeric.").custom((value) => {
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
			body("productCategoryId").isNumeric().withMessage("product Category Id Should be numeric.").custom((value) => {
				return new Promise(function(resolve, reject) {
					
					productCategoryModel.productCategoryIdIsExist(value,function(error,data){							
							if (!error) {
								reject(responseCode['PLANT0026'].msg);
							}else{
								resolve(false);
							}
						});
					});
			}),
		]
	}

	public addAdditiveFoodCat(){
		return[
			body("additiveId").isNumeric().withMessage("Additive Id Should be numeric.").custom((value) => {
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
			body("foodCategoryId").isNumeric().withMessage("Invalid Food Category.").custom((value) => {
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
		]
	}

	public addReplacement(){
		return[
			body("additiveId").isNumeric().withMessage("Additive Id Should be numeric.").custom((value) => {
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
			body("plantFunctionalityId").optional().isNumeric().withMessage("Plant Functionality Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					
					plantsModel.plantFunctionalityIdIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0055'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("plantExtractionId").isNumeric().withMessage("Plant Extraction Id Should be numeric.").custom((value,{req}) => {
				return new Promise(function (resolve, reject) {
					plantsModel.plantExtractionIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0051'].msg);
						} else {
							additivesModel.uniqueReplacementIsExist(req.body.additiveId,req.body.plantFunctionalityId,value, function (error, data) {
								if(!error){
									reject(responseCode['ADTIVE0046'].msg);
								}else{
									resolve(false);
								}
							});
						}
					});
				});
			}),
			// body("productCategory").isArray().notEmpty().withMessage("Product category is required"),
			// body("foodCategory").isArray().notEmpty().withMessage("Food category is required")
		]
	}

	public updateReplacement(){
		return[
			body("plantFunctionalityId").optional().isNumeric().withMessage("Plant Functionality Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					
					plantsModel.plantFunctionalityIdIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0055'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
			body("plantExtractionId").optional().isNumeric().withMessage("Plant Extraction Id Should be numeric.").custom((value) => {
				return new Promise(function (resolve, reject) {
					plantsModel.plantExtractionIsExist(value, function (error, data) {
						if (!error) {
							reject(responseCode['PLANT0051'].msg);
						} else {
							resolve(false);
						}
					});
				});
			}),
		]
	}

	public addReplacementRegions(){
		return[
			body("combinationId").isNumeric().withMessage("combination Id Should be numeric.").custom((value) => {
				return new Promise(function(resolve, reject) {
					additivesModel.combinationIdIsExist(value,function(error,data){							
							if (!error) {
								reject(responseCode['ADTIVE0031'].msg);
							}else{
								resolve(false);
							}
						});
					});
			}),
			body("regionId").isNumeric().withMessage("Region Id Should be numeric.").custom((value) => {
				return new Promise(function(resolve, reject) {
					regionModel.regionIsExist(value,function(error,data){							
							if (!error) {
								reject(responseCode['REGION0001'].msg);
							}else{
								resolve(false);
							}
						});
					});
			}),
		]
	}


	public additiveTaskWithCategory() {
		return [
			body("*.additiveId").isNumeric().withMessage("Additive Id Should be numeric.").custom((value) => {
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
			body("*.comment").optional().isLength({ min: 1, max: 500 }).withMessage("Comment length should be less then 500 characters."),
		]
	}


	public additiveTaskWithCategoryList() {
		return [
			param("*.additiveId").isNumeric().withMessage("Additive Id Should be numeric.").custom((value) => {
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

		]
	};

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

			// body("plantExtractionId").optional().isNumeric().withMessage("Extraction Id Should be numeric.").custom((value) => {
			// 	return new Promise(function (resolve, reject) {
			// 		plantsModel.plantExtractionIsExist(value, function (error, data) {
			// 			if (!error) {
			// 				reject(responseCode['PLANT0051'].msg);
			// 			} else {
			// 				resolve(false);
			// 			}
			// 		});
			// 	});
			// }),
		]
	}

}

export default AdditivesPlants;