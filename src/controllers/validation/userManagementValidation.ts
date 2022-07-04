import { body,check, sanitizeBody }  from  "express-validator";
import userModel from  "../../models/userModel";
import responseCode from '../../helpers/response';

// valication for registation request

class UserManagementValidation {
	public editProfile(){
		return [
			body("firstName").optional().matches(/^[a-zA-Z ]{1,20}$/).trim().withMessage("First name has not empty and non-alphanumeric characters."),
			body("address").optional().isLength({ max: 250 }).trim().withMessage("Address length should be under 250 char."),

		];
	}
}

export default UserManagementValidation;