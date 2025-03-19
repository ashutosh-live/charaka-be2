import { Request, Response } from 'express';
import { validationResult } from "express-validator";
import apiResponse from "../helpers/apiResponse";
import { authenticateJWT } from "../middlewares/jwt";
import versionCodeModel from '../models/versionCode';
import aiSearchLogModel from "../models/aiSearchLogModel";
import OpenAI from "openai";
const openAi = require('openai');
//const { Configuration, OpenAIApi } = require('openai');
    const openai = new OpenAI({
      apiKey: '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',
      //apiKey:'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',
    });

    const express = require('express');
    const bodyParser = require('body-parser');
    const { OpenAIApi } = require('openai');
    
    // Initialize the Express app
    const app = express();
    app.use(bodyParser.json());    
class VersionCodeController {
    private aiSearchLogModel;
    constructor() {
        this.aiSearchLogModel = aiSearchLogModel.searchLog;
    }
    /**
     * @swagger
     * /versionCode/get-version-codes:
     *   get:
     *     tags:
     *       - VersionCodeController
     *     summary: Get version code list
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Get report list
     *     responses:
     *       200:
     *         description: Version Code list display Successfully.
     * 
     */

    public versionCodeList(): any {
        return [
            authenticateJWT,
            async (request: Request, response: Response) => {
                try {
                    const errors = validationResult(request);
                    if (!errors.isEmpty()) {
                        // Display sanitized values/errors messages.
                        return apiResponse.validationErrorWithData(response, "VER0001", errors.array());
                    } else {

                        versionCodeModel.getVersionCodeList(function (error: boolean, code: string, data: any) {
                            if (error) {
                                return apiResponse.ErrorResponse(response, code);
                            } else {
                                return apiResponse.successResponseWithData(response, code, data);
                            }
                        })
                    }
                } catch (err) {
                    return apiResponse.ErrorResponse(response, "VER0002");
                }
            }
        ]
    };

    public getSmartSearch(): any {
        return [
            authenticateJWT,
            async (request: Request, res: Response) => {
                const { prompt, maxTokens = 2048, temperature = 0.7 } = request.body;

                if (!prompt) {
                  return res.status(400).json({ error: 'Prompt is required' });
                }
              
                try {
                    const response = await openai.chat.completions.create({
                      model: 'gpt-4o-mini', // Ensure you're using the correct model
                      messages: [ {"role": "system", "content": "You are an AI assistant who specializes in precision fermentation and food Science, and its market."},{ role: 'user', content: prompt }],
                      max_tokens: maxTokens,
                      temperature,
                    });
                    let searchLog: {[key: string]: any} = {};
                    searchLog.question = prompt;
                    searchLog.answer = response.choices[0].message.content.trim();
                    searchLog.module = "Smart Search";
                    searchLog.created_by =  request.headers.userId || 0
                    let userDetail = await this.aiSearchLogModel.create(searchLog);
                    
			
                    res.status(200).json({
                      success: true,
                      data: response.choices[0].message.content.trim(),
                    });
                  } catch (error) {
                    console.error('Error creating OpenAI agent:', error.message);
                    res.status(500).json({ error: 'Failed to create OpenAI agent' });
                  }
        }
    ]    
    /*
         return [
             authenticateJWT,
             async (request: Request, response: Response) => {
                 try {
                     let openAi = new OpenAI;
                     let completion =  openAi.chat.completions.create({
                         model: "gpt-4o-mini",
                         messages: [ { role: "developer", content: "You are a helpful assistant." },
                         {
                             role: "user",
                             content: "Write a haiku about recursion in programming.",
                         },],
                         response_format: {
                           "type": "text"
                         },
                         temperature: 1,
                         max_completion_tokens: 2048,
                         top_p: 1,
                         frequency_penalty: 0,
                         presence_penalty: 0
                     });
                     console.log(completion);
                 } catch (err) {
                     return apiResponse.ErrorResponse(response, "VER0002");
                 }
             }
         ]*/

     };
    /*
     async function createAgent(userMessage) {
        try {
          const completion = await openai.chat.completions.create({
            model: "gpt-3.5-turbo", // or another suitable model
            messages: [{ role: "user", content: userMessage }],
          });
          return completion.choices[0].message.content;
        } catch (error) {
          throw new Error(`OpenAI API request failed: ${error.message}`);
        }
      }*/
}
export default VersionCodeController;