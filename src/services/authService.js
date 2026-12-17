import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updatePassword as firebaseUpdatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from 'firebase/auth';
import { createClient } from '@supabase/supabase-js';

const AUTH_PROVIDER = import.meta.env.VITE_AUTH_PROVIDER || 'firebase';
const BACKEND_MODE = import.meta.env.VITE_BACKEND_MODE || 'apps_script';

// Initialize Firebase only if configured
let firebaseAuth = null;
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

if (firebaseConfig.apiKey && firebaseConfig.projectId) {
  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  firebaseAuth = getAuth(app);
}

// Initialize Supabase only if configured
let supabaseClient = null;
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
if (supabaseUrl && supabaseKey) {
  supabaseClient = createClient(supabaseUrl, supabaseKey);
}

const LOCAL_TOKEN_KEY = 'varam_local_admin_token';

export function getAuthModeInfo() {
  const effectiveProvider =
    BACKEND_MODE === 'local_api'
      ? 'local_api'
      : AUTH_PROVIDER === 'supabase' && supabaseClient
      ? 'supabase'
      : AUTH_PROVIDER === 'firebase' && firebaseAuth
      ? 'firebase'
      : 'unconfigured';

  return {
    provider: effectiveProvider,
    configuredProvider: AUTH_PROVIDER,
    backendMode: BACKEND_MODE,
    isFirebaseReady: Boolean(firebaseAuth),
    isSupabaseReady: Boolean(supabaseClient),
    isLocalApi: BACKEND_MODE === 'local_api',
  };
}

export async function loginAdmin(email, password) {
  const info = getAuthModeInfo();

  if (info.provider === 'firebase') {
    const cred = await signInWithEmailAndPassword(firebaseAuth, email, password);
    const token = await cred.user.getIdToken();
    return {
      token,
      user: {
        uid: cred.user.uid,
        email: cred.user.email,
        displayName: cred.user.displayName || '',
      },
    };
  }

  if (info.provider === 'supabase') {
    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    return {
      token: data.session.access_token,
      user: {
        uid: data.user.id,
        email: data.user.email,
        displayName: data.user.user_metadata?.name || '',
      },
    };
  }

  if (info.provider === 'local_api') {
    const res = await fetch('/api/local/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      throw new Error(data.error || 'Authentication failed');
    }
    sessionStorage.setItem(LOCAL_TOKEN_KEY, data.token);
    return { token: data.token, user: data.user };
  }

  throw new Error(
    'Authentication provider is not configured. Please set Firebase or Supabase environment variables (or run with VITE_BACKEND_MODE=local_api).'
  );
}

export async function registerClientAuthAccount(payload) {
  const info = getAuthModeInfo();
  const { email, password } = payload;

  if (info.provider === 'local_api') {
    const res = await fetch('/api/local/auth/register-client', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      throw new Error(data.error || 'Registration failed');
    }
    sessionStorage.setItem(LOCAL_TOKEN_KEY, data.token);
    return { token: data.token, user: data.user, customer: data.customer, needsBackendProvision: false };
  }

  if (info.provider === 'firebase') {
    const cred = await createUserWithEmailAndPassword(firebaseAuth, email, password);
    const token = await cred.user.getIdToken();
    return {
      token,
      user: {
        uid: cred.user.uid,
        email: cred.user.email,
        displayName: payload.ownerName || '',
      },
      needsBackendProvision: true,
    };
  }

  if (info.provider === 'supabase') {
    const { data, error } = await supabaseClient.auth.signUp({ email, password });
    if (error) throw new Error(error.message);
    return {
      token: data.session?.access_token,
      user: { uid: data.user.id, email: data.user.email },
      needsBackendProvision: true,
    };
  }

  throw new Error('Authentication provider is not configured.');
}

export async function getActiveToken() {
  const info = getAuthModeInfo();
  if (info.provider === 'firebase' && firebaseAuth?.currentUser) {
    return firebaseAuth.currentUser.getIdToken();
  }
  if (info.provider === 'supabase' && supabaseClient) {
    const { data } = await supabaseClient.auth.getSession();
    return data.session?.access_token || null;
  }
  if (info.provider === 'local_api') {
    return sessionStorage.getItem(LOCAL_TOKEN_KEY);
  }
  return null;
}

export async function logoutAdmin() {
  const info = getAuthModeInfo();
  if (info.provider === 'firebase' && firebaseAuth) {
    await firebaseSignOut(firebaseAuth);
  } else if (info.provider === 'supabase' && supabaseClient) {
    await supabaseClient.auth.signOut();
  } else if (info.provider === 'local_api') {
    const token = sessionStorage.getItem(LOCAL_TOKEN_KEY);
    sessionStorage.removeItem(LOCAL_TOKEN_KEY);
    if (token) {
      await fetch('/api/local/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
  }
}

export async function changeAdminPassword(currentPassword, newPassword) {
  const info = getAuthModeInfo();

  if (info.provider === 'firebase' && firebaseAuth?.currentUser) {
    const user = firebaseAuth.currentUser;
    const credential = EmailAuthProvider.credential(user.email, currentPassword);
    await reauthenticateWithCredential(user, credential);
    await firebaseUpdatePassword(user, newPassword);
    return { ok: true };
  }

  if (info.provider === 'supabase' && supabaseClient) {
    const { error } = await supabaseClient.auth.updateUser({ password: newPassword });
    if (error) throw new Error(error.message);
    return { ok: true };
  }

  if (info.provider === 'local_api') {
    const token = await getActiveToken();
    const res = await fetch('/api/local/auth/change-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(data.error || 'Failed to update password');
    return data;
  }

  throw new Error('No active authentication provider.');
}

export function subscribeToAuthState(callback) {
  const info = getAuthModeInfo();

  if (info.provider === 'firebase' && firebaseAuth) {
    return onAuthStateChanged(firebaseAuth, async (user) => {
      if (user) {
        const token = await user.getIdToken();
        callback({
          authenticated: true,
          token,
          user: { uid: user.uid, email: user.email, displayName: user.displayName || '' },
        });
      } else {
        callback({ authenticated: false, token: null, user: null });
      }
    });
  }

  if (info.provider === 'supabase' && supabaseClient) {
    supabaseClient.auth.getSession().then(({ data }) => {
      if (data.session) {
        callback({
          authenticated: true,
          token: data.session.access_token,
          user: { uid: data.session.user.id, email: data.session.user.email },
        });
      } else {
        callback({ authenticated: false, token: null, user: null });
      }
    });
    const { data: listener } = supabaseClient.auth.onAuthStateChange((_event, session) => {
      if (session) {
        callback({
          authenticated: true,
          token: session.access_token,
          user: { uid: session.user.id, email: session.user.email },
        });
      } else {
        callback({ authenticated: false, token: null, user: null });
      }
    });
    return () => listener.subscription.unsubscribe();
  }

  if (info.provider === 'local_api') {
    const token = sessionStorage.getItem(LOCAL_TOKEN_KEY);
    if (!token) {
      callback({ authenticated: false, token: null, user: null });
      return () => {};
    }
    fetch('/api/local/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.ok && data.user) {
          callback({ authenticated: true, token, user: data.user });
        } else {
          sessionStorage.removeItem(LOCAL_TOKEN_KEY);
          callback({ authenticated: false, token: null, user: null });
        }
      })
      .catch(() => callback({ authenticated: false, token: null, user: null }));
    return () => {};
  }

  callback({ authenticated: false, token: null, user: null });
  return () => {};
}
