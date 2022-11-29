import { DataTypes, Op, Sequelize } from "sequelize";
import db from "../helpers/databaseConfig";
import productModel from './productModel';

class SupportModel {
  private support;
  private comment;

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

    this.comment = db.define(
      "support_tickets_comments",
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
        support_ticket_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        comment: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        updated_at: {
          type: DataTypes.DATE,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        updated_by: {
          type: DataTypes.INTEGER,
        },
      },
      {
        timestamps: false,
      }
    );

    this.support.hasMany(this.comment, {
      foreignKey: "support_ticket_id",
      as: "ticket_comments",
    });
    this.comment.belongsTo(this.support, { foreignKey: "id" });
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

  public async addTicket(ticket: any, callback: Function) {
    try {
        
            const ticketObj = await this.support.create({
                user_product_id: ticket.user_product_id,
                title: ticket.title,
                description: ticket.description,
                document_path: '',
                status: ticket.status,
                created_by: ticket.user_id,
                updated_by: ticket.user_id
            });
            return callback(false, ticketObj, "SUPPORT0008");
    } catch (error) {
        console.log("error is : ", error)
        return callback(true, null, "GEN0004");
    }
}

public async saveTicketDocumentData(ticketId: number, file: any, callback: Function) {
    try {
        let check = false;
        const findTicket = await this.support.findOne({ where: { id: ticketId } });
        if (!findTicket) {
            check = !findTicket;
            return callback(check, null, "SUPPORT0007");
        } else {
            const documentData = await this.support.update({
                document_path : file
            }, {
                where: {
                    id: ticketId
                }
            });
            return callback(false, documentData, "SUPPORT0003");
        }
    } catch (error) {
        return callback(true, null, "GEN0004");
    }
}


public async saveComment(comment: any, callback: Function): Promise<any> {
  try {
    const commentObj = await this.comment.create({
      support_ticket_id: comment.support_ticket_id,
      comment: comment.comment,
      user_id: comment.user_id,
      created_by: comment.user_id
  });
  return callback(false, commentObj, "SUPPORT0010");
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
        return callback(error, "SUPPORT0012");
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
        return callback(false, "SUPPORT0013");
      }
    } catch (error) {
      return callback(true, "GEN0004");
    }
  }
}

export default new SupportModel();
