
import * as logger from "../lib/logger";

let createLog = async (error, functionName, data, fileName) => {
    logger.loggerError({
        error: error,
        generatedOn: new Date().toISOString().replace('T', ' ').substring(0, 19),
        function: functionName,
        file: fileName,
        payload: data
}, () => { });
};

export {createLog};