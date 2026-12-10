import admin from 'firebase-admin';
import { env } from './env.js';

let initialized = false;

/**
 * Lazily initializes Firebase Admin SDK when credentials or Cloud Run ADC are configured.
 * Returns null in local demo mode so the server runs seamlessly without cloud keys.
 */
export function getFirebaseAdmin() {
  if (env.demoMode && !env.hasFirebaseConfig) {
    return null;
  }

  if (!initialized && admin.apps.length === 0) {
    try {
      if (env.firebaseServiceAccountJson) {
        const serviceAccount = JSON.parse(env.firebaseServiceAccountJson);
        admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
          storageBucket: env.firebaseStorageBucket || undefined,
        });
      } else {
        // Uses GOOGLE_APPLICATION_CREDENTIALS locally or Cloud Run Application Default Credentials
        admin.initializeApp({
          projectId: env.firebaseProjectId || undefined,
          storageBucket: env.firebaseStorageBucket || undefined,
        });
      }
      initialized = true;
    } catch (error) {
      console.warn('[firebaseAdmin] Initialization failed, falling back if demo allowed:', error.message);
      return null;
    }
  }

  return admin;
}

export function getFirestoreDb() {
  const fb = getFirebaseAdmin();
  return fb ? fb.firestore() : null;
}
