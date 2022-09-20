//import * as redis from "redis";
import * as fs from "fs";
import * as randomstring from "randomstring";
import * as redisIndex from "redis-index";
import { now } from "lodash";

var index = redisIndex.createIndex("charaka_app_chat_test", "chat_pk");

class Redis {
  constructor() {}

  public async saveDataInCache(
    userId,
    message,
    chatRoomId,
    callback
  ): Promise<any> {
    let k =
      Date.now() + randomstring.generate({ length: 4, charset: "alphabetic" });

    let chatBins = {
      chat_pk: k,
      chatRoomId: chatRoomId,
      userId: userId,
      message: message,
      createdBy: Date.now(),
      readStatus: 0,
    };
    console.log(chatBins);

    index.add(chatBins, (err, result) => {

      if (err) return callback(true, err);

      return callback(false, result);
    });
  }

  public async getChatRoomFromCache(chatRoomId, callback): Promise<any> {
    console.log(chatRoomId, '******* In cache')
    index.search({ chatRoomId: chatRoomId }).sort('createdBy','desc').exec(function (err, result) {
      if (err) return callback(true, null);
      return callback(false, result);
    });
  }
}
export default Redis;
