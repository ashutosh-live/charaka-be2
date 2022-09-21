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
    var redisIndexOverride = () =>
      redisIndex.obtainClient({
        url: "redis://asdf1234@92.204.242.38:6379",
        key: clientNamespace,
        index: primaryKey,
      });
     var index = redisIndex.createIndex({
      obtainClient: redisIndexOverride,
      key: clientNamespace,
      index: primaryKey,
    });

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
       console.log("result", result);
      if (err) return callback(true, null);
      return callback(false, chatBins);
    });
    return callback(true, null);
  }

  public async getChatRoomFromCache(chatRoomId, callback): Promise<any> {
    var redisIndexOverride = () =>
      redisIndex.obtainClient({
        url: "redis://asdf1234@92.204.242.38:6379",
        key: clientNamespace,
        index: primaryKey,
      });
     var index = redisIndex.createIndex({
      obtainClient: redisIndexOverride,
      key: clientNamespace,
      index: primaryKey,
    });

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
