import { Request, Response } from 'express';
import { validationResult } from "express-validator";
import apiResponse from "../helpers/apiResponse";
import { authenticateJWT } from "../middlewares/jwt";
import versionCodeModel from '../models/versionCode';
import aiSearchLogModel from "../models/aiSearchLogModel";
import OpenAI from "openai";
import { Op } from 'sequelize';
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

    public getSearchTerm(): any {
        return [
            authenticateJWT, 
            async (request: Request, res: Response) => {
                const userId = request.headers.userId || 0;
                if (!userId) {
                  return res.status(400).json({ error: 'User ID is required' });
                }
                try {                
                    // Step 4: Ask GPT-4o to evaluate all three and select the best one
                    let allSearchTerms = await this.aiSearchLogModel.findAll({
                        attributes: ["id", "search_term"],
                        where: {created_by: userId, 
                                search_term: { [Op.not]: null }
                            }
                    });
                    allSearchTerms = JSON.parse(JSON.stringify(allSearchTerms));
                    res.status(200).json({
                        success: true,
                        data: allSearchTerms
                    });
                } catch (error) {
                    console.error('Error during getSearchTerm:', error.message);
                    res.status(500).json({ error: 'getSearchTerm failed' });
                }
            }
        ];
    }

    public getSummarizeResult(): any {
        return [
            authenticateJWT, 
            async (request: Request, res: Response) => {
                const { searchId } = request.body;
                const userId = request.headers.userId || 0;
                if (!userId) {
                  return res.status(400).json({ error: 'User ID is required' });
                }
                try {                
                    // Step 4: Ask GPT-4o to evaluate all three and select the best one
                    let allSearchTerms = await this.aiSearchLogModel.findAll({
                        attributes: ["id", "answer"],
                        where: {id: searchId}
                    });
                    allSearchTerms = JSON.parse(JSON.stringify(allSearchTerms));
                    res.status(200).json({
                        success: true,
                        data: allSearchTerms
                    });
                } catch (error) {
                    console.error('Error during getSummarizeResult:', error.message);
                    res.status(500).json({ error: 'getSummarizeResult failed' });
                }
            }
        ];
    }
    public getSummarizeSearch(): any {
        return [
            authenticateJWT, 
            async (request: Request, res: Response) => {
                res.setTimeout(240000); // 120 seconds
                const { prompt, maxTokens = 2048, temperature = 0.7, gptAnswer, deepSeekAnswer, claudeAnswer,searchTerm } = request.body;
                const userId = request.headers.userId || 0;
                if (!prompt) {
                  return res.status(400).json({ error: 'Prompt is required' });
                }
                try {                
                    // Step 4: Ask GPT-4o to evaluate all three and select the best one
                    console.log("Running GPT-4o Summary...");
                    const evalPrompt = `\nYou are an AI evaluator. Compare the three responses below to the same question and decide which one gives a better, clearer, and more insightful answer. Return only the better answer, nothing else.\nQuestion: "${prompt}"\nResponse A:\n${gptAnswer}\nResponse B:\n${deepSeekAnswer}\nResponse C:\n${claudeAnswer}\n        `;
                    const evalResponse = await openai.chat.completions.create({
                        model: 'gpt-4o-mini',
                        messages: [
                            { role: "system", content: "You are an AI that selects the best answer from three responses." },
                            { role: "user", content: evalPrompt }
                        ],
                        max_tokens: maxTokens,
                        temperature: 0.3
                    });
                    let answer = evalResponse.choices[0].message.content.trim();
                    console.log("Running GPT-4o Summary done..");
                    console.log("GPT-4o Summary response:--", answer.length);
                    await this.aiSearchLogModel.create({
                            search_term: searchTerm || '',
                            question: prompt,
                            answer,
                            module: "Summary Secondary Search",
                            created_by: userId || 0,
                        });
                    res.status(200).json({
                        success: true,
                        data: answer
                    });
                } catch (error) {
                    console.error('Error during summary search with comparison:', error.message);
                    res.status(500).json({ error: 'Summary search failed' });
                }
            }
        ];
    }

    public getSmartSearch(): any {
        return [
            authenticateJWT,
            async (request: Request, res: Response) => {
                res.setTimeout(240000); // 120 seconds
                const { prompt, maxTokens = 2048, temperature = 0.7 } = request.body;
                if (!prompt) {
                  return res.status(400).json({ error: 'Prompt is required' });
                }
                try {
                    const userId = request.headers.userId || 0;
                    // Step 1, Step 2, Step 3: Run all three calls in parallel
                    console.log("Running GPT-4o Search...");
                    const [gptResponse, deepSeekAnswer, claudeAnswer] = await Promise.all([
                        this.runChatGptSearch(prompt, maxTokens, temperature),
                        this.runDeepSeekSearch(prompt, userId),
                        this.runClaudeSearch(prompt)
                    ]);

                   // console.log("GPT-4o Search response:--", gptAnswer);
                   // console.log("DeepSeek Answer:--", deepSeekAnswer);
                    //console.log("Claude Answer:--", claudeAnswer);
                    
                    // Step 4: Ask GPT-4o to evaluate all three and select the best one
                    console.log("Running GPT-4o Summary...");
                    const evalPrompt = `\nYou are an AI evaluator. Compare the three responses below to the same question and decide which one gives a better, clearer, and more insightful answer. Return only the better answer, nothing else.\nQuestion: "${prompt}"\nResponse A:\n${gptResponse}\nResponse B:\n${deepSeekAnswer}\nResponse C:\n${claudeAnswer}\n        `;
                    const evalResponse = await openai.chat.completions.create({
                        model: 'gpt-4o-mini',
                        messages: [
                            { role: "system", content: "You are an AI that selects the best answer from two responses." },
                            { role: "user", content: evalPrompt }
                        ],
                        max_tokens: maxTokens,
                        temperature: 0.3
                    });
                    console.log("Running GPT-4o Summary done..");
                    console.log("GPT-4o Summary response:--", evalResponse.choices[0].message.content.trim().length);
                    //console.log("GPT-4o Summary response:--", evalResponse.choices[0].message.content.trim());
                    //const finalAnswer = evalResponse.choices[0].message.content.trim();
  
                    res.status(200).json({
                        success: true,
                        data: evalResponse.choices[0].message.content.trim()
                    });
                } catch (error) {
                    console.error('Error during smart search with comparison:', error.message);
                    res.status(500).json({ error: 'Smart search failed' });
                }
            }
        ];
    }

    public callChatGpt(): any {
        return [
            authenticateJWT,
            async (request: Request, res: Response) => {
                res.setTimeout(240000); // 120 seconds
                const { prompt, maxTokens = 2048, temperature = 0.7 } = request.body;
                if (!prompt) {
                  return res.status(400).json({ error: 'Prompt is required' });
                }
                try {
                    const userId = request.headers.userId || 0;
                    // Step 1: Run the ChatGPT call
                    console.log("Running GPT-4o Search...");
                    const gptResponse = await this.runChatGptSearch(prompt, maxTokens, temperature);

                    res.status(200).json({
                        success: true,
                        data: gptResponse.trim()
                    });
                } catch (error) {
                    console.error('Error during smart search with comparison:', error.message);
                    res.status(500).json({ error: 'Smart search failed' });
                }
            }
        ];
    }  
    public callDeepSeek(): any {
        return [
            authenticateJWT,
            async (request: Request, res: Response) => {
                res.setTimeout(240000); // 120 seconds
                const { prompt } = request.body;
                if (!prompt) {
                  return res.status(400).json({ error: 'Prompt is required' });
                }
                try {
                    const userId = request.headers.userId || 0;
                    // Step 1: Run the DeepSeek call
                    console.log("Running DeepSeek Search...");
                    const deepSeekAnswer = await this.runDeepSeekSearch(prompt, userId);

                    res.status(200).json({
                        success: true,
                        data: deepSeekAnswer.trim()
                    });
                } catch (error) {
                    console.error('Error during DeepSeek search:', error.message);
                    res.status(500).json({ error: 'DeepSeek search failed' });
                }
            }
        ];
    }  
    public callClaude(): any {
        return [
            authenticateJWT,
            async (request: Request, res: Response) => {
                res.setTimeout(240000); // 120 seconds
                const { prompt } = request.body;
                if (!prompt) {
                  return res.status(400).json({ error: 'Prompt is required' });
                }
                try {
                    const userId = request.headers.userId || 0;
                    // Step 1: Run the Claude call
                    console.log("Running Claude Search...");
                    const claudeAnswer = await this.runClaudeSearch(prompt);

                    res.status(200).json({
                        success: true,
                        data: claudeAnswer.trim()
                    });
                } catch (error) {
                    console.error('Error during Claude search:', error.message);
                    res.status(500).json({ error: 'Claude search failed' });
                }
            }
        ];   
    }
    private async runChatGptSearch(prompt: string, maxTokens: number, temperature: number): Promise<string> {
        console.log("Running ChatGPT Search...");
        const response = await openai.chat.completions.create({
                                model: 'gpt-4o-mini',
                                messages: [
                                { role: "system", content: "You are an AI assistant who specializes in precision fermentation and food science, and its market." },
                                { role: "user", content: prompt }
                            ],
                            max_tokens: maxTokens,
                            temperature,
                        });
    console.log("ChatGPT Search response:", response.choices[0].message.content.trim());
    return response.choices[0].message.content.trim();
}
private async runClaudeSearch(prompt: string): Promise<string> {
      console.log("In runClaudeSearch");
  const Anthropic = require("@anthropic-ai/sdk");
  const anthropic = new Anthropic({
    apiKey: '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' // 🔐 Replace with your actual Claude API key
  });
  
  const msg = await anthropic.messages.create({
    model: "claude-opus-4-20250514",
    max_tokens: 1000,
    temperature: 1,
    system: "You are an AI assistant who specializes in precision fermentation and food science, and its market.",
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: prompt
          }
        ]
      }
    ]
  });
    console.log("Claude Search response:", msg.content[0]?.text?.trim() || "");
  const answer = msg.content[0]?.text?.trim() || "";

 /*await this.aiSearchLogModel.create({
    question: prompt,
    answer,
    module: "Claude Search",
    created_by: userId || 0,
  });*/

  return answer;
}
/*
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
                    
                    const deepSeekAnswer = await this.runDeepSeekSearch(prompt, request.headers.userId);
                    console.log("DeepSeek Answer:", deepSeekAnswer);
                   /* let searchLog: {[key: string]: any} = {};
                    searchLog.question = prompt;
                    searchLog.answer = response.choices[0].message.content.trim();
                    seCreate the one = "Smart Search";
                    searchLog.created from given responses_by =  request.headers.userId || 0
                    let userDetail = await this.aiSearchLogModel.create(searchLog);
                    */
                     /* 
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




    /**/
    private async runDeepSeekSearch(prompt: string, userId: any): Promise<string> {
    console.log("Running DeepSeek Search...");
    const openai = new OpenAI({
        baseURL: 'https://api.deepseek.com',
        apiKey: 'sk-e5462a9e080c42b0831953b94478e7df'
    });

    const completion = await openai.chat.completions.create({
        messages: [
            { role: "system", content: "You are an AI assistant who specializes in precision fermentation and food Science, and its market" },
            { role: "user", content: prompt }
        ],
        model: "deepseek-chat",
    });
    console.log("DeepSeek Search response:",  completion.choices[0].message.content);
    const answer = completion.choices[0].message.content.trim();

    /*await this.aiSearchLogModel.create({
        question: prompt,
        answer,
        module: "DeepSeek Search",
        created_by: userId || 0,
    });*/

    return answer;
}
    /**
     * DeepSeek Smart Search
     * @swagger
     * /versionCode/get-deepseek-search:
     *   post:
     *     tags:
     *       - VersionCodeController
     *     summary: Get DeepSeek AI search result
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Auth token
     *       - name: prompt
     *         in: body
     *         type: string
     *         required: true
     *         description: Search prompt
     *     responses:
     *       200:
     *         description: DeepSeek AI search result.
     */
    public getDeepSeekSearch(data: any): any {
        return [
            authenticateJWT,
            async (request: Request, res: Response) => {
                const { prompt } = request.body;
                if (!prompt) {
                    return res.status(400).json({ error: 'Prompt is required' });
                }
                try {
                    const openai = new OpenAI({
                        baseURL: 'https://api.deepseek.com',
                        apiKey: 'sk-e5462a9e080c42b0831953b94478e7df'
                    });
                    const completion = await openai.chat.completions.create({
                        messages: [{ role: "system", content: "You are an AI assistant who specializes in precision fermentation and food Science, and its market" }, { role: "user", content: prompt }],
                        model: "deepseek-chat",
                    });
                    console.log(completion);
                    let searchLog: {[key: string]: any} = {};
                    searchLog.question = prompt;
                    searchLog.answer = completion.choices[0].message.content.trim();
                    searchLog.module = "DeepSeek Search";
                    searchLog.created_by = request.headers.userId || 0;
                    //await this.aiSearchLogModel.create(searchLog);
                    res.status(200).json({
                        success: true,
                        data: completion.choices[0].message.content.trim(),
                    });
                } catch (error) {
                    console.error('Error with DeepSeek API:', error.message);
                    res.status(500).json({ error: 'Failed to get DeepSeek AI response' });
                }
            }
        ];
    }
    /**
     * Anthropic Claude Smart Search
     * @swagger
     * /versionCode/get-claude-search:
     *   post:
     *     tags:
     *       - VersionCodeController
     *     summary: Get Claude AI search result
     *     parameters:
     *       - name: token
     *         in: header
     *         type: string
     *         required: true
     *         description: Auth token
     *       - name: prompt
     *         in: body
     *         type: string
     *         required: true
     *         description: Search prompt
     *     responses:
     *       200:
     *         description: Claude AI search result.
     */
    public getClaudeSearch(prompt: string): any {
        return [
            authenticateJWT,
            async (request: Request, res: Response) => {
                
                try {
                    const Anthropic = require("@anthropic-ai/sdk");
                    const anthropic = new Anthropic();
                    const msg = await anthropic.messages.create({
                        model: "claude-opus-4-20250514",
                        max_tokens: 1000,
                        temperature: 1,
                        system: "You are an AI assistant who specializes in precision fermentation and food Science, and its market.",
                        messages: [
                            {
                                role: "user",
                                content: [
                                    {
                                        type: "text",
                                        text: prompt
                                    }
                                ]
                            }
                        ]
                    });
                    /*let searchLog: {[key: string]: any} = {};
                    searchLog.question = prompt;
                    searchLog.answer = msg.content[0]?.text?.trim() || "";
                    searchLog.module = "Claude Search";
                    searchLog.created_by = userId || 0;
                    //await this.aiSearchLogModel.create(searchLog);*/
                    res.status(200).json({
                        success: true,
                        data: msg.content[0]?.text?.trim() || "",
                    });
                } catch (error) {
                    console.error('Error with Claude API:', error.message);
                    res.status(500).json({ error: 'Failed to get Claude AI response' });
                }
            }
        ];
    }
}
export default VersionCodeController;