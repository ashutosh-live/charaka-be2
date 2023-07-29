import { json } from "body-parser";
import { keys, replace } from "lodash";
import _ = require("lodash");
import { DataTypes, Op, or, Sequelize } from "sequelize";
import db from "../helpers/databaseConfig";

import { createLog } from "../models/loggerModel"
import * as moment from 'moment';
import productModel from "../models/productModel";
import chatModel from "../models/chatModel";
import { IS_ACTIVE} from "../helpers/constant";


class productTeamMember {
  private productTeamMembers;
  private teamMemberRoles;
  private products;
  private chatRoom;

  constructor() {
    this.productTeamMembers = productModel.productTeamMembers;
    this.teamMemberRoles = productModel.teamMemberRoles;
    this.products = productModel.product;
    this.chatRoom = chatModel.chatRooms;

  }
  public async addTeamMembersToProduct(teamMembersData: Array<any>, userId: number, productId: number,callback: Function): Promise<any> {
    try {
      let check = false;
      let productTeamMemberRolesData = await this.productTeamMembers.bulkCreate(teamMembersData)
      productTeamMemberRolesData = JSON.parse(JSON.stringify(productTeamMemberRolesData));
      if (productTeamMemberRolesData === null) {
        check = true;
      } else {

        let memberList = [];

        let productData = await this.products.findOne({
          attributes: [["product_name", "productName"]],
          where: {
            id: productId
          }
        });

        productData = JSON.parse(JSON.stringify(productData));

        teamMembersData && teamMembersData.forEach((member) => {
          memberList.push(member.user_id);
        });

        let chatRoomInfo = await this.chatRoom.findOne({
          attributes: [["crId", "chatRoomId"]],
          where: {
            chatRoomDescription: `Product_id_${productId}`
          }
        });

        chatRoomInfo = JSON.parse(JSON.stringify(chatRoomInfo));

        if (!chatRoomInfo) {
          memberList.push(userId)

          await chatModel.createGroupForProduct(memberList, productId, productData.productName, userId, function (error: boolean) {
            if (error) {
              return callback(true, null, "CHAT0016");
            }
          })
        } else {
          chatModel.editUserForProductGroup(memberList, chatRoomInfo.chatRoomId, userId, function (error) {
            if (error) {
              return callback(true, null, "CHAT0015");
            }
          })
        }
      }
      return callback(check, productTeamMemberRolesData, "PRODUCT0095")

    } catch (error) {

      return callback(true, null, "GEN0004")
    }
  }

