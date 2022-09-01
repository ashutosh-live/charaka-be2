import * as xlsx from 'xlsx';
import * as moment from 'moment';
import * as randomstring from 'randomstring';
import * as _ from 'lodash';
import plantsModel from "../models/plantsModel";

class BulkUpload {

    constructor(){
       
    }

    public readBulkFile(uploadedFile) {
        //convert array data into json
        var headers = [];
        var sheet = uploadedFile;
        var range = xlsx.utils.decode_range(sheet['!ref']);
        var C, R = range.s.r;
        /* start in the first row */
        /* walk every column in the range */
        const configDateFields = ['End Time', 'Start Time', 'Listing Start Date', 'Listing End Date', 'Service Transfer Date', 'Redemption Expired Date', 'Redeemed Date', 'Postponed Date', 'Conveyed To HUD Date', 'DDLPI', 'Last Sold', 'Unavailable Date', 'Auction Date', 'File Received', 'Foreclosure Atty Referral', 'Judgement Entered', 'First Legal Action Completed', 'Valuation Date', 'Foreclosure Sale Held Date', 'Foreclosure Resume Date', 'Attorney Referral date']
        
        for (C = range.s.c; C <= range.e.c; ++C) {
            var cell = sheet[xlsx.utils.encode_cell({
                c: C,
                r: R
            })];
            /* find the cell in the first row */

            var hdr = C; // replaced header with coulumn name
            if (cell && cell.t) {
                hdr = xlsx.utils.format_cell(cell);
            }
            headers.push(hdr);
        }
        // For each sheets, convert to json.
        var data = xlsx.utils.sheet_to_json(uploadedFile);
        if (data.length > 0) {
            data.forEach(function(row) {
                // Set empty cell to blank string ' '.
                headers.forEach(function(hd) {
                    if (configDateFields.includes(hd) && row[hd]) {
                        // Handle Day Light Saving Time Dilation By UTC Time Standard
                        var date = new Date(row[hd]);
                        if (date instanceof Date && !isNaN(date.valueOf())) { // Check If Date is Valid
                            let isoDate = new Date(row[hd]).toISOString();
                            if (moment(isoDate).isDST()) { // Check if Date is Under Day Light Saving Time
                                let haltTime = moment(isoDate).utcOffset();
                                row[hd] = moment(isoDate).utcOffset(-1 * (haltTime)).format('MM/DD/YYYY');
                            }
                        }
                    }
                    if (row[hd] === undefined) {
                        row[hd] = null;
                    }
                });
            });
        }
        return data;
    }

    public readBulkFileColName(uploadedFile) {
        //convert array data into json
        var headers = [];
        var sheet = uploadedFile;
        var range = xlsx.utils.decode_range(sheet['!ref']);
        var C, R = range.s.r;
        /* start in the first row */
        /* walk every column in the range */
        
        for (C = range.s.c; C <= range.e.c; ++C) {
            var cell = sheet[xlsx.utils.encode_cell({
                c: C,
                r: R
            })];
            /* find the cell in the first row */

            var hdr = C; // replaced header with coulumn name
            if (cell && cell.t) {
                hdr = xlsx.utils.format_cell(cell);
            }
            headers.push(hdr);
        }
        
        return headers;
    }

    public bulkDuplicate(bulkData, callback) {
        var commonNameArray = [];
        var matchedCommonName = [];
        bulkData.forEach(function(obj) {
            if (!(commonNameArray.indexOf(obj["Common Name"]) == -1)) {
                (obj["Common Name"]) ? matchedCommonName.push(obj["Common Name"]): null;
            }
            commonNameArray.push(obj["Common Name"]);
        });
        commonNameArray = undefined;
        matchedCommonName = _.uniq(matchedCommonName);
        if (matchedCommonName.length) {
            callback(true, {
                'matchedCommonName': matchedCommonName,
            });
        } else {
            callback(false, null);
        }
    }

    public bulkDuplicateJson(bulkData, callback) {
        var commonNameArray = [];
        var matchedCommonName = [];
        for(let index in bulkData) {
            if (!(commonNameArray.indexOf(bulkData[index].name) == -1)) {
                (bulkData[index].name) ? matchedCommonName.push(bulkData[index].name): null;
            }
            commonNameArray.push(bulkData[index].name);
        }
        commonNameArray = undefined;
        matchedCommonName = _.uniq(matchedCommonName);
        if (matchedCommonName.length) {
            callback(true, {
                'matchedCommonName': matchedCommonName,
            });
        } else {
            callback(false, null);
        }
    }

