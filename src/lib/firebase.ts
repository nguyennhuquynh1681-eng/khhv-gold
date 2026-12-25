import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import { Auth, getAuth } from 'firebase/auth';
import { Firestore, doc, getDocFromServer, getFirestore } from 'firebase/firestore';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export interface FirebaseConfigStatus {
  isConfigured: boolean;
  missingKeys: string[];
  databaseId: string;
  error: string | null;
}

export interface FirebaseConnectionCheckResult {
  ok: boolean;
  status: 'unconfigured' | 'connected' | 'permission_denied' | 'offline' | 'error';
  message: string;
  missingKeys?: string[];
}

const REQUIRED_ENV_ENTRIES = [
  ['VITE_FIREBASE_API_KEY', import.meta.env.VITE_FIREBASE_API_KEY],
  ['VITE_FIREBASE_AUTH_DOMAIN', import.meta.env.VITE_FIREBASE_AUTH_DOMAIN],
  ['VITE_FIREBASE_PROJECT_ID', import.meta.env.VITE_FIREBASE_PROJECT_ID],
  ['VITE_FIREBASE_STORAGE_BUCKET', import.meta.env.VITE_FIREBASE_STORAGE_BUCKET],
  ['VITE_FIREBASE_MESSAGING_SENDER_ID', import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID],
  ['VITE_FIREBASE_APP_ID', import.meta.env.VITE_FIREBASE_APP_ID],
] as const;

const PLACEHOLDER_PREFIXES = ['MY_', 'YOUR_', '<', 'REPLACE_'];

function cleanEnvValue(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  const upper = trimmed.toUpperCase();
  if (PLACEHOLDER_PREFIXES.some((prefix) => upper.startsWith(prefix))) {
    return '';
  }
  return trimmed;
}

const missingKeys: string[] = [];
for (const [key, rawValue] of REQUIRED_ENV_ENTRIES) {
  if (!cleanEnvValue(rawValue)) {
    missingKeys.push(key);
  }
}

const databaseId = cleanEnvValue(import.meta.env.VITE_FIREBASE_DATABASE_ID) || '(default)';
const measurementId = cleanEnvValue(import.meta.env.VITE_FIREBASE_MEASUREMENT_ID) || undefined;

const firebaseConfig = {
  apiKey: cleanEnvValue(import.meta.env.VITE_FIREBASE_API_KEY),
  authDomain: cleanEnvValue(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN),
  projectId: cleanEnvValue(import.meta.env.VITE_FIREBASE_PROJECT_ID),
  storageBucket: cleanEnvValue(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET),
  messagingSenderId: cleanEnvValue(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID),
  appId: cleanEnvValue(import.meta.env.VITE_FIREBASE_APP_ID),
  ...(measurementId ? { measurementId } : {}),
};

let initializedApp: FirebaseApp | null = null;
let initializedAuth: Auth | null = null;
let initializedDb: Firestore | null = null;
let initError: string | null = null;

if (missingKeys.length > 0) {
  initError = `Thiếu cấu hình Firebase môi trường: ${missingKeys.join(', ')}. Vui lòng bổ sung các biến VITE_FIREBASE_* vào tệp môi trường (.env hoặc Settings > Secrets).`;
} else {
  try {
    initializedApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    initializedAuth = getAuth(initializedApp);
    initializedDb = getFirestore(initializedApp, databaseId);
  } catch (err) {
    initError =
      err instanceof Error
        ? `Không thể khởi tạo Firebase SDK: ${err.message}`
        : 'Không thể khởi tạo Firebase SDK do lỗi cấu hình không xác định.';
  }
}

export const firebaseConfigStatus: FirebaseConfigStatus = {
  isConfigured: Boolean(initializedApp && initializedAuth && initializedDb && !initError),
  missingKeys,
  databaseId,
  error: initError,
};

export const firebaseApp: FirebaseApp | null = initializedApp;
export const auth: Auth | null = initializedAuth;
export const db: Firestore | null = initializedDb;

export function getFirebaseConfigErrorMessage(): string | null {
  return firebaseConfigStatus.error;
}

export function assertFirebaseReady(): {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
} {
  if (!firebaseApp || !auth || !db) {
    throw new Error(
      firebaseConfigStatus.error ||
        'Firebase chưa sẵn sàng. Vui lòng kiểm tra cấu hình VITE_FIREBASE_* trước khi thực hiện thao tác.'
    );
  }
  return { app: firebaseApp, auth, db };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const currentUser = auth?.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid ?? null,
      email: currentUser?.email ?? null,
      emailVerified: currentUser?.emailVerified ?? null,
      isAnonymous: currentUser?.isAnonymous ?? null,
      tenantId: currentUser?.tenantId ?? null,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) ?? [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Kiểm tra kết nối đọc tới Cloud Firestore (chỉ gọi thủ công khi cần chẩn đoán).
 * Không tạo collection/document và không ghi dữ liệu thật.
 */
export async function checkFirebaseConnection(): Promise<FirebaseConnectionCheckResult> {
  if (!firebaseConfigStatus.isConfigured || !db) {
    return {
      ok: false,
      status: 'unconfigured',
      message:
        firebaseConfigStatus.error ||
        'Chưa cấu hình đầy đủ biến môi trường VITE_FIREBASE_*.',
      missingKeys: firebaseConfigStatus.missingKeys,
    };
  }

  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return {
      ok: true,
      status: 'connected',
      message: `Kết nối Cloud Firestore (${firebaseConfigStatus.databaseId}) thành công.`,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const lower = message.toLowerCase();

    if (lower.includes('the client is offline') || lower.includes('unavailable')) {
      return {
        ok: false,
        status: 'offline',
        message:
          'Không thể kết nối máy chủ Cloud Firestore. Vui lòng kiểm tra mạng, Project ID và trạng thái database (default).',
      };
    }

    if (lower.includes('permission') || lower.includes('permission-denied')) {
      return {
        ok: true,
        status: 'permission_denied',
        message:
          'Đã kết nối tới máy chủ Cloud Firestore, nhưng Firestore Security Rules hiện tại đang chặn đọc đường dẫn kiểm tra (bình thường nếu rules chưa mở cho công khai).',
      };
    }

    return {
      ok: false,
      status: 'error',
      message: `Lỗi kiểm tra kết nối Cloud Firestore: ${message}`,
    };
  }
}
