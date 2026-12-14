import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { initializeApp as initAdminApp, getApps as getAdminApps, cert, applicationDefault } from 'firebase-admin/app';
import { getFirestore as getAdminFirestore, Firestore as AdminFirestore } from 'firebase-admin/firestore';
import fs from 'fs';
import path from 'path';

interface AppletConfig {
  apiKey?: string;
  authDomain?: string;
  projectId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
  firestoreDatabaseId?: string;
}

let config: AppletConfig = {};
try {
  const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
  config = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as AppletConfig;
} catch (e) {
  console.error('Failed to load firebase-applet-config.json', e);
}

const firebaseConfig = {
  apiKey: config.apiKey,
  authDomain: config.authDomain,
  projectId: config.projectId,
  storageBucket: config.storageBucket,
  messagingSenderId: config.messagingSenderId,
  appId: config.appId,
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app, config.firestoreDatabaseId);

/**
 * Optional Admin SDK instance (used automatically if GOOGLE_APPLICATION_CREDENTIALS
 * or FIREBASE_SERVICE_ACCOUNT_JSON is provided so strict firestore.rules stay bypassed on server).
 */
let cachedAdminDb: AdminFirestore | null = null;
export function getAdminDb(): AdminFirestore | null {
  if (cachedAdminDb) return cachedAdminDb;

  try {
    const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    const hasAdc = Boolean(process.env.GOOGLE_APPLICATION_CREDENTIALS);
    if (!serviceAccountJson && !hasAdc) {
      return null;
    }

    if (getAdminApps().length === 0) {
      if (serviceAccountJson) {
        const parsed = JSON.parse(serviceAccountJson);
        initAdminApp({ credential: cert(parsed), projectId: config.projectId });
      } else {
        initAdminApp({ credential: applicationDefault(), projectId: config.projectId });
      }
    }

    const adminApp = getAdminApps()[0];
    cachedAdminDb = config.firestoreDatabaseId
      ? getAdminFirestore(adminApp, config.firestoreDatabaseId)
      : getAdminFirestore(adminApp);
    return cachedAdminDb;
  } catch (err) {
    console.warn('[FirebaseAdmin] Admin SDK init skipped (using Web SDK fallback):', err);
    return null;
  }
}
