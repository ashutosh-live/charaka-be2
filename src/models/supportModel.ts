import { DataTypes, Op, Sequelize } from "sequelize";
import db from "../helpers/databaseConfig";

class SupportModel {
  private support;

  constructor() {
    this.support = db.define(
      "support_tickets",
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        user_product_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        document_path: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        title: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        description: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        status: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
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
      }
    );
  }

  public async getTicketsList(
    user_id: number,
    keyword: string,
    page: number,
    size: number,
    callback: Function
  ): Promise<any> {
    try {
      let check = false;
      const limit = size ? size : parseInt(process.env.DEFAULT_RECORDS_LIMIT);
      const offset =
        page > 1
          ? (page - 1) * limit
          : parseInt(process.env.DEFAULT_RECORDS_OFFSET);
      const queryCheck = keyword
        ? {
            where: {
              [Op.and]: [
                {
                  title: {
                    [Op.like]: `%${keyword}%`,
                  },
                  status: 1,
                },
              ],
            },
            include: [],
            distinct: true,
            order: [["id", "DESC"]],
            limit,
            offset,
          }
        : {
            where: {
                status: 1
            },
            distinct: true,
            order: [["id", "DESC"]],
            limit,
            offset,
          };
      let ticketsData = await this.support.findAndCountAll(queryCheck);
      ticketsData = JSON.parse(JSON.stringify(ticketsData));

      if (ticketsData === null) {
        check = true;
      }
      return callback(check, ticketsData, "SUPPORT0001");
    } catch (error) {
      return callback(true, null, "GEN0004");
    }
  }

  public async updateStatusAsResolved(
    supportTicketId: number,
    callback: Function
  ) {
    try {
      let error = false;
      const findTicket = await this.support.findOne({
        where: {
          [Op.and]: [
            {
              id: supportTicketId,
              status: 1,
            },
          ],
        },
      });
      if (!findTicket) {
        error = !findTicket;
        return callback(error, "SUPPORT0002");
      } else {
        await this.support.update(
          { status: 2 },
          {
            where: {
              [Op.and]: [
                {
                  id: supportTicketId,
                  status: 1,
                },
              ],
            },
          }
        );
        return callback(false, "SUPPORT0003");
      }
    } catch (error) {
      return callback(true, "GEN0004");
    }
  }
}

export default new SupportModel();
