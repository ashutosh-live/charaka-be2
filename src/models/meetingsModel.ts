import * as moment from "moment";
import { DataTypes, Op, Sequelize } from "sequelize";
import db from "../helpers/databaseConfig";
import { createLog } from "./loggerModel";
import CronController from "../controllers/cronController";
let cronController = new CronController();
import productFormulationService from "../services/formulationsServices";
import productModel from "../models/productModel";
import plantsModel from "../models/plantsModel";
import additivesModel from "../models/additivesModel";
import meeting from "src/routes/meetings";

class meetingModel {
  private meetings;
  private tasks;

  constructor() {
    this.meetings = db.define(
      "daily_meetings",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          primaryKey: true,
        },
        company_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        date: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        name: {
          type: DataTypes.STRING,
        },
        topic: {
          type: DataTypes.STRING,
        },
        created_at: {
          type: DataTypes.DATE,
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

    this.tasks = db.define(
        "meeting_tasks",
        {
          id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
          },
          meeting_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
          assigned_to: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
          description: {
            type: DataTypes.TEXT,
            allowNull: true,
          },
          estimated_date: {
            type: DataTypes.DATE,
            allowNull: true,
          },
          status: {
            type: DataTypes.String,
            allowNull: true,
          },
          comment: {
            type: DataTypes.STRING,
            allowNull: true
          },
          comment_by: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          created_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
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
        }
      );

      this.meetings.hasMany(this.tasks, {
        foreignKey: "meeting_id",
        as: "meeting_tasks",
      });
      this.tasks.belongsTo(this.meetings, { foreignKey: "id" });
  }

  public async createMeeting(userId: number, data, callback: Function): Promise<any> {
    try {

      let error = true;

      let meetingTasksArray = [];
      

      if (data.meetingData && typeof data.meetingData === "object") {

        let createdMeeting = await this.meetings.create(
          {
            meeting_name: data.meetingName,
            topic: data.topic,
            prepration_steps: data.preparationSteps,
            approved_by_user_id: data.approvedByUserId,
            formulation_result: data.formulationResult,
            created_by: userId,
            updated_by: userId,
            workflow_status: "Draft"
          }
        ).catch(err => console.log(err))

        if (!createdMeeting) return callback(true, "PRODUCT0064", null);
        const tasks = data.tasks.map(val => {
          return {
            task_name: val.name, 
            meeting_id: createdMeeting.id, 
            description : val.description,
            assigned_to : val.assigned_to,
            estimated_date : val.estimated_date,
            status = val.status,
            comment = val.comment,
            comment_by = val.comment_by
            created_by: userId,
            updated_by: userId
          }
        })
        meetingTasksArray = await this.tasks.bulkCreate(tasks).catch(err => console.log(err))

      }
      if (tasks.length > 0)
       return callback(false, "PRODUCT0066", {createdMeeting, tasks});
      return callback(error, "GEN0004", null);

    } catch (error) {
      console.log(error)
      createLog(error, 'createdMeeting', { "data": data }, "meetingsModel");
      return callback(true, "GEN0004", "null");
    }
  }

  public async gettasksForMeeting(meetingId, callback: Function): Promise<any> {
    try {

      let meetingTasksList = await this.tasks.findAll({
        attributes: [
          ["meeting_id", "meetingId"],
          [Sequelize.col("productFormulation.formulation_name"), "formulationName"],
          [Sequelize.col(meeting.company_id"), "companyId"],
          [Sequelize.col("productFormulation.name"), "meetingName"],
          [Sequelize.col("productFormulation.topic"), "meetingTopic"],
          [name, "taskName"],
          [description, "description"],
          [assigned_to, "assignedTo"],
          [estimated_time, "estimatedTime"],
          [status, "status"],
          [comment, "comment"],
          ["cooment_by", "comment_by"],
          [Sequelize.col("task_comment.comment"),
          "comment"],
        ],
        include: [
          {
            model: this.meetings,
            attributes: [],
            as: "meeting",
            required: false,
          },
          {
            model: this.tasks,
            attributes: [],
            as: "tasks",
            required: false,
          },
        ]
      })
    }

    

}

export default new meetingModel();
