import { Router } from 'express';
import { env } from '../config/env.js';
import { DEMO_USERS } from '../services/store.js';

const router = Router();

router.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'findit-ai-api',
    mode: env.demoMode ? 'demo' : 'firebase',
    geminiEnabled: env.hasGeminiKey,
    firebaseConfigured: env.hasFirebaseConfig,
    demoUsers: env.demoMode ? DEMO_USERS : [],
    timestamp: new Date().toISOString(),
  });
});

export default router;
