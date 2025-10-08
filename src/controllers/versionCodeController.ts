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

 /*   public getSmartSearch(): any {
  return [
    authenticateJWT,
    async (request: Request, res: Response) => {
      const { prompt, maxTokens = 2048, temperature = 0.7 } = request.body;

      if (!prompt) {
        return res.status(400).json({ error: 'Prompt is required' });
      }

      try {
        // Step 1: Get GPT-4o-mini response
        const gptResponse = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [
            { role: "system", content: "You are an AI assistant who specializes in precision fermentation and food science, and its market." },
            { role: "user", content: prompt }
          ],
          max_tokens: maxTokens,
          temperature,
        });
        const gptAnswer = gptResponse.choices[0].message.content.trim();

        // Step 2: Get DeepSeek response
        const deepSeekAnswer = await this.runDeepSeekSearch(prompt, request.headers.userId);

        // Step 3: Ask GPT-4o to evaluate both and select the best one
        const evalPrompt = `
You are an AI evaluator. Compare the two responses below to the same question and decide which one gives a better, clearer, and more insightful answer. Return only the better answer, nothing else.

Question: "${prompt}"

Response A:
${gptAnswer}

Response B:
${deepSeekAnswer}
        `;

        const evalResponse = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [
            { role: "system", content: "You are an AI that selects the best answer from two responses." },
            { role: "user", content: evalPrompt }
          ],
          max_tokens: maxTokens,
          temperature: 0.3
        });

        const finalAnswer = evalResponse.choices[0].message.content.trim();

        // Log final response
        await this.aiSearchLogModel.create({
          question: prompt,
          answer: finalAnswer,
          module: "Smart Search (AI Ranked)",
          created_by: request.headers.userId || 0
        });

        res.status(200).json({
          success: true,
          data: finalAnswer
        });

      } catch (error) {
        console.error('Error during smart search with comparison:', error.message);
        res.status(500).json({ error: 'Smart search failed' });
      }
    }
  ];
}*/

public getSmartSearch(): any {
  return [
    authenticateJWT,
    async (request: Request, res: Response) => {
      const { prompt, maxTokens = 2048, temperature = 0.7 } = request.body;

      if (!prompt) {
        return res.status(400).json({ error: 'Prompt is required' });
      }

      try {
        const userId = request.headers.userId || 0;

        // Step 1: Get GPT-4o-mini response
        const gptResponse = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [
            { role: "system", content: "You are an AI assistant who specializes in precision fermentation and food science, and its market." },
            { role: "user", content: prompt }
          ],
          max_tokens: maxTokens,
          temperature,
        });
        const gptAnswer = gptResponse.choices[0].message.content.trim();
        console.log("got GPT-4o Answer:");
        // Step 2: Get DeepSeek response
        const deepSeekAnswer = await this.runDeepSeekSearch(prompt, userId);
        console.log("got DeepSeek Answer:");

        // Step 3: Get Claude response
        const claudeAnswer = await this.runClaudeSearch(prompt, userId);
        console.log("got Claude Answer:");

        // Step 4: Use GPT-4o to evaluate and pick the best
        const evalPrompt = `
You are an expert evaluator. Given three AI-generated responses to the same question, Create the one that is most informative, accurate, and clearly written from given responses. Return only the best response without labeling or explanation.
Question: "${prompt}"
Response A (GPT-4o): ${gptAnswer}
Response B (DeepSeek): ${deepSeekAnswer}
Response C (Claude): ${claudeAnswer}
        `;
        console.log("created eval prompt");
        const evalResponse = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [
            { role: "system", content: "You are an AI assistant that selects the best answer among multiple responses." },
            { role: "user", content: evalPrompt }
          ],
          max_tokens: maxTokens,
          temperature: 0.3,
        });
        console.log("got eval response");
        const finalAnswer = evalResponse.choices[0].message.content.trim();
        console.log("Final selected answer:", finalAnswer);
        // Step 5: Save final selected answer
      /*  await this.aiSearchLogModel.create({
          question: prompt,
          answer: finalAnswer,
          module: "Smart Search (Ranked: GPT + DeepSeek + Claude)",
          created_by: userId,
        });*/

        res.status(200).json({
          success: true,
          data: finalAnswer,
        });

      } catch (error) {
        console.error('Error during smart search with Claude:', error.message);
        res.status(500).json({ error: 'Smart search failed' });
      }
    }
  ];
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
                    searchLog.module = "Smart Search";
                    searchLog.created_by =  request.headers.userId || 0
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
private async runClaudeSearch(prompt: string, userId: any): Promise<string> {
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

  const answer = msg.content[0]?.text?.trim() || "";

 /*await this.aiSearchLogModel.create({
    question: prompt,
    answer,
    module: "Claude Search",
    created_by: userId || 0,
  });*/

  return answer;
}

    private async runDeepSeekSearch(prompt: string, userId: any): Promise<string> {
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
                    /*await this.aiSearchLogModel.create(searchLog);*/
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
    public getClaudeSearch(): any {
        return [
            authenticateJWT,
            async (request: Request, res: Response) => {
                const { prompt } = request.body;
                if (!prompt) {
                    return res.status(400).json({ error: 'Prompt is required' });
                }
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
                    let searchLog: {[key: string]: any} = {};
                    searchLog.question = prompt;
                    searchLog.answer = msg.content[0]?.text?.trim() || "";
                    searchLog.module = "Claude Search";
                    searchLog.created_by = request.headers.userId || 0;
                    /*await this.aiSearchLogModel.create(searchLog);*/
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