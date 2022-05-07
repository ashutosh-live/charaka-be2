import { body,check }  from  "express-validator";
import foodCategoryModel from  "../../models/foodCategoryModel";
import plantsModel from  "../../models/plantsModel";
import responseCode from '../../helpers/response';
import userModel from  "../../models/userModel";
import researchStagesModel from  "../../models/researchStagesModel";
import regionModel from '../../models/regionModel';
import functionalityModel from '../../models/functionalityModel';

// valication for registation request

class AddPlants {


	public addPlants(){
		return [
			body("commonName").isLength({ min: 1, max:50 }).trim().withMessage("Common name has not empty and non-alphanumeric characters."),
			body("scientificName").isLength({ min: 1, max:100 }).trim().withMessage("Scientific name has not empty and non-alphanumeric characters."),
			body("partOfThePlant").isLength({ min: 1, max:20 }).trim().withMessage("Scientific name has not empty and non-alphanumeric characters."),
			body("species").isLength({ min: 1, max:50 }).trim().withMessage("Species has not empty and non-alphanumeric characters."),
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
			body("genus").isLength({ min: 1, max:50 }).trim().withMessage("Genus has not empty."),
			body("family").isLength({ min: 1, max:50 }).trim().withMessage("Family has not empty."),
			body("edibleRating").isLength({ min: 1, max:100 }).withMessage("Edible Rating has not empty."),
			body("description").isLength({ min: 1, max:500 }).withMessage("Description has not empty."),
			body("edibleParts").isLength({ min: 1, max:250 }).withMessage("Edible parts has not empty."),
			body("sourceDatabase").isLength({ min: 1, max:250 }).withMessage("Source Database has not empty."),


			// Sanitize fields.
			body("commonName").escape(),
			body("foodCategoryId").escape(),
			body("scientificName").escape(),
			body("partOfThePlant").escape(),
			body("species").escape(),
			body("genus").escape(),
			body("family").escape(),
			body("edibleRating").escape(),
			body("edibleParts").escape(),
			body("sourceDatabase").escape(),
			body("description").escape(),

		]
	}

	public updatePlants(){
		return [
			body("commonName").optional().isLength({ min: 1, max:50 }).trim().withMessage("Common name has not empty and non-alphanumeric characters."),
			body("scientificName").optional().isLength({ min: 1, max:100 }).trim().withMessage("Scientific name has not empty and non-alphanumeric characters."),
			body("partOfThePlant").optional().isLength({ min: 1, max:20 }).trim().withMessage("Scientific name has not empty and non-alphanumeric characters."),
			body("species").optional().isLength({ min: 1, max:50 }).trim().withMessage("Species has not empty and non-alphanumeric characters."),
			body("genus").optional().isLength({ min: 1, max:50 }).trim().withMessage("Genus has not empty."),
			body("family").optional().isLength({ min: 1, max:50 }).trim().withMessage("Family has not empty."),
			body("edibleRating").optional().isLength({ min: 1, max:100 }).withMessage("Edible Rating has not empty."),
			body("description").optional().isLength({ min: 1, max:500 }).withMessage("Description has not empty."),
			body("edibleParts").optional().isLength({ min: 1, max:250 }).withMessage("Edible parts has not empty."),
			body("sourceDatabase").optional().isLength({ min: 1, max:250 }).withMessage("Source Database has not empty."),


			// Sanitize fields.
			body("commonName").escape(),
			body("scientificName").escape(),
			body("partOfThePlant").escape(),
			body("species").escape(),
			body("genus").escape(),
			body("family").escape(),
			body("edibleRating").escape(),
			body("edibleParts").escape(),
			body("sourceDatabase").escape(),
			body("description").escape(),

		]
	}

