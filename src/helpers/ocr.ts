import * as Tesseract from 'tesseract.js';
class ocr {

    constructor(){
       
    }

    public extractTextFromImage(filedata:string, callback) {
        try {
            Tesseract.recognize(
                filedata,
                'eng',
                { logger: m => console.log(m) }
                ).then(({ data: { text } }) => {
                console.log(text);
                return callback(null,text);
                })
        } catch (error) {
            return callback(error, null);
        }
        
    }

    
    
}

export default new ocr();
