import * as redis from "redis";
import * as fs from "fs";
import * as randomstring from "randomstring";
import * as redisIndex from "redis-index";
import { now } from "lodash";

class Redis {
    private client;

    constructor() {
      //   try {
      //       let redis_config: { [k: string]: any } = {
      //           socket: {
      //               host: process.env.RADIS_IP,
      //               port: process.env.RADIS_PORT
      //           },
      //           password: process.env.RADIS_PASSWORD

      //       };

            
      //       this.client = redis.createClient(redis_config);

      //       this.client.on("error", (err) => console.log("Redis Client Error", err));
      //       this.client.connect();
      //       console.log('hureeyyyyy connected')
      //       this.client.exists("keys", function (err, data) {
      //           return data === 1 ? console.log(data) : console.log("no");
      //       });
      //   } catch (error) {
      //     console.log(error);
      // }
  }
  // public async saveDataInCache(users) {
  //   try {
  //     var index = redisIndex.createIndex("item", "item_id");

  //     index.add({ item_id: 7, name: "thing a", type: 100 });
  //     index.add({ item_id: 8, name: "thing b", type: 100 });
  //     index.add({ item_id: 9, name: "thing c", type: 200 });
  //     console.log("teste");
  //     setTimeout(function () {
  //       index
  //         .search({ name: "thing b" })
  //         .or({ item_id: 1 })
  //         .exec(function (err, result) {
  //           console.log(result);
  //           /*
  //           [ { item_id : 1, name : "thing a", type : 100 },
  //           { item_id : 2, name : "thing b", type : 100 } ]
  //       */
  //         });
  //     }, 10);

  //     //   this.client.set("ChatRoomDetails", JSON.stringify(users));
  //     //   const value = await this.client.get("ChatRoomDetails");
  //     //   // const value = await redisClient.get('myname');
  //     //   console.log("I am in Test !!", value);
  //   } catch (error) {
  //     console.log(error);
  //   }
  // }
  public async saveDataInCache() {
    var index = redisIndex.createIndex("charaka_Chat", "user_room_id");
    let k =
      Date.now() + randomstring.generate({ length: 4, charset: "alphabetic" });
    let chatBins = {
      user_room_id: k,
      chatRoomId: 1,
      userId: 16,
      message: "Test Message", 
      createdBy: Date.now(),
      readStatus: 0,
    };
    index.add(chatBins);
    
    k =
      Date.now() + randomstring.generate({ length: 4, charset: "alphabetic" });
    chatBins = {
      chatRoomId: 1,
      userId: 16,
      message: "Test Message 3",
      user_room_id: k,
      createdBy: now(),
      readStatus: 0,
    };
    index.add(chatBins);

    k =
    Date.now() + randomstring.generate({ length: 4, charset: "alphabetic" });
    chatBins = {
      chatRoomId: 1,
      userId: 34,
      message: "Test Message 4",
      user_room_id: k,
      createdBy: now(),
      readStatus: 0,
    };
    index.add(chatBins);

    k =
    Date.now() + randomstring.generate({ length: 4, charset: "alphabetic" });
    chatBins = {
      chatRoomId: 1,
      userId: 16,
      message: "Test Message 5",
      user_room_id: k,
      createdBy: now(),
      readStatus: 0,
    };
    index.add(chatBins);

    k =
    Date.now() + randomstring.generate({ length: 4, charset: "alphabetic" });
    chatBins = {
      chatRoomId: 2,
      userId: 16,
      message: "Test Message 5",
      user_room_id: k,
      createdBy: now(),
      readStatus: 0,
    };
    index.add(chatBins);

    k =
    Date.now() + randomstring.generate({ length: 4, charset: "alphabetic" });
    chatBins = {
      chatRoomId: 3,
      userId: 16,
      message: "Test Message 5",
      user_room_id: k,
      createdBy: now(),
      readStatus: 0,
    };

    this.getChatFromCache(1);
  }
  public async getChatFromCache(chatRoomId) {
    var index = redisIndex.createIndex("charaka_Chat", "user_room_id");
    // setTimeout(function () {
    //   index
    //     .search({ message: "Message" })
    //     .or({ chatRoomId: 1 })
    //     .exec(function (err, result) {
    //       console.log(result);
    //     });
    // }, 10);
    index.search({ chatRoomId: 1 }).and({userId: 16}).exec(function (err, result) {
      console.log(result);
    });
  }
}
export default Redis;