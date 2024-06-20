import { DataTypes, Op } from "sequelize";
import db from "../helpers/databaseConfig";
import { createLog } from "./loggerModel";
import moment = require("moment");

class NotificationsModel {
  private notifications;

  constructor() {
    this.notifications = db.define(
      "user_notification",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        user_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        notification_text: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        comment: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        status: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
        updated_by: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
        freezeTableName: true
      }
    );
  }

  public async getNotificationsByUserId(user_id: number, callback: Function): Promise<any> {
    try {
      if (user_id) {
        const notificationsList = await this.notifications.findAll({
          where: {
              user_id,
          },
          order: [["created_at", "DESC"]],
        });
        return callback(false, notificationsList, "NOTIFICATION0001");
      }
      return callback(true, null, "GEN0004");
    } catch (error) {
      createLog(error, 'getNotificationsByUserId', { "user_id": user_id }, "NotificationsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async addNotificationByUserId(user_ids: number[], notification_text: string, notificationComment: string, callback: Function): Promise<any> {
    try {
      const notificationObjects = [];
      let notificationCreated =[];
      for (const user_id of user_ids) {
        const notificationObj = {
          user_id,
          notification_text,
          comment:notificationComment,
          status: 1,
          created_by: user_id,
          updated_by: user_id,
          updated_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
        };
        notificationObjects.push(notificationObj);
      }
      
         if(notificationObjects.length)
         {
          notificationCreated = await this.notifications.bulkCreate(notificationObjects)

         }
      if (notificationCreated) {
        return callback(false, notificationCreated, "NOTIFICATION0004");
      }
    } catch (error) {
      createLog(error, 'addNotificationByUserId', { "user_id": user_ids, "notification_text": notification_text }, "NotificationsModel");
      return callback(true, null, "GEN0004");
    }
  }

  public async updateNotificationById(user_id: number, notificationIds: number[], status: number, callback: Function): Promise<any> {
    try {
      let error = false;
      const findNotification = await this.notifications.findOne({
        where: {
          [Op.and]: [{
            id: { [Op.in]: notificationIds },
            user_id
          }]
        }
      });
      if (!findNotification) {
        error = !findNotification;
        return callback(error, null, "NOTIFICATION0002");
      }
      if (user_id && findNotification) {
        const updateNotification = await this.notifications.update({
          status,
          updated_at: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
        }, {
          where: {
            [Op.and]: [{
              id: { [Op.in]: notificationIds },
              user_id
            }]
          }
        });
        return callback(error, updateNotification, "NOTIFICATION0003");
      }
      return callback(true, null, "GEN0004");
    } catch (error) {
      createLog(error, 'updateNotificationById', { "user_id": user_id, "notificationIds": notificationIds, "status": status }, "NotificationsModel");
      return callback(true, null, "GEN0004");
    }
  }
}


export default new NotificationsModel();