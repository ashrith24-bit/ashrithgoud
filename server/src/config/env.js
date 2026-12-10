import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

const hasGeminiKey = Boolean(
  process.env.GEMINI_API_KEY &&
    process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here'
);

const hasFirebaseConfig = Boolean(
  process.env.FIREBASE_SERVICE_ACCOUNT_JSON ||
    process.env.GOOGLE_APPLICATION_CREDENTIALS ||
    (process.env.NODE_ENV === 'production' && process.env.FIREBASE_PROJECT_ID)
);

export const env = {
  port: Number(process.env.PORT || 8080),
  nodeEnv: process.env.NODE_ENV || 'development',
  geminiApiKey: hasGeminiKey ? process.env.GEMINI_API_KEY : '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  firebaseProjectId: process.env.FIREBASE_PROJECT_ID || '',
  firebaseStorageBucket: process.env.FIREBASE_STORAGE_BUCKET || '',
  firebaseServiceAccountJson: process.env.FIREBASE_SERVICE_ACCOUNT_JSON || '',
  demoMode:
    process.env.DEMO_MODE === 'true' ||
    (!hasFirebaseConfig && process.env.DEMO_MODE !== 'false'),
  hasGeminiKey,
  hasFirebaseConfig,
};
