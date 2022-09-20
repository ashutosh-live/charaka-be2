import * as redis from "redis";
import * as fs from "fs";
import * as randomstring from "randomstring";
import * as redisIndex from "redis-index";
import { now } from "lodash";

var clientNamespace = "charaka_app_chat_local_url";
var primaryKey = "chat_pk";
//var index = redisIndex.createIndex();
class Redis {
  private client;

  constructor() {
    this.client = redis.createClient({
      url: "redis://asdf1234@92.204.242.38:6379",
    });
  }

  public async saveDataInCache(
    userId,
    message,
    chatRoomId,
    lastUsedDate,
    callback
  ): Promise<any> {
    var redisIndexOverride = redisIndex;
    redisIndexOverride.obtainClient(this.client);
    module.exports = redisIndexOverride;
    var index = redisIndexOverride.createIndex(clientNamespace, primaryKey);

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
    console.log(chatBins);
    index.add(chatBins, (err, result) => {
      console.log(result);
      if (err) return callback(true, null);
      return callback(true, result);
    });
    return callback(false, null);
  }

  public async getChatRoomFromCache(chatRoomId, callback): Promise<any> {
    console.log("I am in getChatRoom")
    var redisIndexOverride = redisIndex;
    redisIndexOverride.obtainClient(this.client);
    module.exports = redisIndexOverride;
    var index = redisIndexOverride.createIndex(clientNamespace, primaryKey);
    index
      .search({ chatRoomId: chatRoomId })
      .sort("createdAt", "desc")
      .exec(function (err, result) {
        console.log(result);
        if (err) return callback(true, null);
        return callback(false, result);
      });
  }
}
export default Redis;
