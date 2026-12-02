import { applicationDefault, cert, getApps, initializeApp, type App, type ServiceAccount } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import type { AppConfig } from './config.js';

export interface FirebaseServices {
  auth: Auth;
  db: Firestore;
}

export function createFirebaseServices(config: AppConfig): FirebaseServices | null {
  if (!config.firebaseProjectId) return null;

  let app: App | undefined = getApps().find(candidate => candidate.name === 'surestep-api');
  if (!app) {
    const credential = config.firebaseServiceAccountJson
      ? cert(JSON.parse(config.firebaseServiceAccountJson) as ServiceAccount)
      : applicationDefault();
    app = initializeApp({ credential, projectId: config.firebaseProjectId }, 'surestep-api');
  }

  return { auth: getAuth(app), db: getFirestore(app) };
}

export interface AuthVerifier {
  verify(token: string): Promise<{ uid: string; email?: string }>;
}

export function createAuthVerifier(services: FirebaseServices | null): AuthVerifier | null {
  if (!services) return null;
  return {
    async verify(token) {
      const decoded = await services.auth.verifyIdToken(token, true);
      return { uid: decoded.uid, ...(decoded.email ? { email: decoded.email } : {}) };
    },
  };
}
