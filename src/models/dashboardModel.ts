
import * as _ from "lodash";
import { Request } from "express";
import { DataTypes, Op, Sequelize } from "sequelize";
import db from "../helpers/databaseConfig";
import {createLog} from "./loggerModel";
import * as moment from "moment";

class Dashboard {
  private scrapSnapGene;
  private scrapAtcc;


  constructor() {
    this.scrapSnapGene = db.define(
      "scrap_addgene",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING,
        },
        vendor: {
          type: DataTypes.STRING,
        },
        plasmidType: {
          type: DataTypes.STRING,
        },
        cloningMethod: {
          type: DataTypes.STRING,
        },
        size: {
          type: DataTypes.STRING,
        },
        genBank: {
          type: DataTypes.STRING,
        },
        stable: {
          type: DataTypes.STRING,
        },
        constitutive: {
          type: DataTypes.STRING,
        },
        viral: {
          type: DataTypes.STRING,
          defaultValue: 0,
        },
        url: {
          type: DataTypes.STRING,
          allowNull: true,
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

    this.scrapAtcc = db.define(
      "scrap_atcc",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        title: {
          type: DataTypes.STRING,
        },
        url: {
          type: DataTypes.STRING,
        },
        tissue: {
          type: DataTypes.STRING,
        },
        diseases: {
          type: DataTypes.STRING,
        },
        deposited: {
          type: DataTypes.STRING,
        },
        typeStrain: {
          type: DataTypes.STRING,
        },
        cellType: {
          type: DataTypes.STRING,
        },
        Classification: {
          type: DataTypes.STRING,
        },
        StrainDesignation: {
          type: DataTypes.STRING,
          defaultValue: 0,
        },
        Organism: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        Applications: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        description: {
          type: DataTypes.STRING,
          allowNull: true,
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
  }

  public async getGeneList(
    request: Request,
    callback: Function
  ): Promise<any> {
    try {
      let limit = request.body.limit
        ? request.body.limit
        : parseInt(process.env.DEFAULT_RECORDS_LIMIT);
      let page = request.body.page || 1;
      let offset = 0 + (page - 1) * limit;
      let condition: { [k: string]: any } = {};



      let geneWhereCondition: { [k: string]: any } = {};
      let conditionCheck = false;

      if (request.body.searchColumnList && request.body.searchString) {
        let tempArSet = [];
        request.body.searchColumnList.forEach((columnName) => {

          let tempData: { [k: string]: any } = {};
          if (columnName == "name") {
            tempData.name = {
              [Op.like]: "%" + request.body.searchString + "%",
            };
          }

          if (Object.keys(tempData).length) tempArSet.push(tempData);
        });
        if (tempArSet.length) {
          conditionCheck = true;

          geneWhereCondition = { [Op.or]: tempArSet };
        }
      }

      if (Object.keys(geneWhereCondition).length || conditionCheck) {
        condition.where = geneWhereCondition;
      };

      condition.offset = offset;
      condition.limit = parseInt(limit);

      let geneData = await this.scrapSnapGene.findAll(condition);

      delete condition.attributes;
      delete condition.offset;
      delete condition.limit;
      delete condition.order;

      let geneCount = await this.scrapSnapGene.count(condition);

      geneData = JSON.parse(JSON.stringify(geneData));
      // console.log("plantsData ==>",plantsData);

      let tempData: { [k: string]: any } = {};
      tempData.page = page;
      tempData.totalResultCount = geneCount;
      tempData.rowList = [];
      let userIds: number[] = [];

      geneData.forEach((dataSet) => {
        let data: { [k: string]: any } = {};

        data.name = {label: dataSet.name};
        data.vendor = {label: dataSet.vendor};
        data.plasmidType = {label: dataSet.plasmidType};
        data.cloningMethod = {label: dataSet.cloningMethod};
        data.size = {label: dataSet.size?dataSet.size.toString():""};
        data.genBank = {label: dataSet.genBank};
        data.stable = {label: dataSet.stable};
        data.constitutive = {label: dataSet.constitutive};
        data.viral = {label: dataSet.viral};
        data.url = {label: dataSet.url};

        tempData.rowList.push({
          id: dataSet.plantId,
          data: data,
        });
      });

      return callback(false, tempData);
    } catch (error) {
      console.log(error);
      createLog(error, "getGeneList", request.body, "dashboardModel");
      return callback(true, error);
    }
  }

  public async getAtccList(
    request: Request,
    callback: Function
  ): Promise<any> {
    try {
      let limit = request.body.limit
        ? request.body.limit
        : parseInt(process.env.DEFAULT_RECORDS_LIMIT);
      let page = request.body.page || 1;
      let offset = 0 + (page - 1) * limit;
      let condition: { [k: string]: any } = {};


      let whereCondition: { [k: string]: any } = {};
      let conditionCheck = false;

      if (request.body.searchColumnList && request.body.searchString) {
        let tempArSet = [];
        request.body.searchColumnList.forEach((columnName) => {

          let tempData: { [k: string]: any } = {};
          if (columnName == "title") {
            tempData.title = {
              [Op.like]: "%" + request.body.searchString + "%",
            };
          }

          if (Object.keys(tempData).length) tempArSet.push(tempData);
        });
        if (tempArSet.length) {
          conditionCheck = true;

          whereCondition = { [Op.or]: tempArSet };
        }
      }

      if (Object.keys(whereCondition).length || conditionCheck) {
        condition.where = whereCondition;
      };

      condition.offset = offset;
      condition.limit = parseInt(limit);

      let geneData = await this.scrapAtcc.findAll(condition);

      delete condition.attributes;
      delete condition.offset;
      delete condition.limit;
      delete condition.order;

      let geneCount = await this.scrapAtcc.count(condition);

      geneData = JSON.parse(JSON.stringify(geneData));
      // console.log("plantsData ==>",plantsData);

      let tempData: { [k: string]: any } = {};
      tempData.page = page;
      tempData.totalResultCount = geneCount;
      tempData.rowList = [];
      let userIds: number[] = [];

      geneData.forEach((dataSet) => {
        let data: { [k: string]: any } = {};

        data.title = {label: dataSet.title};
        data.url = {label: dataSet.url};
        data.tissue = {label: dataSet.tissue};
        data.diseases = {label: dataSet.diseases};
        data.deposited = {label: dataSet.deposited};
        data.typeStrain = {label: dataSet.typeStrain};
        data.cellType = {label: dataSet.cellType};
        data.Classification = {label: dataSet.Classification};
        data.StrainDesignation = {label: dataSet.StrainDesignation};
        data.Organism = {label: dataSet.Organism};
        data.Applications = {label: dataSet.Applications};
        data.description = {label: dataSet.description};

        tempData.rowList.push({
          id: dataSet.plantId,
          data: data,
        });
      });

      return callback(false, tempData);
    } catch (error) {
      console.log(error);
      createLog(error, "getAtccList", request.body, "dashboardModel");
      return callback(true, error);
    }
  }


  public async getGeneDetails(geneId: number, callback: Function): Promise<any> {
    try {
    
      let geneData = await this.scrapSnapGene.findOne({
        attributes: [
          ["id", "id"],
          ["name", "name"],
          ["vendor", "vendor"],
          ["plasmidType", "plasmidType"],
          ["cloningMethod", "cloningMethod"],
          ["size", "size"],
          ["genBank", "genBank"],
          ["stable", "stable"],
          ["constitutive", "constitutive"],
          ["viral", "viral"],
          ["url", "url"],
          ["created_at", "createdAt"],
          ["created_by", "createdBy"],
          ["updated_at", "updatedAt"],
          ["updated_by", "updatedBy"]
        ],
        where: {
          id: geneId,
        }
      }).catch(err => console.log(err));

      geneData = JSON.parse(JSON.stringify(geneData));

      geneData.createdAt = geneData.createdAt
      ? moment(geneData.createdAt).format("x")
      : geneData.createdAt;
    geneData.updatedAt = geneData.updatedAt
      ? moment(geneData.updatedAt).format("x")
      : geneData.updatedAt;


      return callback(false, geneData);
    } catch (error) {
      console.log(error);
      createLog(error, "getGeneDetails", geneId, "dashboardModel");
      return callback(true, error);
    }
  }

}

export default new Dashboard();