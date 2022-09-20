//import * as redis from "redis";
import * as fs from "fs";
import * as randomstring from "randomstring";
import * as redisIndex from "redis-index";
import { now } from "lodash";

var clientNamespace = "charaka_app_chat_local_url";
var primaryKey = "chat_pk";

class Redis {
  constructor() {}

  public async saveDataInCache(
    userId,
    message,
    chatRoomId,
    lastUsedDate,
    callback
  ): Promise<any> {
    // var redisIndexOverride = redisIndex;
    // redisIndexOverride.obtainClient(this.client);
    // module.exports = redisIndexOverride;
    // var index = redisIndexOverride.createIndex(clientNamespace, primaryKey);
    var index = redisIndex.createIndex("charaka_app_chat_local_url", "chat_pk");
    let k =
      Date.now() + randomstring.generate({ length: 4, charset: "alphabetic" });

    let chatBins = {
      chat_pk: k,
      chatRoomId: chatRoomId,
      userId: userId,
      message: message,
      createdAt: Date.now(),
      readStatus: 0,
    };
    console.log(index);
    index.add(chatBins, (err, result) => {
      if (err) {
        console.log(err);
        return callback(true, null);
      }
      console.log(result);
      return callback(false, chatBins);
    });
    return callback(true, null);
  }

  public async getChatRoomFromCache(chatRoomId, callback): Promise<any> {
    // var redisIndexOverride = redisIndex;
    // redisIndexOverride.obtainClient(this.client);
    // module.exports = redisIndexOverride;
    // var index = redisIndexOverride.createIndex(clientNamespace, primaryKey);
    var index = redisIndex.createIndex("charaka_app_chat_local_url", "chat_pk");
    index
      .search({ chatRoomId: chatRoomId })
      .sort("createdAt", "desc")
      .exec(function (err, result) {
        if (err) return callback(true, null);
        return callback(false, result);
      });
    return callback(true, null);
  }
}
export default Redis;
