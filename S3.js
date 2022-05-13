/*
 * @Description : Common library to upload/delte files on Amazon S3
 * @Author : Ritesh
 * @Version : 1.0
 */

process.env.UV_THREADPOOL_SIZE = 1;

var randomstring = require("randomstring");
var multer = require('multer');
var path = require('path');
var aws = require('aws-sdk');
var multerS3 = require('multer-s3');
// var s3 = require('s3');
var rimraf = require('rimraf');
var fs = require('fs');
var mime = require('mime');
var gm = require('gm').subClass({ imageMagick: true });
var sizeOf = require('image-size');
var sharp = require('sharp');
var error = require(global.appDir + '/lib/errorHandler');
var amazonCopier = require(global.appDir + '/lib/amazons3filescopier');
$AMAZON_CREDENTIALS_FILE_PATH = global.appDir + '/lib/amazon.json';
var logger = require(global.appDir + '/lib/logger')();
const async = require('async');
sharp.concurrency(1);
sharp.cache(50);

//configure aws
aws.config.update({
    secretAccessKey: process.env.SECRET_ACCESS_KEY,
    accessKeyId: process.env.ACCESS_KEY_ID,
    region: 'us-west-2'
});

// var client = s3.createClient({
//     maxAsyncS3: 20, // this is the default
//     s3RetryCount: 3, // this is the default
//     s3RetryDelay: 1000, // this is the default
//     multipartUploadThreshold: 20971520, // this is the default (20 MB)
//     multipartUploadSize: 15728640, // this is the default (15 MB)
//     s3Options: {
//         accessKeyId: process.env.ACCESS_KEY_ID,
//         secretAccessKey: process.env.SECRET_ACCESS_KEY,
//         region: 'us-west-1'
//     },
// });
var client = {};

var allKeys = [];

