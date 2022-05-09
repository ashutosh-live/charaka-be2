"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const multer = require("multer");
const mime = require("mime");
const fs = require("fs");
const randomstring = require("randomstring");
const path = require("path");
const async = require("async");
const aws = require("aws-sdk");
class S3 {
    constructor() {
        this.bucket = process.env.S3_BUCKET;
        aws.config.update({
            secretAccessKey: process.env.SECRET_ACCESS_KEY,
            accessKeyId: process.env.ACCESS_KEY_ID,
            region: 'us-west-2'
        });
    }
    fileValidation(file, extType) {
        let extensionList = {
            images: ['png', 'jpg', 'jpeg', 'tif'],
            docs: ['doc', 'docx', 'odt', 'pdf', 'rtf', 'tex', 'txt', 'wks', 'wps', 'wpd', 'xlsm', 'xlsx', 'xlt'],
            pdf: ['pdf'],
            file: ['png', 'jpg', 'jpeg', 'tif', 'doc', 'docx', 'odt', 'pdf', 'rtf', 'tex', 'txt', 'wks', 'wps', 'wpd', 'xlsm', 'csv', 'xls', 'xlsx', 'xlt'],
            csv: ['csv', 'xls', 'bin', 'xlsx'],
            bulkImgDocs: ['zip', 'rar'],
            bulkDocs: ['zip', 'pdf'],
            imgDoc: ['png', 'jpg', 'jpeg', 'tif', 'doc', 'docx', 'odt', 'pdf', 'rtf', 'tex', 'txt'],
            imgVid: ['png', 'jpg', 'jpeg', 'tif', 'avi', 'flv', 'wmv', 'mp4', 'mov', '3gp'],
            video: ['avi', 'flv', 'wmv', 'mp4', 'mov', '3gp', 'mpg', 'asf', 'rm', 'swf'],
        };
        var ext = mime.getExtension(file.mimetype).toLowerCase();
        if (extensionList[extType] && extensionList[extType].indexOf(ext) == -1) {
            return { error: true, msg: 'Invalid file type (' + ext + ' ' + file.mimetype + ') Only ' + extensionList[extType].join(', ') + ' extensions are allowed' };
        }
        else {
            return { error: false, msg: '' };
        }
    }
    fileUploadOnLocal(folderName, subFolderName, request, response, extTypes, callback) {
        try {
            let mainThis = this;
            var storage = multer.diskStorage({
                destination: function (request, file, callback) {
                    var root = './uploads';
                    if (!fs.existsSync(root)) {
                        fs.mkdirSync(root);
                    }
                    var dir = root + '/' + folderName + '/';
                    if (!fs.existsSync(dir)) {
                        fs.mkdirSync(dir);
                    }
                    dir = root + '/' + folderName + '/original/';
                    if (!fs.existsSync(dir)) {
                        fs.mkdirSync(dir);
                    }
                    dir = root + '/' + folderName + '/original/' + subFolderName + '/';
                    if (!fs.existsSync(dir)) {
                        fs.mkdirSync(dir);
                    }
                    callback(null, dir);
                },
                filename: function (req, file, callback) {
                    var convFileName = Date.now() + randomstring.generate({ length: 4, charset: 'alphabetic' }) + path.extname(file.originalname);
                    if (file.originalname.toLowerCase().indexOf(process.env.BULK_DEFAULT_IMAGE_NAME) != -1) {
                        convFileName = Date.now() + randomstring.generate({ length: 4, charset: 'alphabetic' }) + 'default' + path.extname(file.originalname);
                    }
                    callback(null, convFileName);
                }
            });
            var upload = multer({
                storage: storage,
                fileFilter: function (request, file, callback) {
                    var response = null;
                    extTypes.forEach(function (extType, index) {
                        if (response == null || (response.error != true)) {
                            response = mainThis.fileValidation(file, extType);
                        }
                    });
                    (!response || (response && response.error != true)) ? callback(null, true) : callback(response.msg, null);
                },
                limits: {
                    fileSize: (25 * 1024 * 1024)
                }
            }).any();
            upload(request, response, callback);
        }
        catch (e) {
            callback(e, response);
        }
    }
    deleteLocalFiles(localFolderPath, file) {
        if (fs.existsSync(localFolderPath + file)) {
            fs.unlinkSync(localFolderPath + file);
        }
    }
    returnResultingData(localFolderPath, uploadedFiles, rejectedFiles, callback) {
        fs.readdir(localFolderPath, function (err, files) {
            if (files && files.length == 0) {
                if (fs.existsSync(localFolderPath))
                    fs.rmdirSync(localFolderPath);
                return callback(null, uploadedFiles, rejectedFiles);
            }
        });
    }
    uploadFilesS3(folderPath, localFolderName, subFolderName, id, callback) {
        let mainThis = this;
        let localFolderPath = './uploads/' + localFolderName + '/' + subFolderName + '/';
        try {
            if (fs.existsSync(localFolderPath)) {
                let uploadedFiles = [], rejectedFiles = [];
                async.forEachSeries(fs.readdirSync(localFolderPath), function (file, callback2) {
                    let key = (id) ? folderPath + "/" + id + "/" + file : folderPath + "/" + file;
                    const fileContent = fs.readFileSync(localFolderPath + file);
                    // Setting up S3 upload parameters
                    let params = {
                        Bucket: mainThis.bucket,
                        Key: key,
                        Body: fileContent,
                        ACL: 'public-read',
                    };
                    var s3 = new aws.S3();
                    s3.upload(params, function (err, data) {
                        if (err) {
                            rejectedFiles.push(file);
                            mainThis.deleteLocalFiles(localFolderPath, file);
                            callback2();
                        }
                        else {
                            uploadedFiles.push(file);
                            mainThis.deleteLocalFiles(localFolderPath, file);
                            callback2();
                        }
                        // console.log(`File uploaded successfully. ${data.Location}`);
                    });
                }, function () {
                    /* Finished the second series, now we mark the iteration of first series done */
                    mainThis.returnResultingData(localFolderPath, uploadedFiles, rejectedFiles, callback);
                });
                // fs.readdirSync(localFolderPath).forEach(function (file, index) {
                // });
            }
            else {
                return callback(true, null);
            }
        }
        catch (error) {
            return callback(true, error);
        }
    }
}
exports.default = new S3();
