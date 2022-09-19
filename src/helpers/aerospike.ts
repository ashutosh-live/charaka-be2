// /*
//  * @Description : Common library for aerospike db
//  * @Author : sunil
//  * @Version : 1.0
//  */

// import * as aerospike from 'aerospike';
// import * as fs from 'fs';
// import * as randomstring from 'randomstring';
// const aerospikeConfig = {
//     hosts: [{ addr: process.env.AEROSPIKE_CLUSTER_IP, port: Number(process.env.AEROSPIKE_CLUSTER_PORT) }]
// }
// import * as _ from 'lodash';



// class Aerospike {

//     private client;

//     constructor() {

//         this.client = aerospike.client(aerospikeConfig);
//         this.client.connect((error, client) => {
//             if (error) {
//                 console.error('Failed to connect to cluster: %s', error.message)
//             } else {
//                 console.error("Connected to aerospike successfully");
//                 client.on('disconnected', () => {
//                     console.warn('Client got disconnected from cluster');
//                 })
//             }
//         })

//     }


//     public async writeRecord(k, b, callback: Function): Promise<any> {
//         try {
                   
//             this.client.put(k, b, function (error) {
//                 if (error) {
//                     callback(error, null);
//                 } else {
//                     callback(null, 'ok');
//                 }
//             });

//         } catch (error) {
//             console.log(error)
//             //return response.json({ error: true, msg: "error occured", res : e}); 
//             return callback(true, error)
//         }
//     }


//     public async updateRecord(chatKeyArr) {

//         let dateObject = new Date();
//         let date = (`0 ${dateObject.getDate()}`).slice(-2);
//         let month = (`0 ${dateObject.getMonth() + 1}`).slice(-2);
//         let year = dateObject.getFullYear();
//         let hours = dateObject.getHours();
//         let minutes = dateObject.getMinutes();
//         let seconds = dateObject.getSeconds();

//         try {
//             if (chatKeyArr && chatKeyArr.length) {
//                 const ops = [
//                     aerospike.operations.write('readStatus', 1),
//                 ]
//                 let chatKey : any;

//                 chatKeyArr.forEach((key) => {
//                     chatKey = new aerospike.Key(process.env.AEROSPIKE_DEFAULT_NAMESPACE, process.env.AEROSPIKE_CHAT_SET, key)
//                     this.client.operate(chatKey, ops)
//                 })
//             }
//         }

//         catch (error) {
//             console.log("error", error);
//         }
//     }


//     public async readRecordByQuery(ns, set, filter, userId, chatUsers, callback: Function): Promise<any> {
//         try {

//             var data = [];
//             var error = false;
//             var query = this.client.query(ns, set);
//             query.where(filter);
//             var stream = query.foreach();
//             // stream.on('error', (err) => {
//             //     error = true;
//             //     return callback(err, null);

//             // })
//             // stream.on('data', (record) => {
//             //     record.bins.isSameUser = (record.bins.createdBy == userId) ? true : false;
//             //     record.bins.profilePic = (chatUsers[record.bins.createdBy]) ? chatUsers[record.bins.createdBy] : null;
//             //     data.push(record.bins);
//             // })
//             // stream.on('end', () => {
//             //     if (!error) {
//             //         return callback(null, data);
//             //     }
//             // })

            
//         } catch (error) {
//             console.log(error)
//             //return response.json({ error: true, msg: "error occured", res : e}); 
//             return callback(true, error)
//         }
//     }

//     public async readRecordbyBohIndex(id, ns, callback: Function): Promise<any> {
//         try {

//             let key = new aerospike.Key(process.env.AEROSPIKE_BOH_INDEX, ns, id)
//             this.client.get(key, function (error, record) {
//                 if (error) {
//                     callback(true, 'Record not exist');
//                 } else {
//                     callback(false, record.bins);
//                 }
//             })

//         } catch (error) {
//             console.log(error)
//             //return response.json({ error: true, msg: "error occured", res : e}); 
//             return callback(true, error)
//         }
//     }


//     public async createIndex(request, response) {
//         try {

//             var options = {
//                 ns: process.env.AEROSPIKE_DEFAULT_NAMESPACE,
//                 set: process.env.AEROSPIKE_CHAT_SET,
//                 bin: 'chatRoomId',
//                 index: 'idx_'+process.env.AEROSPIKE_DEFAULT_NAMESPACE+'_'+process.env.AEROSPIKE_CHAT_SET+'_chatRoomId',
//                 datatype: 'NUMERIC'
//             }

//             this.client.createIndex(options, function (error, job) {
//                 if (error) {
//                     let res = {
//                         "error": true,
//                         "msg": 'Error occured while creating index',
//                         "code": 'NODLICHAT1017',
//                         "data": error
//                     }
//                     return response.json(res);
//                 }else{
//                     job.waitUntilDone(function (error) {
//                         let res = {
//                             "error": true,
//                             "msg": 'Index created successfully',
//                             "code": 'NODLICHAT1018',
//                             "data": error
//                         }
//                         return response.json(res);
//                     })
//                 }
//             })

//         } catch (error) {
//             console.log(error)

//         }
//     }


//     public async deleteIndex(request, response) {

//         this.client.indexRemove('chat', 'idx_' + process.env.AEROSPIKE_DEFAULT_NAMESPACE + '_' + process.env.AEROSPIKE_CHAT_SET + '_chatRoomId', function (error) {
//             let res = {
//                 "error": true,
//                 "msg": 'Index deleted successfully',
//                 "code": 'NODLICHAT1019',
//                 "data": error
//             }
//             return response.json(res);
//         })
//     }


//     public async saveChatInAerospike(data, cb) {

//         let k = Date.now() + randomstring.generate({ length: 4, charset: 'alphabetic' });
//         let chatKey = new aerospike.Key(process.env.AEROSPIKE_DEFAULT_NAMESPACE, process.env.AEROSPIKE_CHAT_SET, k);
//         let chatBins = {
//             mId: k,
//             message: data.message,
//             mType: data.mType || 1,
//             chatRoomId: data.chatRoomId,
//             createdBy: data.createdBy,
//             readStatus: 0
//         };

//         this.writeRecord(chatKey, chatBins, function (err, output) {
//             if (err) {
//                 cb(err, null);
//             } else {
//                 let result: { [k: string]: any } = {};
//                 result = {
//                     error: false,
//                     data: chatBins
//                 };
//                 //result.data.profile_pic = data.body.profilePic;
//                 cb(null, result);
//             }
//         });
//     }


//     public async getChatMessagesByChatRoomId(data, cb) {

//         let equalFilter = aerospike.filter.equal('chatRoomId', data.chatRoomId);
//         this.readRecordByQuery(process.env.AEROSPIKE_DEFAULT_NAMESPACE, process.env.AEROSPIKE_CHAT_SET, equalFilter, data.userId, data.chatUsers, function(err, output) {
//             if (err) {
//                 cb(err, null);
//             } else {
//                 let result: { [k: string]: any } = {};
//                 result = {
//                     error: false,
//                     data: output
//                 };
//                 result.data = _.orderBy(result.data, [data.orderBy], [data.sort]);
//                 // if (data.pagination) {
//                 //     let paginationResult = this.applyPagination(data, result.data);
//                 //     result.data = paginationResult.data;
//                 //     result.pagination = paginationResult.pagination;
//                 // }
//                 cb(null, result);
//             }
//         });
//     }


// }


// export default Aerospike;

