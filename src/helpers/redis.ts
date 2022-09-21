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

  constructor() {}

  public async saveDataInCache(
    userId,
    message,
    chatRoomId,
    callback
  ): Promise<any> {
    var redisIndexOverride = redisIndex;
    redisIndexOverride.obtainClient({
      url: "redis://asdf1234@92.204.242.38:6379",
    });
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
    index.add(chatBins, (err, result) => {

      if (err) return callback(true, null);
      return callback(false, chatBins);
    });
    return callback(true, null);
  }

  public async getChatRoomFromCache(chatRoomId, callback): Promise<any> {

    var redisIndexOverride = redisIndex;
    redisIndexOverride.obtainClient({
      url: "redis://asdf1234@92.204.242.38:6379",
    });
    module.exports = redisIndexOverride;
    var index = redisIndexOverride.createIndex(clientNamespace, primaryKey);
    index
      .search({ chatRoomId: chatRoomId })
      .sort("createdAt", "desc")
      .exec(function (err, result) {
<<<<<<< HEAD
        if (err) return callback(true, null);
        return callback(false, result);
      });
    return callback(true, null);
=======

        if (err) return callback(true, null);
        return callback(false, result);
      });
>>>>>>> 092bcf6a0b42e0de164549b170eb15c0c53086d9
  }
}
export default Redis;
