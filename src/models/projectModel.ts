import db from '../helpers/databaseConfig';
import { Request, Response } from 'express';
import { DataTypes, INTEGER, Op, Sequelize } from 'sequelize';

class Project {

    private projectSettings;

    constructor() {

        this.projectSettings = db.define("env_setting", {
            id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },
            flag_name: {
                type: DataTypes.STRING,
            },
            flag_value: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            app_name: {
                type: DataTypes.INTEGER,
            },
            comments: {
                type: DataTypes.STRING,
            },
            created_at: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW
            },
            created_by: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            updated_by: {
                type: DataTypes.INTEGER,
            },
            updated_at: {
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW
            },
        }, {
            timestamps: false,
            freezeTableName: true
        });


    }


    public async getProjectSetting(appName: string, flagName: string, callback: Function): Promise<any> {

        try {

            let obj :{ [k: string]: any } = {};


            if (appName) {
                obj.app_name = appName
            }

            if (flagName) {
                obj.flag_name = flagName
            }

            if (Object.entries(obj).length) {
                let projectSetting = await this.projectSettings.findAll({
                    where: obj
                })
                    .catch(err => console.log(err))
                console.log('===========>', projectSetting);
                return callback(false, projectSetting, 'PROJECT0001');
            }

            return callback(true, null, 'PROJECT0002');
        } catch {

        }

    }
}

export default new Project();