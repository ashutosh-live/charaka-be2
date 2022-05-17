import moment = require("moment");
import { DataTypes, Op, Sequelize } from "sequelize";
import db from "../helpers/databaseConfig";
class OtpModel {
  private otps;

  constructor() {
    this.otps = db.define(
      "reset_password_request",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        otp: DataTypes.STRING,
        expiration_time: DataTypes.DATE,
		user_id: {
			type: DataTypes.INTEGER,
			allowNull: false,
		},
      },
      {
        timestamps: false,
      }
    );
    this.otps.sync();
  }

  public async getOTPByUserId(user_id: number, callback: Function){
      this.otps.findOne({
        where: {
          user_id:user_id,
          // expiration_time: {
          //   [Op.lte] : Sequelize.literal("NOW()")
          // }
        }
      }).then(function(otpObj,x){
        console.log({otpObj,x});
        callback( null, otpObj);
      }).catch(function(error){
        callback(error, null)
      });
  }
  
  public async insertNewOtp(user_id: number, otp: string, expiration_minutes): Promise<any>{
    await this.otps.destroy({
      where: {
        user_id: user_id
      } 
    });
    await this.otps.create({
      user_id: user_id,
      otp: otp,
      expiration_time: Sequelize.literal(`NOW() + INTERVAL ${expiration_minutes} MINUTE`)
    });
  }

  public async deleteOtp(user_id: number): Promise<any>{
    await this.otps.destroy({
      where: {
        user_id: user_id
      } 
    });
  }
}

export default new OtpModel();
