import { createContext, useContext, useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as fbSignOut,
  updateProfile,
} from 'firebase/auth';
import { apiRequest, setActiveDemoUid } from '../services/apiClient.js';
import { auth, isFirebaseEnabled } from '../services/firebase.js';

const AuthContext = createContext(null);

const FALLBACK_DEMO_USERS = [
  { uid: 'demo-maya', displayName: 'Maya Lin', email: 'maya.lin@campus.edu', roleLabel: 'Lost Item Reporter' },
  { uid: 'demo-alex', displayName: 'Alex Rivera', email: 'alex.rivera@campus.edu', roleLabel: 'Finder' },
  { uid: 'demo-samira', displayName: 'Samira Patel', email: 'samira.patel@campus.edu', roleLabel: 'Campus Security' },
];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(isFirebaseEnabled ? null : FALLBACK_DEMO_USERS[0]);
  const [demoUsers, setDemoUsers] = useState(FALLBACK_DEMO_USERS);
  const [serverStatus, setServerStatus] = useState({ mode: 'demo', geminiEnabled: false });
  const [loading, setLoading] = useState(isFirebaseEnabled);

  useEffect(() => {
    apiRequest('/api/health')
      .then((health) => {
        setServerStatus({
          mode: health.mode,
          geminiEnabled: Boolean(health.geminiEnabled),
        });
        if (health.demoUsers?.length) {
          setDemoUsers(health.demoUsers);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isFirebaseEnabled || !auth) {
      setActiveDemoUid(FALLBACK_DEMO_USERS[0].uid);
      setLoading(false);
      return undefined;
    }

    const unsub = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        setUser({
          uid: fbUser.uid,
          displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
          email: fbUser.email || '',
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const switchDemoUser = (uid) => {
    const found = demoUsers.find((u) => u.uid === uid);
    if (!found) return;
    setActiveDemoUid(found.uid);
    setUser(found);
  };

  const signInWithGoogle = async () => {
    if (!isFirebaseEnabled || !auth) return;
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const signInWithEmail = async (email, password) => {
    if (!isFirebaseEnabled || !auth) return;
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signUpWithEmail = async (email, password, displayName) => {
    if (!isFirebaseEnabled || !auth) return;
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (displayName) {
      await updateProfile(cred.user, { displayName });
    }
  };

  const signOut = async () => {
    if (isFirebaseEnabled && auth) {
      await fbSignOut(auth);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isFirebaseEnabled,
        demoUsers,
        serverStatus,
        switchDemoUser,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
