import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import { Auth, getAuth } from 'firebase/auth';
import { Firestore, getFirestore } from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDCCj40Pl80VDpfTMh3Ls2ybMyjrfTlJl4',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'an-tam-tuyen-sinh.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'an-tam-tuyen-sinh',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'an-tam-tuyen-sinh.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '191213720542',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:191213720542:web:e270e5f814b30449ba834f',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-YNHJ121R91',
};

const databaseId = import.meta.env.VITE_FIREBASE_DATABASE_ID || '(default)';

export const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth: Auth = getAuth(app);
export const db: Firestore = getFirestore(app, databaseId);