	public updatePlantTask(){
		return [
			body("*.plantStatusId").isNumeric().withMessage("Plant Status Id Should be numaric.").custom((value) => {
				return new Promise(function(resolve, reject) {
					plantsModel.plantStatusIdIsExist(value,function(error,data){							
							if (!error) {
								reject(responseCode['PLANT0007'].msg);
							}else{
								resolve(false);
							}
						});
					});
			}),
			body("*.plantId").isNumeric().withMessage("Plant Id Should be numaric.").custom((value) => {
				return new Promise(function(resolve, reject) {
					plantsModel.plantIdIsExist(value,function(error,data){							
							if (!error) {
								reject(responseCode['PLANT0007'].msg);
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
			body("*.plantId").escape(),
			body("*.assignedTo").escape(),
			body("*.researchStageId").escape(),
			body("*.comment").escape(),
			body("*.dueDate").escape(),
			body("*.status").escape()
		]
	}

	public getPlantTaskList(){
		return [
			body("plantStatusId").optional().isNumeric().withMessage("Plant Status Id Should be numaric."),
			body("taskStatus").optional().isNumeric().withMessage("Task Status Id Should be numaric."),
			body("lastUpdatedBy").optional().isNumeric().withMessage("User Id Should be numaric."),
			body("assignedFrom").optional().isNumeric().withMessage("User Id Should be numaric."),
			body("assignedTo").optional().isNumeric().withMessage("User Id Should be numaric."),
			body("dueDateFrom").optional().isDate().withMessage("Invalid Date Formate."),
			body("dueDateTo").optional().isDate().withMessage("Invalid Date Formate."),
			body("source").optional().isLength({ min: 1, max:50 }).withMessage("Invalid Source."),
			body("page").optional().isNumeric().withMessage("page Should be numaric."),
			body("limit").optional().isNumeric().withMessage("Limit Should be numaric."),

			body("source").escape(),
			body("page").escape(),
			body("limit").escape(),
			body("dueDateTo").escape(),
			body("dueDateFrom").escape(),
			body("assignedTo").escape(),
			body("assignedFrom").escape(),
			body("lastUpdatedBy").escape(),
			body("status").escape()
		];
	}

	public addPlantRegions(){
		return [
			body("plantId").isNumeric().withMessage("Plant Id Should be numaric.").custom((value) => {
				return new Promise(function(resolve, reject) {
					plantsModel.plantIdIsExist(value,function(error,data){							
							if (!error) {
								reject(responseCode['PLANT0007'].msg);
							}else{
								resolve(false);
							}
						});
					});
			}),
			body("regionId").isNumeric().withMessage("Region Id Should be numaric.").custom((value) => {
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
			body("plantId").escape(),
			body("regionId").escape(),

		]
	}

	public addFunctionalities(){
		return[
			body("plantId").isNumeric().withMessage("Plant Id Should be numaric.").custom((value) => {
				return new Promise(function(resolve, reject) {
					plantsModel.plantIdIsExist(value,function(error,data){							
							if (!error) {
								reject(responseCode['PLANT0007'].msg);
							}else{
								resolve(false);
							}
						});
					});
			}),
			body("functionalityId").isNumeric().withMessage("Functionality Id Should be numaric.").custom((value) => {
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
			body("explanation").optional().isLength({ min: 1, max:500 }).withMessage("Invalid explanation."),
			body("bioActiveCompounds").optional().isLength({ min: 1, max:500 }).withMessage("Invalid Bio Active Compounds."),
			body("comment").optional().isLength({ min: 1, max:500 }).withMessage("Invalid comment."),
			body("sourceLink").optional().isLength({ min: 1, max:500 }).withMessage("Invalid Source Link."),
			body("source").optional().isLength({ min: 1, max:250 }).withMessage("Invalid Source."),
			body("editableParts").optional().isLength({ min: 1, max:250 }).withMessage("Invalid editable Parts."),
			body("sourceId").optional().isNumeric().withMessage("Source Id Should be numaric."),
			body("plantIdfunctionalityId").escape(),
			body("functionalityId").escape(),
			body("bioActiveCompounds").escape(),
			body("comment").escape(),
			body("source").escape(),
			body("editableParts").escape(),

		]
	}

	public updatePlantFunctionalities(){
		return[
			body("plantId").optional().isNumeric().withMessage("Plant Id Should be numaric.").custom((value) => {
				return new Promise(function(resolve, reject) {
					plantsModel.plantIdIsExist(value,function(error,data){							
							if (!error) {
								reject(responseCode['PLANT0007'].msg);
							}else{
								resolve(false);
							}
						});
					});
			}),
			body("functionalityId").optional().isNumeric().withMessage("Functionality Id Should be numaric.").custom((value) => {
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
			body("sourceId").optional().isNumeric().withMessage("Source Id Should be numaric."),
			body("explanation").optional().isLength({ min: 1, max:500 }).withMessage("Invalid explanation."),
			body("bioActiveCompounds").optional().isLength({ min: 1, max:500 }).withMessage("Invalid Bio Active Compounds."),
			body("comment").optional().isLength({ min: 1, max:500 }).withMessage("Invalid comment."),
			body("source").optional().isLength({ min: 1, max:250 }).withMessage("Invalid Source."),
			body("editableParts").optional().isLength({ min: 1, max:250 }).withMessage("Invalid editable Parts."),
			body("sourceLink").optional().isLength({ min: 1, max:500 }).withMessage("Invalid Source Link."),

			body("plantIdfunctionalityId").escape(),
			body("functionalityId").escape(),
			body("bioActiveCompounds").escape(),
			body("comment").escape(),
			body("source").escape(),
			body("editableParts").escape(),

		]
	}
}

export default AddPlants;