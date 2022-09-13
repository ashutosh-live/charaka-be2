import { validationResult } from "express-validator";
import apiResponse from "../helpers/apiResponse";
import { authenticateJWT } from "../middlewares/jwt";



class ChatController {

    constructor() {

    }


    public userList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    // Extract the validation errors from a request.
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "GEN0003", errors.array());
                    } else {

                        let plantData = {
                            // commonName: request.body.commonName,
                            // scientificName: request.body.scientificName,
                            // foodCategoryId: request.body.foodCategoryId,
                            // species: request.body.species,
                            // genus: request.body.genus,
                            // family: request.body.family,
                            // edibleRating: request.body.edibleRating,
                            // remarks: request.body.remarks,
                            // edibleParts: request.body.edibleParts,
                            // sourceId: request.body.sourceId,
                            // status: parseInt(process.env.DEFAULT_PLANTS_STATUS_ID),
                            // createdBy: request.headers.userId,
                        };

                        // plantsModel.addPlants(plantData, function (error: boolean, data: any) {
                        //     if (!error) {
                        //         return apiResponse.successResponseWithData(response, "PLANT0001", data);
                        //     }

                        //     return apiResponse.unauthorizedResponse(response, "PLANT0002");
                        // })


                    }
                } catch (error) {
                    //throw error in json response with status 500.
                    return apiResponse.ErrorResponse(response, "GEN0004");
                }
            }
        ]
    }


}

export default ChatController;