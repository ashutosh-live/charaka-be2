import { authenticateJWT } from "../middlewares/jwt";
import { validationResult } from "express-validator";
import apiResponse from '../helpers/apiResponse';
import productCategoryModel from '../models/productCategoryModel';

class ProductsController {
    constructor() { }

    /**
     * @swagger
     * /products/categories/list:
     *   get:
     *     tags:
     *       - ProductsController
     *     summary: Get a Products Categories list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get a products categories list
     *     responses:
     *       200:
     *         description: Get products categories list Successfully.
     * 
     */

    public productsCategoriesList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        productCategoryModel.getProductCategoriesList(function (error, data, code) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }

                } catch (err) {
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }
}

export default ProductsController;