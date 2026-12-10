import { GoogleGenAI } from '@google/genai';
import { env } from './env.js';

let client = null;

/**
 * Returns a configured GoogleGenAI instance or null if GEMINI_API_KEY is absent.
 */
export function getGeminiClient() {
  if (!env.geminiApiKey) {
    return null;
  }
  if (!client) {
    client = new GoogleGenAI({ apiKey: env.geminiApiKey });
  }
  return client;
}