var self = module.exports = {
    bucket: process.env.S3_BUCKET,
    acl: 'public-read',
    limits: {
        fileSize: (25 * 1024 * 1024)
    },
    //filter files extension
    filters: {
        'ext': function (file, callback) {
            var ext = mime.extension(file.mimetype).toLowerCase();
            if (self.extensions.indexOf(ext) == -1) {
                return { error: true, msg: 'Invalid file type (' + ext + ' ' + file.mimetype + ') Only ' + self.extensions.join(', ') + ' extensions are allowed' };
            } else {
                return { error: false, msg: '' };
            }
        },
        'docExt': function (file, callback) {
            var ext = mime.extension(file.mimetype).toLowerCase();
            if (self.docExtensions.indexOf(ext) == -1) {
                return { error: true, msg: 'Invalid file type (' + ext + ' ' + file.mimetype + ') Only ' + self.docExtensions.join(', ') + ' extensions are allowed' };
            } else {
                return { error: false, msg: '' };
            }
        },
        'pdfExt': function (file, callback) {
            var ext = mime.extension(file.mimetype).toLowerCase();
            if (self.pdfExtensions.indexOf(ext) == -1) {
                return { error: true, msg: 'Invalid file type (' + ext + ' ' + file.mimetype + ') Only ' + self.pdfExtensions.join(', ') + ' extensions are allowed' };
            } else {
                return { error: false, msg: '' };
            }
        },
        'fileExt': function (file, callback) {
            var ext = mime.extension(file.mimetype).toLowerCase();
            if (self.fileExtensions.indexOf(ext) == -1) {
                return { error: true, msg: 'Invalid file type (' + ext + ' ' + file.mimetype + ') Only ' + self.fileExtensions.join(', ') + ' extensions are allowed' };
            } else {
                return { error: false, msg: '' };
            }
        },
        'dataExt': function (file, callback) {
            var ext = mime.extension(file.mimetype).toLowerCase();

            if (self.csvExtensions.indexOf(ext) == -1) {
                return { error: true, msg: 'Invalid file type (' + ext + ' ' + file.mimetype + ') Only ' + self.csvExtensions.join(', ') + ' extensions are allowed' };
            } else {
                return { error: false, msg: '' };
            }
        },
        'bulkImgDocsExt': function (file, callback) {
            var ext = path.extname(file.originalname).toLowerCase().replace('.', '');
            if (self.bulkImgDocsExtensions.indexOf(ext) == -1) {
                return { error: true, msg: 'Invalid file type (' + ext + ' ' + file.mimetype + ') Only ' + self.bulkImgDocsExtensions.join(', ') + ' extensions are allowed' };
            } else {
                return { error: false, msg: '' };
            }
        },
        'bulkDocsExt': function (file, callback) {
            var ext = path.extname(file.originalname).toLowerCase().replace('.', '');
            if (self.bulkDocsExtensions.indexOf(ext) == -1) {
                return { error: true, msg: 'Invalid file type (' + ext + ' ' + file.mimetype + ') Only ' + self.bulkDocsExtensions.join(', ') + ' extensions are allowed' };
            } else {
                return { error: false, msg: '' };
            }
        },
        'imgDocExt': function (file, callback) {
            var ext = mime.extension(file.mimetype).toLowerCase();
            if (self.imgDocExtensions.indexOf(ext) == -1) {
                return { error: true, msg: 'Invalid file type (' + ext + ' ' + file.mimetype + ') Only ' + self.imgDocExtensions.join(', ') + ' extensions are allowed' };
            } else {
                return { error: false, msg: '' };
            }
        },
        'imgVidExt': function (file, callback) {
            var ext = mime.extension(file.mimetype).toLowerCase();
            if (self.imgVidExtensions.indexOf(ext) == -1) {
                return { error: true, msg: 'Invalid file type (' + ext + ' ' + file.mimetype + ') Only ' + self.imgVidExtensions.join(', ') + ' extensions are allowed' };
            } else {
                return { error: false, msg: '' };
            }
        },
        'videoExt': function (file, callback) {
            var ext = mime.extension(file.mimetype).toLowerCase();
            if (self.videoExtensions.indexOf(ext) == -1) {
                return { error: true, msg: 'Invalid file type (' + ext + ' ' + file.mimetype + ') Only ' + self.videoExtensions.join(', ') + ' extensions are allowed' };
            } else {
                return { error: false, msg: '' };
            }
        }
    },
    extensions: ['png', 'jpg', 'jpeg', 'tif'],
    docExtensions: ['doc', 'docx', 'odt', 'pdf', 'rtf', 'tex', 'txt', 'wks', 'wps', 'wpd', 'xlsm', 'xlsx', 'xlt'],
    pdfExtensions: ['pdf'],
    fileExtensions: ['png', 'jpg', 'jpeg', 'tif', 'doc', 'docx', 'odt', 'pdf', 'rtf', 'tex', 'txt', 'wks', 'wps', 'wpd', 'xlsm', 'csv', 'xls', 'xlsx', 'xlt'],
    csvExtensions: ['csv', 'xls', 'bin', 'xlsx'],
    bulkImgDocsExtensions: ['zip', 'rar'],
    bulkDocsExtensions: ['zip', 'pdf'],
    imgDocExtensions: ['png', 'jpg', 'jpeg', 'tif', 'doc', 'docx', 'odt', 'pdf', 'rtf', 'tex', 'txt'],
    imgVidExtensions: ['png', 'jpg', 'jpeg', 'tif', 'avi', 'flv', 'wmv', 'mp4', 'mov', '3gp'], //'asf', 'rm', 'mpg','swf'
    videoExtensions: ['avi', 'flv', 'wmv', 'mp4', 'mov', '3gp', 'mpg', 'asf', 'rm', 'swf'],

    setExts: function (exts) {
        self.extensions = exts;
        return self;
    },
    setLimits: function (key, value) {
        self.limits[key] = value;
        return self;
    },
    //upload profile pic on aws
    uploadFile: function (fieldName, folderPath, request, response, filters, callback) {
        try {
            var s3 = new aws.S3();

            var storage = multerS3({
                s3: s3,
                bucket: self.bucket,
                acl: self.acl,
                contentType: multerS3.AUTO_CONTENT_TYPE,
                metadata: function (request, file, cb) {
                    console.log(file.fieldname);
                    cb(null, { fieldName: file.fieldname });
                },
                key: function (request, file, cb) {
                    cb(null, folderPath + '/' + Date.now().toString() + path.extname(file.originalname));
                }
            });

            var upload = multer({
                storage: storage,
                limits: self.limits,
                fileFilter: function (request, file, callback) {
                    var response = null;
                    filters.forEach(function (filter, index) {
                        if (response == null || (response.error != true)) {
                            response = self.filters[filter](file, callback);
                        }
                    });

                    (response.error != true) ? callback(null, true) : callback(response.msg, null);
                }
            }).single(fieldName);

            upload(request, response, callback);
        } catch (e) {
            error(e, response);
        }
    },
    //delete existing file from aws
    deleteFiles: function (keys, callback) {
        var s3 = new aws.S3();
        s3.deleteObjects({
            Bucket: self.bucket,
            Delete: {
                Objects: keys
            }
        }, callback);
    },
    //clone s3 folder
    cloneS3Folder: function function_name(fromBucket, fromPath, toBucket, toPath, cb) {
        amazonCopier.copy($AMAZON_CREDENTIALS_FILE_PATH, {
            from: {
                BUCKET: fromBucket,
                path: fromPath
            },
            to: {
                BUCKET: toBucket,
                path: toPath
            },
            debug: false
        })
            .then(function () {
                cb(null, true);
            }, function (err) {
                cb(err, null);
                console.log('Error: ' + err);
            });
    },
    //upload files on local (either images or documents type file)
    uploadFilesLocalWithId: function (fieldName, folderName, subFolderName, id, request, response, filters, callback) {
        try {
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
                    dir = root + '/' + folderName + '/original/' + subFolderName + '/' + id + '/';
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
                },
                limits: self.limits
            });

            var upload = multer({
                storage: storage,
                fileFilter: function (request, file, callback) {
                    var response = null;
                    filters.forEach(function (filter, index) {
                        if (response == null || (response.error != true)) {
                            response = self.filters[filter](file, callback);
                        }
                    });

                    (!response || (response && response.error != true)) ? callback(null, true) : callback(response.msg, null);
                }
            }).any();

            upload(request, response, callback);
        } catch (e) {
            error(e, response);
        }
    },
    //upload files on local (either images or documents type file)
    uploadFilesLocal: function (fieldName, folderName, subFolderName, request, response, filters, callback) {
        try {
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
                },
                limits: self.limits
            });

            var upload = multer({
                storage: storage,
                fileFilter: function (request, file, callback) {
                    var response = null;
                    filters.forEach(function (filter, index) {
                        if (response == null || (response.error != true)) {
                            response = self.filters[filter](file, callback);
                        }
                    });

                    (!response || (response && response.error != true)) ? callback(null, true) : callback(response.msg, null);
                }
            }).any();

            upload(request, response, callback);
        } catch (e) {
            error(e, response);
        }
    },
    uploadFilesLocalWithoutRename: function (fieldName, folderName, subFolderName, request, response, filters, callback) {
        try {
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
                    var convFileName = file.originalname;
                    callback(null, convFileName);
                },
                limits: self.limits
            });

            var upload = multer({
                storage: storage,
                fileFilter: function (request, file, callback) {
                    var response = null;
                    filters.forEach(function (filter, index) {
                        if (response == null || (response.error != true)) {
                            response = self.filters[filter](file, callback);
                        }
                    });

                    (!response || (response && response.error != true)) ? callback(null, true) : callback(response.msg, null);
                }
            }).any();

            upload(request, response, callback);
        } catch (e) {
            error(e, response);
        }
    },
    // uploadFilesLocalV: function (fieldName, folderName, subFolderName, request, response, filters, callback) {
    //     try {
    //         var storage = multer.diskStorage({
    //             destination: function (request, file, callback) {
    //                 var root = './uploads';
    //                 if (!fs.existsSync(root)) {
    //                     fs.mkdirSync(root);
    //                 }
    //                 var dir = root + '/' + folderName + '/';
    //                 if (!fs.existsSync(dir)) {
    //                     fs.mkdirSync(dir);
    //                 }
    //                 dir = root + '/' + folderName + '/original/';
    //                 if (!fs.existsSync(dir)) {
    //                     fs.mkdirSync(dir);
    //                 }
    //                 dir = root + '/' + folderName + '/original/' + subFolderName + '/';
    //                 if (!fs.existsSync(dir)) {
    //                     fs.mkdirSync(dir);
    //                 }
    //                 callback(null, dir);
    //             },
    //             filename: function (req, file, callback) {
    //                 // var convFileName = Date.now() + randomstring.generate({ length: 4, charset: 'alphabetic' }) + path.extname(file.originalname);
    //                 // if (file.originalname.toLowerCase().indexOf(process.env.BULK_DEFAULT_IMAGE_NAME) != -1) {
    //                 //     convFileName = Date.now() + randomstring.generate({ length: 4, charset: 'alphabetic' }) + 'default' + path.extname(file.originalname);
    //                 // }
    //                 var convFileName = "test.mp4";
    //                 callback(null, convFileName);
    //             },
    //             limits: self.limits
    //         });

    //         var upload = multer({
    //             storage: storage,
    //             fileFilter: function (request, file, callback) {
    //                 var response = null;
    //                 filters.forEach(function (filter, index) {
    //                     if (response == null || (response.error != true)) {
    //                         response = self.filters[filter](file, callback);
    //                     }
    //                 });

    //                 (!response || (response &&  response.error != true)) ? callback(null, true) : callback(response.msg, null);
    //             }
    //         }).any();
    //         upload(request, response, callback); 
    //     } catch (e) {
    //         error(e, response);
    //      }
    // },
    /** 
     * @description: Function for saving videos and images in their respective folder
     * @param: { videoFolder, imagesFolder, subFolderName, request, response, filters, callback }
     */
    uploadVideosAndImagesLocal: function (videoFolder, imagesFolder, subFolderName, request, response, filters, callback) {
        try {
            var storage = multer.diskStorage({
                destination: function (request, file, callback) {
                    var rootFolder = './uploads';
                    if (!fs.existsSync(rootFolder)) {
                        fs.mkdirSync(rootFolder);
                    }
                    var dir = rootFolder + '/' + videoFolder + '/';
                    if (!fs.existsSync(dir)) {
                        fs.mkdirSync(dir);
                    }
                    dir = rootFolder + '/' + imagesFolder + '/';
                    if (!fs.existsSync(dir)) {
                        fs.mkdirSync(dir);
                    }
                    dir = rootFolder + '/' + imagesFolder + '/original/';
                    if (!fs.existsSync(dir)) {
                        fs.mkdirSync(dir);
                    }

                    if (file.fieldname == 'gallery') {
                        dir = rootFolder + '/' + imagesFolder + '/original/' + subFolderName + '/';
                    } else if (file.fieldname == 'videos') {
                        dir = rootFolder + '/' + videoFolder + '/' + subFolderName + '/';
                    }

                    if (!fs.existsSync(dir)) {
                        fs.mkdirSync(dir);
                    }

                    callback(null, dir);
                },
                filename: function (req, file, callback) {
                    var ext = mime.extension(file.mimetype);
                    if (file.fieldname == 'gallery') {
                        var fileName = Date.now() + randomstring.generate({ length: 4, charset: 'alphabetic' }) + path.extname(file.originalname);
                        if (file.originalname.toLowerCase().indexOf(process.env.BULK_DEFAULT_IMAGE_NAME) != -1) {
                            fileName = Date.now() + randomstring.generate({ length: 4, charset: 'alphabetic' }) + 'default' + path.extname(file.originalname);
                        }
                        callback(null, fileName);
                    } else if (file.fieldname == 'videos') {
                        callback(null, Date.now() + randomstring.generate({ length: 4, charset: 'alphabetic' }) + path.extname(file.originalname));
                    }
                },
                limits: self.limits
            });

            var upload = multer({
                storage: storage,
                fileFilter: function (request, file, callback) {
                    var response = null;
                    filters.forEach(function (filter, index) {
                        if (response == null || (response.error != true)) {
                            response = self.filters[filter](file, callback);
                        }
                    });

                    (response.error != true) ? callback(null, true) : callback(response.msg, null);
                }
            }).any();

            upload(request, response, callback);
        } catch (e) {
            error(e, response);
        }
    },
    //upload any types of files on local  by applying filters and put the files into the respective directory
    uploadImagesDocsLocal: function (docs, gallery, docsFolder, imagesFolder, subFolderName, request, response, filters, callback) {
        try {
            var storage = multer.diskStorage({
                destination: function (request, file, callback) {
                    var rootFolder = './uploads';
                    if (!fs.existsSync(rootFolder)) {
                        fs.mkdirSync(rootFolder);
                    }
                    var dir = rootFolder + '/' + docsFolder + '/';
                    if (!fs.existsSync(dir)) {
                        fs.mkdirSync(dir);
                    }
                    dir = rootFolder + '/' + imagesFolder + '/';
                    if (!fs.existsSync(dir)) {
                        fs.mkdirSync(dir);
                    }
                    dir = rootFolder + '/' + imagesFolder + '/original/';
                    if (!fs.existsSync(dir)) {
                        fs.mkdirSync(dir);
                    }
                    var ext = mime.extension(file.mimetype);
                    //check docs and images extensions and put the files into the respective directory
                    if (self.extensions.indexOf(ext) !== -1) {
                        dir = rootFolder + '/' + imagesFolder + '/original/' + subFolderName + '/';
                    } else if (self.docExtensions.indexOf(ext) !== -1) {
                        dir = rootFolder + '/' + docsFolder + '/' + subFolderName + '/';
                    }

                    if (!fs.existsSync(dir)) {
                        fs.mkdirSync(dir);
                    }

                    callback(null, dir);
                },
                filename: function (req, file, callback) {
                    var ext = mime.extension(file.mimetype);
                    if (self.extensions.indexOf(ext) !== -1) {
                        var convFileName = Date.now() + randomstring.generate({ length: 4, charset: 'alphabetic' }) + '.jpg';
                        if (file.originalname.toLowerCase().indexOf(process.env.BULK_DEFAULT_IMAGE_NAME) != -1) {
                            convFileName = Date.now() + randomstring.generate({ length: 4, charset: 'alphabetic' }) + 'default' + '.jpg';
                        }
                        callback(null, convFileName);
                    } else if (self.docExtensions.indexOf(ext) !== -1) {
                        callback(null, Date.now() + randomstring.generate({ length: 4, charset: 'alphabetic' }) + '.' + mime.extension(file.mimetype));
                    }
                },
                limits: self.limits
            });

            var upload = multer({
                storage: storage,
                fileFilter: function (request, file, callback) {
                    var response = null;
                    filters.forEach(function (filter, index) {
                        if (response == null || (response.error != true)) {
                            response = self.filters[filter](file, callback);
                        }
                    });

                    (response.error != true) ? callback(null, true) : callback(response.msg, null);
                }
            }).any();

            upload(request, response, callback);
        } catch (e) {
            error(e, response);
        }
    },
    uploadFilesLocalWithoutRename: function (fieldName, folderName, subFolderName, request, response, filters, callback) {
        try {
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
                    var convFileName = file.originalname;
                    callback(null, convFileName);
                },
                limits: self.limits
            });

            var upload = multer({
                storage: storage,
                fileFilter: function (request, file, callback) {
                    var response = null;
                    filters.forEach(function (filter, index) {
                        if (response == null || (response.error != true)) {
                            response = self.filters[filter](file, callback);
                        }
                    });

                    (!response || (response && response.error != true)) ? callback(null, true) : callback(response.msg, null);
                }
            }).any();

            upload(request, response, callback);
        } catch (e) {
            error(e, response);
        }
    },
    thumbNailImageSingle: function (localFolderName, subFolderName, Rwidth, Rheight, id, imageToUpload, callback) {
        var localFolderPath = './uploads/' + localFolderName + '/original/' + id + '/';
        var resizeFolderPath = './uploads/' + localFolderName + '/' + subFolderName + '/' + id + '/';

        var dir = './uploads';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName + '/' + subFolderName;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName + '/' + subFolderName + '/' + id;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        if (fs.existsSync(localFolderPath)) {
            var ext = path.extname(imageToUpload.filename).toLowerCase();
            imgExts = ['.png', '.jpg', '.jpeg', '.tif'];
            if (imgExts.indexOf(ext) !== -1) {
                // var dimensions = sizeOf(localFolderPath + imageToUpload.filename);
                // var width = dimensions.width;
                // var height = parseInt((dimensions.width * Rheight) / Rwidth);
                gm(localFolderPath + imageToUpload.filename).resizeExact(Rwidth, Rheight).noProfile().write(resizeFolderPath + imageToUpload.filename, function (err) {
                    if (!err) {
                        //after resizing, compress all images into the webp & jpg
                        self.webpConverterSingle(localFolderName, subFolderName, id, imageToUpload, function (err) {

                            return callback(err);
                        });

                    } else {
                        err == true ? logger.loggerError({
                            errType: 'GM Error',
                            error: err,
                            generatedOn: Date.now()
                        }, () => { }) : null;
                        if (fs.existsSync(localFolderPath + imageToUpload.filename)) {
                            fs.unlinkSync(localFolderPath + imageToUpload.filename);
                        }
                        return callback(err);
                    }
                });
            } else {
                return callback(null);
            }
        } else {
            return callback(null);
        }
    },
    /**
     * @description: image resizing
     * @param: { localFolderName, subFolderName, Rwidth, Rheight, id, imageToUpload, callback }
     */
    resizeImageSingle: function (localFolderName, subFolderName, Rwidth, Rheight, id, imageToUpload, callback) {
        var localFolderPath = './uploads/' + localFolderName + '/original/' + id + '/';
        var resizeFolderPath = './uploads/' + localFolderName + '/' + subFolderName + '/' + id + '/';

        var dir = './uploads';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName + '/' + subFolderName;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName + '/' + subFolderName + '/' + id;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        if (fs.existsSync(localFolderPath)) {
            var ext = path.extname(imageToUpload.filename).toLowerCase();
            imgExts = ['.png', '.jpg', '.jpeg', '.tif'];
            if (imgExts.indexOf(ext) !== -1) {
                var dimensions = sizeOf(localFolderPath + imageToUpload.filename);
                var width = dimensions.width;
                var height = parseInt((dimensions.width * Rheight) / Rwidth);
                gm(localFolderPath + imageToUpload.filename).resizeExact(width, height).noProfile().write(resizeFolderPath + imageToUpload.filename, function (err) {
                    if (!err) {
                        //after resizing, compress all images into the webp & jpg
                        self.webpConverterSingle(localFolderName, subFolderName, id, imageToUpload, function (err) {

                            return callback(err);
                        });

                    } else {
                        err == true ? logger.loggerError({
                            errType: 'GM Error',
                            error: err,
                            generatedOn: Date.now()
                        }, () => { }) : null;
                        if (fs.existsSync(localFolderPath + imageToUpload.filename)) {
                            fs.unlinkSync(localFolderPath + imageToUpload.filename);
                        }
                        return callback(err);
                    }
                });
            } else {
                return callback(null);
            }
        } else {
            return callback(null);
        }
    },
    //thumb nail
    thumbNailPhotoComponentImage: function (localFolderName, subFolderName,setname, Rwidth, Rheight, callback) {
        var localFolderPath = './uploads/' + localFolderName + '/original/' + subFolderName + '/';
        var resizeFolderPath = './uploads/' + localFolderName + '/' + subFolderName + '/'+setname+'/';

        var dir = './uploads';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName + '/' + subFolderName;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName + '/' + subFolderName + '/' +setname;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        var countResizedFiles = 0;
        if (fs.existsSync(localFolderPath)) {
            var totalFiles = fs.readdirSync(localFolderPath);
            var total = totalFiles.length;
            totalFiles.forEach(function (file) {
                var ext = path.extname(file);
                imgExts = ['.png', '.PNG', '.jpg', '.jpeg', '.JPEG', '.JPG', '.tif'];
                if (imgExts.indexOf(ext) !== -1) {
                    // var dimensions = sizeOf(localFolderPath + file);
                    // var width = dimensions.width;
                    // var height = parseInt((dimensions.width * Rheight) / Rwidth);
                    gm(localFolderPath + file).resizeExact(Rwidth, Rheight).noProfile().write(resizeFolderPath + file, function (err) {
                        
                        if (!err) {
                            countResizedFiles++;
                            if (total == countResizedFiles) {
                                //after resizing, compress all images into the webp & jpg
                                self.webpPhotoComponentConverter(localFolderName, subFolderName, setname, function (err) {
                                    return callback(err);
                                });
                            }
                        } else {
                            err == true ? logger.loggerError({
                                errType: 'GM Error',
                                error: err,
                                generatedOn: Date.now()
                            }, () => { }) : null;
                            if (fs.existsSync(localFolderPath + file)) {
                                fs.unlinkSync(localFolderPath + file);
                            }
                            return callback(err);
                        }
                    });
                }
            });
        } else {
            return callback(null);
        }
    },
    //thumb nail
    thumbNailImage: function (localFolderName, subFolderName, Rwidth, Rheight, id, callback) {
        var localFolderPath = './uploads/' + localFolderName + '/original/' + id + '/';
        var resizeFolderPath = './uploads/' + localFolderName + '/' + subFolderName + '/' + id + '/';

        var dir = './uploads';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName + '/' + subFolderName;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName + '/' + subFolderName + '/' + id;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        var countResizedFiles = 0;
        if (fs.existsSync(localFolderPath)) {
            var totalFiles = fs.readdirSync(localFolderPath);
            var total = totalFiles.length;
            totalFiles.forEach(function (file) {
                var ext = path.extname(file);
                imgExts = ['.png', '.PNG', '.jpg', '.jpeg', '.JPEG', '.JPG', '.tif'];
                if (imgExts.indexOf(ext) !== -1) {
                    // var dimensions = sizeOf(localFolderPath + file);
                    // var width = dimensions.width;
                    // var height = parseInt((dimensions.width * Rheight) / Rwidth);
                    gm(localFolderPath + file).resizeExact(Rwidth, Rheight).noProfile().write(resizeFolderPath + file, function (err) {
                        if (!err) {
                            countResizedFiles++;
                            if (total == countResizedFiles) {
                                //after resizing, compress all images into the webp & jpg
                                self.webpConverter(localFolderName, subFolderName, id, function (err) {
                                    return callback(err);
                                });
                            }
                        } else {
                            err == true ? logger.loggerError({
                                errType: 'GM Error',
                                error: err,
                                generatedOn: Date.now()
                            }, () => { }) : null;
                            if (fs.existsSync(localFolderPath + file)) {
                                fs.unlinkSync(localFolderPath + file);
                            }
                            return callback(err);
                        }
                    });
                }
            });
        } else {
            return callback(null);
        }
    },

    //image resizing
    resizePhotoComponentImage: function (localFolderName, subFolderName, setname,Rwidth, Rheight, callback) {
        var localFolderPath = './uploads/' + localFolderName + '/original/'+ subFolderName + '/';
        var resizeFolderPath = './uploads/' + localFolderName + '/' + subFolderName + '/' + setname +'/';

        var dir = './uploads';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName + '/' + subFolderName;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName + '/' + subFolderName + '/' +setname;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        var countResizedFiles = 0;
        if (fs.existsSync(localFolderPath)) {
            var totalFiles = fs.readdirSync(localFolderPath);
            var total = totalFiles.length;
            totalFiles.forEach(function (file) {
                var ext = path.extname(file);
                imgExts = ['.png', '.PNG', '.jpg', '.jpeg', '.JPEG', '.JPG', '.tif'];
                if (imgExts.indexOf(ext) !== -1) {
                    var dimensions = sizeOf(localFolderPath + file);
                    var width = dimensions.width;
                    var height = parseInt((dimensions.width * Rheight) / Rwidth);

                    if(dimensions.height > dimensions.width){
                        gm(localFolderPath + file).resizeExact(dimensions.width,dimensions.height).noProfile().write(resizeFolderPath + file, function (err) {
                            
                            if (!err) {
                                countResizedFiles++;
                                if (total == countResizedFiles) {
                                    //after resizing, compress all images into the webp & jpg
                                    self.webpPhotoComponentConverter(localFolderName, subFolderName,setname, function (err) {
                                        return callback(err);
                                    });
                                }
                            } else {
                                err == true ? logger.loggerError({
                                    errType: 'GM Error',
                                    error: err,
                                    generatedOn: Date.now()
                                }, () => { }) : null;
                                if (fs.existsSync(localFolderPath + file)) {
                                    fs.unlinkSync(localFolderPath + file);
                                }
                                return callback(err);
                            }
                        });
                    }else{
                        gm(localFolderPath + file).resizeExact(width,height).noProfile().write(resizeFolderPath + file, function (err) {

                            if (!err) {
                                countResizedFiles++;
                                if (total == countResizedFiles) {
                                    //after resizing, compress all images into the webp & jpg
                                    self.webpPhotoComponentConverter(localFolderName, subFolderName,setname, function (err) {
                                        return callback(err);
                                    });
                                }
                            } else {
                                err == true ? logger.loggerError({
                                    errType: 'GM Error',
                                    error: err,
                                    generatedOn: Date.now()
                                }, () => { }) : null;
                                if (fs.existsSync(localFolderPath + file)) {
                                    fs.unlinkSync(localFolderPath + file);
                                }
                                return callback(err);
                            }
                        });
                    }
                }
            });
        } else {
            return callback(null);
        }
    },
    //image resizing
    resizeImage: function (localFolderName, subFolderName, Rwidth, Rheight, id, callback) {
        var localFolderPath = './uploads/' + localFolderName + '/original/' + id + '/';
        var resizeFolderPath = './uploads/' + localFolderName + '/' + subFolderName + '/' + id + '/';

        var dir = './uploads';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName + '/' + subFolderName;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName + '/' + subFolderName + '/' + id;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        var countResizedFiles = 0;
        if (fs.existsSync(localFolderPath)) {
            var totalFiles = fs.readdirSync(localFolderPath);
            var total = totalFiles.length;
            totalFiles.forEach(function (file) {
                var ext = path.extname(file);
                imgExts = ['.png', '.PNG', '.jpg', '.jpeg', '.JPEG', '.JPG', '.tif'];
                if (imgExts.indexOf(ext) !== -1) {
                    var dimensions = sizeOf(localFolderPath + file);
                    var width = dimensions.width;
                    var height = parseInt((dimensions.width * Rheight) / Rwidth);
                    gm(localFolderPath + file).resizeExact(width, height).noProfile().write(resizeFolderPath + file, function (err) {
                        if (!err) {
                            countResizedFiles++;
                            if (total == countResizedFiles) {
                                //after resizing, compress all images into the webp & jpg
                                self.webpConverter(localFolderName, subFolderName, id, function (err) {
                                    return callback(err);
                                });
                            }
                        } else {
                            err == true ? logger.loggerError({
                                errType: 'GM Error',
                                error: err,
                                generatedOn: Date.now()
                            }, () => { }) : null;
                            if (fs.existsSync(localFolderPath + file)) {
                                fs.unlinkSync(localFolderPath + file);
                            }
                            return callback(err);
                        }
                    });
                }
            });
        } else {
            return callback(null);
        }
    },
    //bulk thumb image
    bulkThumbImage: function (localFolderName, zipFolderName, LoanNumberFolderName, ratioFolderName, Rwidth, Rheight, id, request, response, errorHandler, callback) {
        try {
            var localFolderPath = './uploads/' + localFolderName + '/' + zipFolderName + '/' + LoanNumberFolderName + '/';
            var resizeFolderPath = './uploads/' + localFolderName + '/' + ratioFolderName + '/' + id + '/';

            var dir = './uploads';
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir);
            }
            dir = './uploads/' + localFolderName;
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir);
            }
            dir = './uploads/' + localFolderName + '/' + ratioFolderName;
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir);
            }
            dir = './uploads/' + localFolderName + '/' + ratioFolderName + '/' + id;
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir);
            }
            var countResizedFiles = 0;
            if (fs.existsSync(localFolderPath)) {
                var totalFiles = fs.readdirSync(localFolderPath);
                var total = totalFiles.length;
                totalFiles.forEach(function (file) {
                    var ext = path.extname(file);
                    imgExts = ['.png', '.jpg', '.jpeg', '.tif'];
                    if (imgExts.indexOf(ext) !== -1) {
                        // var dimensions = sizeOf(localFolderPath + file);
                        // var width = dimensions.width;
                        // var height = parseInt((dimensions.width * Rheight) / Rwidth);
                        gm(localFolderPath + file).resizeExact(Rwidth, Rheight).noProfile().write(resizeFolderPath + file, function (err) {
                            if (!err) {
                                countResizedFiles++;
                                if (total == countResizedFiles) {
                                    //after resizing, compress all images into the webp & jpg
                                    self.bulkWebpConverter(localFolderName, zipFolderName, LoanNumberFolderName, ratioFolderName, id, request, response, errorHandler, function (err) {
                                        return callback(null);
                                    });
                                }
                            } else {
                                if (fs.existsSync(localFolderPath + file)) {
                                    fs.unlinkSync(localFolderPath + file);
                                }
                                return callback(err);
                            }
                        });
                    }
                });
            } else {
                return callback(null);
            }
        } catch (e) {
            errorHandler(e, response);
        }
    },
    //bulk image resizing
    bulkResizeImage: function (localFolderName, zipFolderName, LoanNumberFolderName, ratioFolderName, Rwidth, Rheight, id, request, response, errorHandler, callback) {
        try {
            var localFolderPath = './uploads/' + localFolderName + '/' + zipFolderName + '/' + LoanNumberFolderName + '/';
            var resizeFolderPath = './uploads/' + localFolderName + '/' + ratioFolderName + '/' + id + '/';

            var dir = './uploads';
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir);
            }
            dir = './uploads/' + localFolderName;
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir);
            }
            dir = './uploads/' + localFolderName + '/' + ratioFolderName;
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir);
            }
            dir = './uploads/' + localFolderName + '/' + ratioFolderName + '/' + id;
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir);
            }
            var countResizedFiles = 0;
            if (fs.existsSync(localFolderPath)) {
                var totalFiles = fs.readdirSync(localFolderPath);
                var total = totalFiles.length;
                totalFiles.forEach(function (file) {
                    var ext = path.extname(file);
                    imgExts = ['.png', '.jpg', '.jpeg', '.tif'];
                    if (imgExts.indexOf(ext) !== -1) {
                        var dimensions = sizeOf(localFolderPath + file);
                        var width = dimensions.width;
                        var height = parseInt((dimensions.width * Rheight) / Rwidth);
                        gm(localFolderPath + file).resizeExact(width, height).noProfile().write(resizeFolderPath + file, function (err) {
                            if (!err) {
                                countResizedFiles++;
                                if (total == countResizedFiles) {
                                    //after resizing, compress all images into the webp & jpg
                                    self.bulkWebpConverter(localFolderName, zipFolderName, LoanNumberFolderName, ratioFolderName, id, request, response, errorHandler, function (err) {
                                        return callback(null);
                                    });
                                }
                            } else {
                                if (fs.existsSync(localFolderPath + file)) {
                                    fs.unlinkSync(localFolderPath + file);
                                }
                                return callback(err);
                            }
                        });
                    }
                });
            } else {
                return callback(null);
            }
        } catch (e) {
            errorHandler(e, response);
        }
    },
    //convert image files into the webp & jpg
    bulkWebpConverter: function (localFolderName, zipFolderName, LoanNumberFolderName, subFolderName, id, request, response, errorHandler, callback) {
        try {
            var localFolderPath = './uploads/' + localFolderName + '/' + zipFolderName + '/' + LoanNumberFolderName + '/';
            var convertedFolderPath = './uploads/' + localFolderName + '/' + subFolderName + '_webp' + '/' + id + '/';

            var dir = './uploads';
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir);
            }
            dir = './uploads/' + localFolderName;
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir);
            }
            dir = './uploads/' + localFolderName + '/' + subFolderName + '_webp';
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir);
            }
            dir = './uploads/' + localFolderName + '/' + subFolderName + '_webp' + '/' + id;
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir);
            }
            //calling sharp converter for webp
            self.bulkSharpConverter(localFolderPath, convertedFolderPath, '.webp', request, response, errorHandler, function (err) {
                //calling sharp converter for jpg
                self.bulkSharpConverter(localFolderPath, convertedFolderPath, '.jpg', request, response, errorHandler, function (err) {
                    return callback(null);
                });
            });
        } catch (e) {
            errorHandler(e, response);
        }
    },
    //converting extensions and compressing size of images
    bulkSharpConverter: function (localFolderPath, convertedFolderPath, ext, request, response, errorHandler, callback) {
        try {
            var countConvertedFiles = 0;
            if (fs.existsSync(localFolderPath)) {
                var totalFiles = fs.readdirSync(localFolderPath);
                var total = totalFiles.length;
                totalFiles.forEach(function (file, index) {
                    var fileName = file.split('.')[0];
                    sharp(localFolderPath + file)
                        .toFile(convertedFolderPath + fileName + ext, function (err, info) {
                            if (!err) {
                                countConvertedFiles++;
                                if (total == countConvertedFiles) {
                                    return callback(null);
                                }
                            } else {
                                console.log("Memory usage", process.memoryUsage());
                                if (fs.existsSync(localFolderPath + file)) {
                                    fs.unlinkSync(localFolderPath + file);
                                }
                                return callback(err);
                            }
                        });
                });
            } else {
                return callback(null);
            }
        } catch (e) {
            errorHandler(e, response);
        }
    },
    /**
     * @description: convert image file into the webp & jpg
     * @param: { localFolderName, subFolderName, id, imageToUpload, callback }
     */
    webpConverterSingle: function (localFolderName, subFolderName, id, imageToUpload, callback) {
        var localFolderPath = './uploads/' + localFolderName + '/' + subFolderName + '/' + id + '/';
        var convertedFolderPath = './uploads/' + localFolderName + '/' + subFolderName + '_webp' + '/' + id + '/';

        var dir = './uploads';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName + '/' + subFolderName + '_webp';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName + '/' + subFolderName + '_webp' + '/' + id;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }

        var fileName = imageToUpload.filename.split('.')[0];
        sharp(localFolderPath + imageToUpload.filename).toFile(convertedFolderPath + fileName + '.jpg', function (err, info) {
            if (!err) {
                // return callback(null);
                sharp(localFolderPath + imageToUpload.filename).toFile(convertedFolderPath + fileName + '.webp', function (err, info) {
                    if (!err) {
                        return callback(null);
                    } else {
                        logger.loggerError({
                            errType: 'Sharp Package Error',
                            error: err,
                            generatedOn: Date.now()
                        }, () => { })
                        console.log("Memory usage", process.memoryUsage());
                        if (fs.existsSync(localFolderPath + imageToUpload.filename)) {
                            fs.unlinkSync(localFolderPath + imageToUpload.filename);
                        }
                        return callback(err);
                    }
                });
            } else {
                err == true ? logger.loggerError({
                    errType: 'Sharp Package Error',
                    error: err,
                    generatedOn: Date.now()
                }, () => { }) : null;
                console.log("Memory usage", process.memoryUsage());
                if (fs.existsSync(localFolderPath + imageToUpload.filename)) {
                    fs.unlinkSync(localFolderPath + imageToUpload.filename);
                }
                return callback(err);
            }
        });
    },
    //convert image files into the webp & jpg
    webpPhotoComponentConverter: function (localFolderName, subFolderName, setname,callback) {
        var localFolderPath = './uploads/' + localFolderName + '/' + subFolderName + '/' + setname + '/' ;
        var convertedFolderPath = './uploads/' + localFolderName + '/' + subFolderName + '/' + setname + '_webp/'  ;
        
        var dir = './uploads';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName + '/' + subFolderName;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName + '/' + subFolderName + '/' + setname;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName + '/' + subFolderName + '/' + setname + '_webp';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        
        //calling sharp converter for jpg
        self.sharpConverter(localFolderPath, convertedFolderPath, '.jpg', function (err) {
            if (err) {
                logger.loggerError({
                    errType: 'Sharp Error',
                    error: err,
                    generatedOn: Date.now()
                }, () => { });
                callback(err);
            } else {
                self.sharpConverter(localFolderPath, convertedFolderPath, '.webp', function (err) {
                    if (err) {
                        logger.loggerError({
                            errType: 'Sharp Error',
                            error: err,
                            generatedOn: Date.now()
                        }, () => { });
                        callback(err);
                    } else {
                        return callback(null);
                    }
                });
            }

            //calling sharp converter for webp
            /*self.sharpConverter(localFolderPath, convertedFolderPath, '.webp', function(err) {
                return callback(null);
            });*/
        });
    },
    webpConverterWithoutId: function (localFolderName, subFolderName, callback) {
        var localFolderPath = './uploads/' + localFolderName + '/' + subFolderName + '/' ;
        var convertedFolderPath = './uploads/' + localFolderName + '/' + subFolderName + '_webp' + '/';

        var dir = './uploads';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName + '/' + subFolderName + '_webp';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        //calling sharp converter for jpg
        self.sharpConverter(localFolderPath, convertedFolderPath, '.jpg', function (err) {
            if (err) {
                logger.loggerError({
                    errType: 'Sharp Error',
                    error: err,
                    generatedOn: Date.now()
                }, () => { });
                callback(err);
            } else {
                self.sharpConverter(localFolderPath, convertedFolderPath, '.webp', function (err) {
                    if (err) {
                        logger.loggerError({
                            errType: 'Sharp Error',
                            error: err,
                            generatedOn: Date.now()
                        }, () => { });
                        callback(err);
                    } else {
                        return callback(null);
                    }
                });
            }

            //calling sharp converter for webp
            /*self.sharpConverter(localFolderPath, convertedFolderPath, '.webp', function(err) {
                return callback(null);
            });*/
        });
    },
    //convert image files into the webp & jpg
    webpConverter: function (localFolderName, subFolderName, id, callback) {
        var localFolderPath = './uploads/' + localFolderName + '/' + subFolderName + '/' + id + '/';
        var convertedFolderPath = './uploads/' + localFolderName + '/' + subFolderName + '_webp' + '/' + id + '/';

        var dir = './uploads';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName + '/' + subFolderName + '_webp';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        dir = './uploads/' + localFolderName + '/' + subFolderName + '_webp' + '/' + id;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        //calling sharp converter for jpg
        self.sharpConverter(localFolderPath, convertedFolderPath, '.jpg', function (err) {
            if (err) {
                logger.loggerError({
                    errType: 'Sharp Error',
                    error: err,
                    generatedOn: Date.now()
                }, () => { });
                callback(err);
            } else {
                self.sharpConverter(localFolderPath, convertedFolderPath, '.webp', function (err) {
                    if (err) {
                        logger.loggerError({
                            errType: 'Sharp Error',
                            error: err,
                            generatedOn: Date.now()
                        }, () => { });
                        callback(err);
                    } else {
                        return callback(null);
                    }
                });
            }

            //calling sharp converter for webp
            /*self.sharpConverter(localFolderPath, convertedFolderPath, '.webp', function(err) {
                return callback(null);
            });*/
        });
    },
    //converting extensions and compressing size of images
    sharpConverter: function (localFolderPath, convertedFolderPath, ext, callback) {
        var countConvertedFiles = 0;
        if (fs.existsSync(localFolderPath)) {
            var totalFiles = fs.readdirSync(localFolderPath);
            var total = totalFiles.length;
            totalFiles.forEach(function (file) {
                var fileName = file.split('.')[0];
                sharp(localFolderPath + file)
                    .toFile(convertedFolderPath + fileName + ext, function (err, info) {
                        
                        if (!err) {
                            countConvertedFiles++;
                            if (total == countConvertedFiles) {
                                return callback(null);
                            }
                        } else {
                            err == true ? logger.loggerError({
                                errType: 'Sharp Package Error',
                                error: err,
                                generatedOn: Date.now()
                            }, () => { }) : null;
                            console.log("Memory usage", process.memoryUsage());
                            if (fs.existsSync(localFolderPath + file)) {
                                fs.unlinkSync(localFolderPath + file);
                            }
                            return callback(err);
                        }
                    });
            });
        } else {
            return callback(null);
        }
    },
    /**
     * @description: Function to upload the locally uploaded file on Amazon s3
     * @param: { localFolderName, subFolderName, id, imageToUpload, callback }
     */
    uploadFilesS3Single: function (folderPath, localFolderName, subFolderName, id, imageToUpload, callback) {
        let localFolderPath = './uploads/' + localFolderName + '/' + subFolderName + '/';

        try {
            /* Checking if controller folder exist in defined module or not */
            if (fs.existsSync(localFolderPath)) {
                /*
                 * # Variables for successfully uploaded files and files with errors 
                 */
                let uploadedFiles = [],
                    rejectedFiles = [],
                    imagesToUpload = [];
                var fileName = imageToUpload.filename.split('.')[0];
                imagesToUpload.push(`${fileName}.webp`);
                imagesToUpload.push(`${fileName}.jpg`);
                /* Reading files from the local folder path and uploading to s3 */
                async.forEachSeries(imagesToUpload, function (file, cb) {
                    let key = (id) ? folderPath + "/" + id + "/" + file : folderPath + "/" + file;
                    
                    const fileContent = fs.readFileSync(localFolderPath + file);
                    // Setting up S3 upload parameters
                    const params = {
                        Bucket: self.bucket,
                        Key: key, // File name you want to save as in S3
                        Body: fileContent,
                        ACL: 'public-read'
                    };

                    var exte = file.split(".");
                    if(exte[1] != ""){
                        if(exte[1].toLowerCase() == "pdf"){
                            params.ContentType = 'application/pdf';
                        }else if(exte[1].toLowerCase() == "jpg" || exte[1].toLowerCase() == "png" || exte[1].toLowerCase() == "jpeg" || exte[1].toLowerCase() == "webp"){
                            params.ContentType = 'image/'+exte[1].toLowerCase();
                        }
                    }

                    var s3 = new aws.S3();
                    s3.upload(params, function(err, data) {
                        if (err) {
                            rejectedFiles.push(file);
                            logger.loggerError({
                                errType: 'Error occured while uploading file in S3',
                                error: err,
                                generatedOn: Date.now()
                            }, () => { });
                            self.deleteLocalFiles(localFolderPath, file);
                            // self.returnResultingData(localFolderPath, uploadedFiles, rejectedFiles, localFolderLength, index, callback);
                            cb();
                        }else{
                            uploadedFiles.push(file);
                            self.deleteLocalFiles(localFolderPath, file);
                            // self.returnResultingData(localFolderPath, uploadedFiles, rejectedFiles, localFolderLength, index, callback);
                            cb();
                        }
                        // console.log(`File uploaded successfully. ${data.Location}`);
                    });

                }, function () {
                    callback(false, uploadedFiles, rejectedFiles);
                });

            } else {
                return callback(true);
            }
        } catch (error) {
            logger.loggerError({
                errType: 'Error occured while uploading file in S3',
                error,
                generatedOn: Date.now()
            }, () => { });
            return callback(true);
        }
    },
    /**
     * @description: Function to upload the locally uploaded files on Amazon s3
     * 
     * @param {string} folderPath       - path of the folder with files
     * @param {string} localFolderName  - name of the local folder
     * @param {string} subFolderName    - name of the local folder
     * @param {number} id               - optional
     * 
     * @return {requestCallback} callback- returning (error, uploadedFiles, rejectedFiles)
     */
     uploadFilesS3: function (folderPath, localFolderName, subFolderName, id, callback, noZip = false) {
        let localFolderPath = './uploads/' + localFolderName + '/' + subFolderName + '/';

        try {
            /* Checking if controller folder exist in defined module or not */
            if (fs.existsSync(localFolderPath)) {
                /*
                 * # Variables for successfully uploaded files and files with errors 
                 */
                let uploadedFiles = [],
                    rejectedFiles = [];

                /* Reading files from the local folder path and uploading to s3 */

                async.forEachSeries(fs.readdirSync(localFolderPath), function (file, callback2) {
                    var exte = file.split(".");
                    if(exte[1] == "zip" && noZip){
                        callback2();
                    } else {
                    let key = (id) ? folderPath + "/" + id + "/" + file : folderPath + "/" + file;
                    
                    const fileContent = fs.readFileSync(localFolderPath + file);
                    // Setting up S3 upload parameters
                    const params = {
                        Bucket: self.bucket,
                        Key: key, // File name you want to save as in S3
                        Body: fileContent,
                        ACL: 'public-read'
                    };

                    if(exte[1] != ""){
                        if(exte[1].toLowerCase() == "pdf"){
                            params.ContentType = 'application/pdf';
                        }else if(exte[1].toLowerCase() == "jpg" || exte[1].toLowerCase() == "png" || exte[1].toLowerCase() == "jpeg" || exte[1].toLowerCase() == "webp"){
                            params.ContentType = 'image/'+exte[1].toLowerCase();
                        }else if(exte[1].toLowerCase() == "mp4" ){
                            params.ContentType = 'video/'+exte[1].toLowerCase();

                        }
                    }

                    var s3 = new aws.S3();
                    s3.upload(params, function(err, data) {
                        if (err) {
                            rejectedFiles.push(file);
                            logger.loggerError({
                                errType: 'Error occured while uploading file in S3',
                                error: err,
                                generatedOn: Date.now()
                            }, () => { });
                            self.deleteLocalFiles(localFolderPath, file);
                            // self.returnResultingData(localFolderPath, uploadedFiles, rejectedFiles, localFolderLength, index, callback);
                            callback2();
                        }else{
                            uploadedFiles.push(file);
                            self.deleteLocalFiles(localFolderPath, file);
                            // self.returnResultingData(localFolderPath, uploadedFiles, rejectedFiles, localFolderLength, index, callback);
                            callback2();
                        }
                        // console.log(`File uploaded successfully. ${data.Location}`);
                    });
                }

                }, function () {
                    /* Finished the second series, now we mark the iteration of first series done */
                    self.returnResultingData(localFolderPath, uploadedFiles, rejectedFiles, callback);
                });
                // fs.readdirSync(localFolderPath).forEach(function (file, index) {

                // });
            } else {
                return callback(true);
            }
        } catch (error) {
            logger.loggerError({
                errType: 'Error occured while uploading file in S3',
                error,
                generatedOn: Date.now()
            }, () => { });
            return callback(true);
        }
    },

    uploadFilesS3ByaccessControl: function (folderPath, localFolderName, subFolderName, accessType,callback) {
        let localFolderPath = './uploads/' + localFolderName + '/' + subFolderName + '/';
        
        try {
            /* Checking if controller folder exist in defined module or not */
            if (fs.existsSync(localFolderPath)) {
                /*
                 * # Variables for successfully uploaded files and files with errors 
                 */
                let uploadedFiles = [],
                    rejectedFiles = [];

                /* Reading files from the local folder path and uploading to s3 */
                async.forEachSeries(fs.readdirSync(localFolderPath), function (file, callback2) {
                    let key = folderPath + "/" + file;
                    
                    const fileContent = fs.readFileSync(localFolderPath + file);
                    // Setting up S3 upload parameters
                    const params = {
                        Bucket: self.bucket,
                        Key: key, // File name you want to save as in S3
                        Body: fileContent,
                        ACL: 'public-read'
                    };

                    var exte = file.split(".");
                    if(exte[1] != ""){
                        if(exte[1].toLowerCase() == "pdf"){
                            params.ContentType = 'application/pdf';
                        }else if(exte[1].toLowerCase() == "jpg" || exte[1].toLowerCase() == "png" || exte[1].toLowerCase() == "jpeg" || exte[1].toLowerCase() == "webp"){
                            params.ContentType = 'image/'+exte[1].toLowerCase();
                        }
                    }

                    var s3 = new aws.S3();
                    s3.upload(params, function(err, data) {
                        if (err) {
                            rejectedFiles.push(file);
                            logger.loggerError({
                                errType: 'Error occured while uploading file in S3',
                                error: err,
                                generatedOn: Date.now()
                            }, () => { });
                            self.deleteLocalFiles(localFolderPath, file);
                            // self.returnResultingData(localFolderPath, uploadedFiles, rejectedFiles, localFolderLength, index, callback);
                            callback2();
                        }else{
                            uploadedFiles.push(file);
                            self.deleteLocalFiles(localFolderPath, file);
                            // self.returnResultingData(localFolderPath, uploadedFiles, rejectedFiles, localFolderLength, index, callback);
                            callback2();
                        }
                        // console.log(`File uploaded successfully. ${data.Location}`);
                    });

                }, function () {
                    /* Finished the second series, now we mark the iteration of first series done */
                    self.returnResultingData(localFolderPath, uploadedFiles, rejectedFiles, callback);
                });
                // fs.readdirSync(localFolderPath).forEach(function (file, index) {

                // });
            } else {
                return callback(true);
            }
        } catch (error) {
            logger.loggerError({
                errType: 'Error occured while uploading file in S3',
                error,
                generatedOn: Date.now()
            }, () => { });
            return callback(true);
        }
    },

    /**
     * @description: Function to upload the locally uploaded files on Amazon s3
     * 
     * @param {string} folderPath       - path of the folder with files
     * @param {string} localFolderName  - name of the local folder
     * @param {string} subFolderName    - name of the local folder
     * @param {number} id               - optional
     * 
     * @return {requestCallback} callback- returning (error, uploadedFiles, rejectedFiles)
     */
    uploadFilesS3WithoutDeleteLocalFolder: function (folderPath, localFolderName, subFolderName, id, callback) {
        let localFolderPath = './uploads/' + localFolderName + '/' + subFolderName + '/';

        try {
            /* Checking if controller folder exist in defined module or not */
            if (fs.existsSync(localFolderPath)) {
                /*
                 * # Variables for successfully uploaded files and files with errors 
                 */
                let uploadedFiles = [],
                    rejectedFiles = [];

                /* Reading files from the local folder path and uploading to s3 */
                async.forEachSeries(fs.readdirSync(localFolderPath), function (file, callback2) {
                    let key = (id) ? folderPath + "/" + id + "/" + file : folderPath + "/" + file;
                    
                    const fileContent = fs.readFileSync(localFolderPath + file);
                    // Setting up S3 upload parameters
                    const params = {
                        Bucket: self.bucket,
                        Key: key, // File name you want to save as in S3
                        Body: fileContent,
                        ACL: 'public-read'
                    };

                    var exte = file.split(".");
                    if(exte[1] != ""){
                        if(exte[1].toLowerCase() == "pdf"){
                            params.ContentType = 'application/pdf';
                        }else if(exte[1].toLowerCase() == "jpg" || exte[1].toLowerCase() == "png" || exte[1].toLowerCase() == "jpeg" || exte[1].toLowerCase() == "webp"){
                            params.ContentType = 'image/'+exte[1].toLowerCase();
                        }
                    }

                    var s3 = new aws.S3();
                    s3.upload(params, function(err, data) {
                        if (err) {
                            rejectedFiles.push(file);
                            logger.loggerError({
                                errType: 'Error occured while uploading file in S3',
                                error: err,
                                generatedOn: Date.now()
                            }, () => { });
                            // self.deleteLocalFiles(localFolderPath, file);
                            // self.returnResultingData(localFolderPath, uploadedFiles, rejectedFiles, localFolderLength, index, callback);
                            callback2();
                        }else{
                            uploadedFiles.push(file);
                            // self.deleteLocalFiles(localFolderPath, file);
                            // self.returnResultingData(localFolderPath, uploadedFiles, rejectedFiles, localFolderLength, index, callback);
                            callback2();
                        }
                        // console.log(`File uploaded successfully. ${data.Location}`);
                    });

                }, function () {
                    /* Finished the second series, now we mark the iteration of first series done */
                    self.returnResultingDataWithoutDelete(localFolderPath, uploadedFiles, rejectedFiles, callback);
                });
                // fs.readdirSync(localFolderPath).forEach(function (file, index) {

                // });
            } else {
                return callback(true);
            }
        } catch (error) {
            logger.loggerError({
                errType: 'Error occured while uploading file in S3',
                error,
                generatedOn: Date.now()
            }, () => { });
            return callback(true);
        }
    },



    /**
     * @description: Returning the final output if all the files are iterated
     * 
     * @param {string} localFolderPath  - path of the folder with files
     * @param {Array} uploadedFiles     - array of the uploaded files
     * @param {Array} rejectedFiles     - array of rejected files with error
     * 
     * @return {requestCallback} callback- returning (error, uploadedFiles, rejectedFiles)
     */
    returnResultingData: function (localFolderPath, uploadedFiles, rejectedFiles, callback) {
        fs.readdir(localFolderPath, function (err, files) {
            if (files && files.length == 0) {
                if (fs.existsSync(localFolderPath)) fs.rmdirSync(localFolderPath);
                return callback(null, uploadedFiles, rejectedFiles);
            }
        });
    },

    /**
     * @description: Returning the final output if all the files are iterated
     * 
     * @param {string} localFolderPath  - path of the folder with files
     * @param {Array} uploadedFiles     - array of the uploaded files
     * @param {Array} rejectedFiles     - array of rejected files with error
     * 
     * @return {requestCallback} callback- returning (error, uploadedFiles, rejectedFiles)
     */
    returnResultingDataWithoutDelete: function (localFolderPath, uploadedFiles, rejectedFiles, callback) {
        fs.readdir(localFolderPath, function (err, files) {
            if (files && files.length == 0) {
                if (fs.existsSync(localFolderPath)) fs.rmdirSync(localFolderPath);
                return callback(null, uploadedFiles, rejectedFiles);
            } else {
                return callback(null, uploadedFiles, rejectedFiles);
            }
        });
    },
    /**
     * @description: Delete uploaded file from local
     * 
     * @param {string} localFolderPath  - path of the folder with files
     * @param {string} file             - name of the file to be deleted
     */
    deleteLocalFiles: function (localFolderPath, file) {

        if (fs.existsSync(localFolderPath + file)) {
            fs.unlinkSync(localFolderPath + file);
        }
    },
    /**
    * @description: Function To Delete all files from Given S3 Folder
    * 
    * @param {string} folderPath  - path of the given folder with files
    */
    deleteS3Folder: function (folderPath, callback) {

        var params = {
            Bucket: self.bucket,
            Prefix: folderPath
        };
        var s3 = new aws.S3();
        s3.listObjects(params, function (err, data) {
            if (err) return callback(err);

            if (data.Contents.length == 0) return callback(false, data);


            params = { Bucket: self.bucket };
            params.Delete = { Objects: [] };

            data.Contents.forEach(function (content) {
                params.Delete.Objects.push({ Key: content.Key });
            });

            s3.deleteObjects(params, function (err, data) {
                if (err) return callback(err);
                // if (data.Contents.length == 1000) emptyBucket(self.bucket, callback);
                callback(false, data);
            });
        });
    },
    getListOfS3Files: function (folderPath, marker, initial,callback) {
        if(initial){
            initial = false;
            allKeys = [];
        }
        var params = {
            Bucket: self.bucket,
            Prefix: folderPath
        };
        if (marker) {
            params.ContinuationToken = marker;
        }
        var s3 = new aws.S3();
        s3.listObjectsV2(params, function (err, data) {
            if (err) return callback(err);
            if (data.Contents.length == 0) return callback(false, allKeys);
            else {
                var contents = data.Contents;
                contents.forEach(function (content) {
                    allKeys.push(content.Key);
                });
                if (data.IsTruncated) {
                    self.getListOfS3Files(folderPath, data.NextContinuationToken, initial,callback);
                } else {
                    return callback(false, allKeys);
                }
            }

        })
    },
    downloadFileFromS3: function (key, callback) {
        var param = {
            Bucket: self.bucket,
            Key: key
        };
        var s3 = new aws.S3();
        s3.getObject(param, function (err, data) {
            if (err) {
                return callback(err);
            } else {
                return callback(false, data);
            }

        })
    },
    downloadMultiFileFromS3: function (set, callback) {
        let count= 1;
        set.forEach(fileSet => {
            var param = {
                Bucket: self.bucket,
                Key: fileSet.key
            };
            var s3 = new aws.S3();
            // console.log(param);
            
            s3.getObject(param,(err,data) => {
                // console.log(err,data);
                if(err){
                    return callback(err);
                }
                fs.writeFileSync(fileSet.name, data.Body);
                if(set.length <= count++){                    
                    return callback(false);
                }
            })           
        })

    },
    rotateImageSet: function(fileSet,callback){
        let count= 1;
        fileSet.forEach(set => {
            gm(set.name)
            .rotate('white', set.angle)
            .write(set.name, (err,data) => {
                if(fileSet.length <= count++){                    
                    return callback(true);
                }
            });
        })
    },
    copyObject: function (oldKey,newKey,acl, callback) {
        var params = {
            Bucket: self.bucket,
            CopySource: oldKey,
            Key: newKey,
            ACL: acl
            };
        var s3 = new aws.S3();
        s3.copyObject(params, function (err, data) {
            console.log(err, data);
            
            if (err) {
                return callback(err);
            } else {
                return callback(false, data);
            }

        })
    },
    createThumbFilesAndS3Upload: function (localFolderPath, file, s3filePath, callback) {
        gm(localFolderPath + file).resizeExact(621, 345).noProfile().write(localFolderPath + 'thumb/' + file, function (err) {
            // self.deleteLocalFiles(localFolderPath, file);
            
            if (!err) {
                var fileName = file.split('.')[0] + '.webp';
                sharp(localFolderPath + 'thumb/' + file).toFile(localFolderPath + 'thumb/' + fileName, function (err, info) {
                    // self.deleteLocalFiles(localFolderPath, file);
                    if (!err) {
                        let key = s3filePath + fileName;
                    
                        const fileContent = fs.readFileSync(localFolderPath + 'thumb/' + fileName);
                        // Setting up S3 upload parameters
                        const params = {
                            Bucket: self.bucket,
                            Key: key, // File name you want to save as in S3
                            Body: fileContent,
                            ACL: 'public-read'
                        };
    
                        var exte = fileName.split(".");
                        if(exte[1] != ""){
                            if(exte[1].toLowerCase() == "pdf"){
                                params.ContentType = 'application/pdf';
                            }else if(exte[1].toLowerCase() == "jpg" || exte[1].toLowerCase() == "png" || exte[1].toLowerCase() == "jpeg" || exte[1].toLowerCase() == "webp"){
                                params.ContentType = 'image/'+exte[1].toLowerCase();
                            }
                        }

                        var s3 = new aws.S3();
                        s3.upload(params, function(err, data) {
                            if (err) {
                                rimraf( localFolderPath + 'thumb/' + fileName, function() {});
                                rimraf( localFolderPath + 'thumb/' + file, function() {});
                                rimraf( localFolderPath + file, function() {});
                                console.log("uploader Error =", err)
                                callback(true, err);
                            }else{
                                let key = s3filePath + file;
                    
                                const fileContent = fs.readFileSync(localFolderPath + 'thumb/' + file);
                                // Setting up S3 upload parameters
                                const params = {
                                    Bucket: self.bucket,
                                    Key: key, // File name you want to save as in S3
                                    Body: fileContent,
                                    ACL: 'public-read'
                                };
            
                                var exte = file.split(".");
                                if(exte[1] != ""){
                                    if(exte[1].toLowerCase() == "pdf"){
                                        params.ContentType = 'application/pdf';
                                    }else if(exte[1].toLowerCase() == "jpg" || exte[1].toLowerCase() == "png" || exte[1].toLowerCase() == "jpeg" || exte[1].toLowerCase() == "webp"){
                                        params.ContentType = 'image/'+exte[1].toLowerCase();
                                    }
                                }
        
                                var s3 = new aws.S3();
                                s3.upload(params, function(err, data) {
                                    if (err) {
                                        rimraf( localFolderPath + 'thumb/' + file, function() {});
                                        rimraf( localFolderPath + file, function() {});
                                        rimraf( localFolderPath + 'thumb/' + fileName, function() {});
        
                                        console.log("uploader Error =", err)
                                        callback(true, err);
                                    }else{
                                        console.log("uploader Success =")
                                        callback(false, "Success");
                                    }
                                });
                            }
                        });

                    //-------------------------------

                    } else {
                        callback(true, err);
                    }
                });

            } else {
                callback(true, err);
            }
        });

    },
    compressFilesAndS3Upload: function (localFolderPath, fileName, file, s3filePath, callback) {
        sharp(localFolderPath + file).toFile(localFolderPath + fileName, function (err, info) {
            // self.deleteLocalFiles(localFolderPath, file);
            if (!err) {

                const fileContent = fs.readFileSync(localFolderPath + fileName);
                // Setting up S3 upload parameters
                const params = {
                    Bucket: self.bucket,
                    Key: s3filePath + "/" + fileName, // File name you want to save as in S3
                    Body: fileContent,
                    ACL: 'public-read'
                };

                var exte = fileName.split(".");
                if(exte[1] != ""){
                    if(exte[1].toLowerCase() == "pdf"){
                        params.ContentType = 'application/pdf';
                    }else if(exte[1].toLowerCase() == "jpg" || exte[1].toLowerCase() == "png" || exte[1].toLowerCase() == "jpeg" || exte[1].toLowerCase() == "webp"){
                        params.ContentType = 'image/'+exte[1].toLowerCase();
                    }
                }

                var s3 = new aws.S3();
                s3.upload(params, function(err, data) {
                    if (err) {
                        callback(true, err);
                    }else{
                        callback(false, "Success");
                    }
                    // console.log(`File uploaded successfully. ${data.Location}`);
                });
                
            } else {
                callback(true, err);
            }
        });

    },
    uploadFileOnS3: function (folderPath, localFolderName, callback) {
        let localFolderPath = './uploads/' + localFolderName + '/';

        try {
            /* Checking if controller folder exist in defined module or not */
            if (fs.existsSync(localFolderPath)) {
                /*
                 * # Variables for successfully uploaded files and files with errors 
                 */
                let uploadedFiles = [],
                    rejectedFiles = [];

                /* Reading files from the local folder path and uploading to s3 */
                async.forEachSeries(fs.readdirSync(localFolderPath), function (file, callback2) {
                    let key = folderPath + "/" + file;
                    const fileContent = fs.readFileSync(localFolderPath + file);
                    // Setting up S3 upload parameters
                    const params = {
                        Bucket: self.bucket,
                        Key: key, // File name you want to save as in S3
                        Body: fileContent,
                        ACL: 'public-read'
                    };

                    var exte = file.split(".");
                    if(exte[1] != ""){
                        if(exte[1].toLowerCase() == "pdf"){
                            params.ContentType = 'application/pdf';
                        }else if(exte[1].toLowerCase() == "jpg" || exte[1].toLowerCase() == "png" || exte[1].toLowerCase() == "jpeg" || exte[1].toLowerCase() == "webp"){
                            params.ContentType = 'image/'+exte[1].toLowerCase();
                        }
                    }

                    var s3 = new aws.S3();
                    s3.upload(params, function(err, data) {
                        if (err) {
                            rejectedFiles.push(file);
                            logger.loggerError({
                                errType: 'Error occured while uploading file in S3',
                                error: err,
                                generatedOn: Date.now()
                            }, () => { });
                            self.deleteLocalFiles(localFolderPath, file);
                            // self.returnResultingData(localFolderPath, uploadedFiles, rejectedFiles, localFolderLength, index, callback);
                            callback2();
                        }else{
                            uploadedFiles.push(file);
                            self.deleteLocalFiles(localFolderPath, file);
                            // self.returnResultingData(localFolderPath, uploadedFiles, rejectedFiles, localFolderLength, index, callback);
                            callback2();
                        }
                        // console.log(`File uploaded successfully. ${data.Location}`);
                    });

                }, function () {
                    /* Finished the second series, now we mark the iteration of first series done */
                    self.returnResultingData(localFolderPath, uploadedFiles, rejectedFiles, callback);
                });
                // fs.readdirSync(localFolderPath).forEach(function (file, index) {

                // });
            } else {
                return callback(true);
            }
        } catch (error) {
            logger.loggerError({
                errType: 'Error occured while uploading file in S3',
                error,
                generatedOn: Date.now()
            }, () => { });
            return callback(true);
        }
    }
};

