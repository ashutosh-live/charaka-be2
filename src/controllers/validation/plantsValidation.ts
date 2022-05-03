import { body,check }  from  "express-validator";
import foodCategoryModel from  "../../models/foodCategoryModel";
import responseCode from '../../helpers/response';

// valication for registation request

class AddPlants {


	public addPlants(){
		return [
			body("commonName").matches(/^[a-zA-Z]{1,50}$/).trim().withMessage("Common name has not empty and non-alphanumeric characters."),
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
			body("family").matches(/^[a-zA-Z]{1,50}$/).trim().withMessage("Family has not empty."),
			body("foodGroup").matches(/^[a-zA-Z]{1,50}$/).trim().withMessage("Food Group has not empty."),
			body("foodSubGroup").isLength({ min: 5, max:250 }).withMessage("Food Sub Group has not empty."),
			body("enableRating").isLength({ min: 5, max:250 }).withMessage("Enable Rating has not empty."),
			body("use").isLength({ min: 5, max:250 }).withMessage("Use has not empty."),
			body("sourceDatabase").isLength({ min: 5, max:250 }).withMessage("Source Database has not empty."),
			body("description").isLength({ min: 5, max:250 }).withMessage("Description has not empty."),


			// Sanitize fields.
			body("commonName").escape(),
			body("foodCategoryId").escape(),
			body("family").escape(),
			body("foodGroup").escape(),
			body("foodSubGroup").escape(),
			body("enableRating").escape(),
			body("use").escape(),
			body("sourceDatabase").escape(),
			body("description").escape(),

		]
	}
}

export default AddPlants;