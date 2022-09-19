//import * as redis from "redis";
import * as fs from "fs";
import * as randomstring from "randomstring";
import * as redisIndex from "redis-index";
import { now } from "lodash";

var index = redisIndex.createIndex(process.env.REDIS_NAMESPACE, "chat_pk");

class Redis {

  constructor() {

  }


  public async saveDataInCache(userId, message, chatRoomId) {

    let k = Date.now() + randomstring.generate({ length: 4, charset: "alphabetic" });

    let chatBins = {
      chat_pk: k,
      chatRoomId: chatRoomId,
      userId: userId,
      message: message,
      createdBy: Date.now(),
      readStatus: 0,
    };

    index.add(chatBins);
  }


  public async getChatRoomFromCache(chatRoomId, callback): Promise<any> {

    index.search({ chatRoomId: chatRoomId }).exec(function (err, result) {
      if (err) return callback(true, null)

      return callback(false, result);

    });
  }
}
export default Redis;