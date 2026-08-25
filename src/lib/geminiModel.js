/**
 * geminiModel.js
 *
 * Creates an OpenAIChatCompletionsModel instance wired to Google's
 * OpenAI-compatible endpoint — works with both classic AIzaSy and new AQ. key formats.
 */

import OpenAI from "openai";
import { OpenAIChatCompletionsModel } from "@openai/agents-openai";

let _model = null;

/**
 * Returns a singleton OpenAIChatCompletionsModel configured for Gemini.
 * Call this after dotenv has loaded.
 */
export function getGeminiModel() {
  if (_model) return _model;

  const apiKey = process.env.GEMINI_API_KEY;
  const modelName = process.env.GEMINI_MODEL || "gemini-2.0-flash";

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set in .env");
  }

  const client = new OpenAI({
    apiKey,
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
  });

  _model = new OpenAIChatCompletionsModel(client, modelName);

  console.log(`🤖 Gemini model ready: ${modelName}`);
  return _model;
}