    public processCsvPlantData(data) {
        var plantList: {[key: string]: any} = {};
        let missingFields = [];

        // console.log(JSON.stringify(data));
        data.forEach(function(obj, index) {
            //console.log(JSON.stringify(obj, undefined, 2));
            
            var plantDetail: {[key: string]: any} = {};

            plantList[Number(index)+1] = plantDetail; // Assigning the key for objects.



            /* propertyDetail Object*/
            plantDetail.name = (obj['Common Name'] || obj['Common Name'] === null) ? obj['Common Name'] : missingFields.push('Common Name');
            plantDetail.scientific_name = (obj['Scientific Name'] || obj['Scientific Name'] === null) ? obj['Scientific Name'] : null;
            plantDetail.family = (obj['Family'] || obj['Family'] === null) ? obj['Family'] : null;
            plantDetail.remarks = (obj['Remarks'] || obj['Remarks'] === null) ? obj['Remarks'] : null;
            plantDetail.comment = (obj['Comment'] || obj['Comment'] === null) ? obj['Comment'] : null;
            plantDetail.edible_parts = (obj['Edible Parts'] || obj['Edible Parts'] === null) ? obj['Edible Parts'] : null;
            plantDetail.edible_use = (obj['Edible Use'] || obj['Edible Use'] === null) ? obj['Edible Use'] : null;
            //plantDetail.sourceId = (obj['Source Id'] || obj['Source Id'] === null) ? obj['Source Id'] : null;
            plantDetail.source_database = (obj['Source'] || obj['Source'] === null) ? obj['Source'] : null;

        });
        missingFields = _.uniq(missingFields);
        
        return {plantList,missingFields};
    }

    public plantValidation(bulkDataList){
        let data: {[key:string]: any} = {};
        let fields: {[key:string]: any} = {};

        for(let index in bulkDataList) {
            
            let validationObj: {[key:string]: any} = {}
            let fieldSet = [];
            
            if(bulkDataList[index].name ===null || bulkDataList[index].name == null || bulkDataList[index].name == ""){
                validationObj.name = "Name Field should not empty.";
                fieldSet.push('name');
            }
            
            if(Object.keys(validationObj).length){
                data[index] = validationObj;
                fields[index] = fieldSet;
            }
        };


        return {data,fields}

    }
    

    public additivesValidation(bulkDataList){
        let data: {[key:string]: any} = {};
        let fields: {[key:string]: any} = {};

        for(let index in bulkDataList) {
            
            let validationObj: {[key:string]: any} = {}
            let fieldSet = [];
            
            if(bulkDataList[index].name ===null || bulkDataList[index].name == null || bulkDataList[index].name == ""){
                validationObj.name = "Additive Name Field should not empty.";
                fieldSet.push('name');
            }
            if(bulkDataList[index].functionality ===null || bulkDataList[index].functionality == null || bulkDataList[index].functionality == ""){
                validationObj.functionality = "Functionality Name Field should not empty.";
                fieldSet.push('functionality');
            }
            if(bulkDataList[index].productCategory ===null || bulkDataList[index].productCategory == null || bulkDataList[index].productCategory == ""){
                validationObj.productCategory = "Product category Field should not empty.";
                fieldSet.push('productCategory');
            }
            if(bulkDataList[index].foodCategory ===null || bulkDataList[index].foodCategory == null || bulkDataList[index].foodCategory == ""){
                validationObj.foodCategory = "Food category Field should not empty.";
                fieldSet.push('foodCategory');
            }


            if(Object.keys(validationObj).length){
                data[index] = validationObj;
                fields[index] = fieldSet;
            }
        };
        return {data,fields}
    }

    public processCsvAdditiveData(data) {
        var additivetList: {[key: string]: any} = {};
        let missingFields = [];

        // console.log(JSON.stringify(data));
        data.forEach(function(obj, index) {
            //console.log(JSON.stringify(obj, undefined, 2));
            
            var additiveDetail: {[key: string]: any} = {};

            additivetList[Number(index)+1] = additiveDetail; // Assigning the key for objects.



            /* propertyDetail Object*/
            additiveDetail.name = (obj['Additive Name'] || obj['Additive Name'] === null) ? obj['Additive Name'] : null;
            additiveDetail.functionality = (obj['Functionality'] || obj['Functionality'] === null) ? obj['Functionality'] : missingFields.push('Functionality');
            additiveDetail.productCategory = (obj['Product Category'] || obj['Product Category'] === null) ? obj['Product Category'] : missingFields.push('Product Category');
            additiveDetail.foodCategory = (obj['Food Category'] || obj['Food Category'] === null) ? obj['Food Category'] : missingFields.push('Food Category');
           // additiveDetail.publicId = (obj['Public Id'] || obj['Public Id'] === null) ? obj['Public Id'] : null;
           // additiveDetail.max_level = (obj['Max Level'] || obj['Max Level'] === null) ? obj['Max Level'] : null;
            additiveDetail.remarks = (obj['Remarks'] || obj['Remarks'] === null) ? obj['Remarks'] : null;
            additiveDetail.comments = (obj['Comment'] || obj['Comment'] === null) ? obj['Comment'] : null;

        });

        return {additivetList,missingFields};
    }

}

export default new BulkUpload();
