import { body,check }  from  "express-validator";
import foodCategoryModel from  "../../models/foodCategoryModel";
import responseCode from '../../helpers/response';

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
}

export default AddPlants;