  public async deleteTeamMember(
    id: number,
    callback: Function
  ): Promise<any> {
    try {
      let check = false;
      const teamMember = await this.productTeamMembers.findOne({
        where: { id },
      });
      if (!teamMember) {
        check = !teamMember;
        return callback(check, null, "PRODUCT0100");
      }
      const teamMembers = await this.productTeamMembers.findAll({
        where: { user_product_id: teamMember.user_product_id },
      });
      const deleted = await this.productTeamMembers.destroy(
        {
          where: {
            id: id,
            [Op.or]: [
              {
                user_id: {
                  [Op.in]: Sequelize.literal(
                    `(SELECT user_id FROM user_products where id=${teamMember.user_product_id})`
                  )
                }
              },
              {
                user_id: {
                  [Op.in]: teamMembers.map(val => val.user_id)
                },
              }
            ],
          }
        }
      );
      return callback(check, null, "PRODUCT0097");
    } catch (error) {
      return callback(true, null, "GEN0004");
    }
  }
  public async editTeamMembersOfProduct(teamMembersData: any, userId: number, callback: Function): Promise<any> {
    try {
      let check = false;
      const dataPromise = teamMembersData.map(val => {
        return this.productTeamMembers.update({
          team_member_role_id: parseInt(val.team_member_role_id),
          user_id: parseInt(val.user_id),
          updatedAt: moment(new Date()).format("YYYY-MM-DD HH:mm:ss"),
        }, {
          where: { id: val.id }
        })
      })
      let productTeamMemberRolesData = await Promise.all(dataPromise);
      productTeamMemberRolesData = JSON.parse(JSON.stringify(productTeamMemberRolesData));
      if (productTeamMemberRolesData === null) {
        check = true;
      } 
      else {
        let addUserToGroup = [];
        
        let productData = await this.productTeamMembers.findOne({
          attributes:[["user_product_id", "productId"]],
          where: {
            id: teamMembersData[0].id
          }
        }).catch(err => console.log(err))

        productData = JSON.parse(JSON.stringify(productData));

        let chatRoom = await this.chatRoom.findOne({
          where: {
            chatRoomDescription: `Product_id_${productData.productId}`
          }
        }).catch(err=> console.log(err));

        chatRoom = JSON.parse(JSON.stringify(chatRoom));

        teamMembersData.length && teamMembersData.forEach((teamMember) => {
          addUserToGroup.push(teamMember.user_id);
        });

        if (chatRoom) {
          chatModel.editUserForProductGroup(addUserToGroup, chatRoom.crId, userId, function (error) {
            if (error) {
              return callback(true, null, "CHAT0015");
            }
          })
        } else {
          addUserToGroup.push(userId);

          let productInfo = await this.products.findOne({
            attributes: [["product_name", "productName"]],
            where: {
              id: productData.productId,
              status: IS_ACTIVE
            }
          }).catch(err => console.log(err));

          productInfo = JSON.parse(JSON.stringify(productInfo));

          chatModel.createGroupForProduct(addUserToGroup, productData.productId, productInfo.productName, userId, function (error) {
            if (error) {
              return callback(true, null, "CHAT0016");
            }
          })
        }

      }
      return callback(check, productTeamMemberRolesData, "PRODUCT0096")

    } catch (error) {

      return callback(true, null, "GEN0004")
    }
  }
  public async getTeamMemberRoles(callback: Function): Promise<any> {
    try {
      let check = false;

      let productTeamMemberRolesData = await this.teamMemberRoles.findAll();
      productTeamMemberRolesData = JSON.parse(JSON.stringify(productTeamMemberRolesData));

      if (productTeamMemberRolesData === null) {
        check = true;
      }
      return callback(check, productTeamMemberRolesData, "PRODUCT0093")

    } catch (error) {

      return callback(true, null, "GEN0004")
    }
  }

  public async getProductTeamMembers(id: number | null, callback: Function): Promise<any> {
    try {
      let check = false;
      const [results] = await db.query(
        `SELECT up.id, up.user_product_id, up.team_member_role_id, up.user_id, up.created_at, up.updated_at, up.updated_by, up.created_by, u.first_name, u.last_name FROM user_product_team_members up JOIN users u ON up.user_id = u.id ${id ? `where up.user_product_id = ${id}` : ''}`
      );
      let productTeamMembersData = JSON.parse(JSON.stringify(results));
      if (productTeamMembersData === null) {
        check = true;
      }
      return callback(check, productTeamMembersData, "PRODUCT0094")

    } catch (error) {
      return callback(true, error, "GEN0004")
    }
  }

  public async getUserRoleInProduct(productId:number, userId:number, callback: Function): Promise<any> {
    try {
      const userRoleData = await this.productTeamMembers.findOne({
        where: { 
          user_product_id: productId ,
          user_id: userId 
        },
      });

      if(!userRoleData){
        return callback(true, null, "PRODUCT0100");
      }

      let productTeamLeadRoleId = await this.teamMemberRoles.findOne({
        where :{
          name : 'Team Lead'
        }
      });

      if (userRoleData.team_member_role_id === productTeamLeadRoleId.id) {
        return callback(false, userRoleData, "PRODUCT0093");
      }else{
        return callback(true, null, "PRODUCT00114");
      }  

    } catch (error) {
      return callback(true, null, "GEN0004");
    }
  }
  


}

export default new productTeamMember()