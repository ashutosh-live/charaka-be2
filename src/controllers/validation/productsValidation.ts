import { body,check }  from  "express-validator";
import foodCategoryModel from  "../../models/foodCategoryModel";
import plantsModel from  "../../models/plantsModel";
import responseCode from '../../helpers/response';
import userModel from  "../../models/userModel";
import researchStagesModel from  "../../models/researchStagesModel";
import regionModel from '../../models/regionModel';
import functionalityModel from '../../models/functionalityModel';
import productCategoryModel from '../../models/productCategoryModel';

class AddUserProduct {
    public addUserProduct(){
        return [
            body("product_name").isLength({ min: 1, max:50 }).trim().withMessage("Product name cannot be empty."),
            body("product_category_id").isNumeric().withMessage("Invalid product Category.").custom((value) => {
                    return new Promise(function(resolve, reject) {
                        productCategoryModel.productCategoryIdIsExist(value,function(error,data){							
                                if (!error) {
                                    reject(responseCode['PRODUCT0026'].msg);
                                }else{
                                    resolve(false);
                                }
                            });
                        });
                }),
            body("product_description").isLength({ min: 1, max:5000 }).trim().withMessage("Product description cannot be empty."),
            
    
            // Sanitize fields.
            body("product_name").escape(),
            body("product_category_id").escape(),
            body("product_description").escape(),
        ]
    }
}

export default AddUserProduct;