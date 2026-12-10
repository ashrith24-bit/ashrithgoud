import { env } from '../config/env.js';
import { getFirebaseAdmin } from '../config/firebaseAdmin.js';
import { DEMO_USERS } from '../services/store.js';

/**
 * Verifies Firebase ID token in production/live Firebase mode.
 * In Demo Mode (when Firebase Admin is not configured), accepts `x-demo-user` header
 * restricted to known demo personas or defaults to the primary demo user.
 */
export async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  const fb = getFirebaseAdmin();
  if (fb) {
    if (!token) {
      return res.status(401).json({ error: 'Authentication required. Missing Bearer token.' });
    }
    try {
      const decoded = await fb.auth().verifyIdToken(token);
      req.user = {
        uid: decoded.uid,
        email: decoded.email || '',
        displayName: decoded.name || decoded.email?.split('@')[0] || 'User',
      };
      return next();
    } catch (err) {
      return res.status(401).json({ error: 'Invalid or expired authentication token.' });
    }
  }

  if (!env.demoMode) {
    return res.status(401).json({ error: 'Authentication service is not configured.' });
  }

  const demoUid = req.headers['x-demo-user'];
  const matchedDemo = DEMO_USERS.find((u) => u.uid === demoUid) || DEMO_USERS[0];
  req.user = {
    uid: matchedDemo.uid,
    email: matchedDemo.email,
    displayName: matchedDemo.displayName,
    isDemo: true,
  };
  return next();
}

/**
 * Optional auth middleware for public browse endpoints (populates req.user if present).
 */
export async function optionalAuth(req, _res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const fb = getFirebaseAdmin();

  if (fb && token) {
    try {
      const decoded = await fb.auth().verifyIdToken(token);
      req.user = {
        uid: decoded.uid,
        email: decoded.email || '',
        displayName: decoded.name || 'User',
      };
    } catch {
      req.user = null;
    }
    return next();
  }

  if (env.demoMode) {
    const demoUid = req.headers['x-demo-user'];
    const matchedDemo = DEMO_USERS.find((u) => u.uid === demoUid) || DEMO_USERS[0];
    req.user = {
      uid: matchedDemo.uid,
      email: matchedDemo.email,
      displayName: matchedDemo.displayName,
      isDemo: true,
    };
  }
  return next();
}
