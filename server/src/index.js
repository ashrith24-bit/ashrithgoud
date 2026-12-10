import { createApp } from './app.js';
import { env } from './config/env.js';

const app = createApp();

app.listen(env.port, () => {
  console.log(
    `[FindIt AI] API running on http://localhost:${env.port} | mode=${env.demoMode ? 'demo' : 'firebase'} | gemini=${env.hasGeminiKey ? 'enabled' : 'fallback'}`
  );
});
