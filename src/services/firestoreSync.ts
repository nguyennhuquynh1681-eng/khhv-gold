import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';
import { AdvisorProfile, AuthUser, NetworkStudentProfile } from '../types/network';
import { AppState, OverloadLevel } from '../types/unichoice';
import { computeAnalytics, normalizeAppState } from '../utils/storage';

export type TelemetryEventType =
  | 'register'
  | 'login'
  | 'behavior_test'
  | 'profile_saved'
  | 'ptxt_changed'
  | 'journal_saved'
  | 'journal_deleted'
  | 'option_saved'
  | 'option_status_changed'
  | 'proposal_accepted';

export interface FirestoreUserRecord {
  id: string;
  identifier: string;
  identifierLower: string;
  passwordHash: string;
  role: AuthUser['role'];
  fullName: string;
  school: string;
  province: string;
  region: string;
  createdAt: string;
  linkedAccountId?: string;
  studentProfile?: NetworkStudentProfile | null;
  advisorProfile?: AdvisorProfile | null;
  appState?: AppState | null;
  overloadScore?: number | null;
  overloadLevel?: OverloadLevel | null;
  isOverloaded?: boolean;
  updatedAtISO: string;
}

export interface TelemetryRecord {
  id?: string;
  userId: string;
  identifier: string;
  fullName: string;
  role: AuthUser['role'];
  school: string;
  grade: string;
  region: string;
  eventType: TelemetryEventType;
  summary: string;
  overloadScore: number | null;
  overloadLevel: OverloadLevel | null;
  isOverloaded: boolean;
  testPercentage: number | null;
  optionsCount: number;
  methodsCount: number;
  journalsCount: number;
  selectedMethodCodes: string[];
  createdAtISO: string;
}

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

export function sanitizeFirestoreDocId(raw: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '_');
  return cleaned || `id_${Date.now()}`;
}

export function computeOverloadSnapshot(state: AppState | null | undefined): {
  overloadScore: number | null;
  overloadLevel: OverloadLevel | null;
  isOverloaded: boolean;
  testPercentage: number | null;
  optionsCount: number;
  methodsCount: number;
  journalsCount: number;
  selectedMethodCodes: string[];
} {
  if (!state) {
    return {
      overloadScore: null,
      overloadLevel: null,
      isOverloaded: false,
      testPercentage: null,
      optionsCount: 0,
      methodsCount: 0,
      journalsCount: 0,
      selectedMethodCodes: [],
    };
  }
  const analytics = computeAnalytics(state);
  const ov = analytics.overloadAssessment;
  const latestTest = state.testResults && state.testResults.length > 0 ? state.testResults[0] : null;
  const activeOptions = (state.options || []).filter((o) => o.status !== 'eliminated');
  const selectedCodes = state.interestedMethodCodes || [];
  const customMethods = state.customAdmissionMethods || [];

  return {
    overloadScore: ov.score,
    overloadLevel: ov.level,
    isOverloaded: ov.level === 'moderate' || ov.level === 'high' || ov.score >= 55,
    testPercentage: latestTest ? latestTest.percentage : null,
    optionsCount: activeOptions.length,
    methodsCount: selectedCodes.length + customMethods.length,
    journalsCount: (state.journals || []).length,
    selectedMethodCodes: selectedCodes.slice(0, 20),
  };
}

export function getFriendlyFirestoreError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  const lower = msg.toLowerCase();
  if (lower.includes('permission-denied') || lower.includes('missing or insufficient permissions')) {
    return 'Firestore Security Rules hiện đang từ chối quyền đọc/ghi. Vui lòng kiểm tra Rules cho collection "users" và "telemetry" trên Firebase Console.';
  }
  if (lower.includes('offline') || lower.includes('unavailable')) {
    return 'Không thể kết nối Cloud Firestore (mất mạng hoặc dịch vụ tạm gián đoạn).';
  }
  return `Lỗi đồng bộ Firestore: ${msg}`;
}

export async function upsertUserDoc(params: {
  user: AuthUser;
  linkedAccountId?: string;
  studentProfile?: NetworkStudentProfile | null;
  advisorProfile?: AdvisorProfile | null;
  appState?: AppState | null;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const docId = sanitizeFirestoreDocId(params.user.id);
    const snap = computeOverloadSnapshot(params.appState);
    const payload = stripUndefined({
      id: params.user.id,
      identifier: params.user.identifier,
      identifierLower: params.user.identifier.trim().toLowerCase(),
      passwordHash: params.user.passwordHash,
      role: params.user.role,
      fullName: params.user.fullName,
      school: params.user.school || '',
      province: params.user.province || '',
      region: params.user.region || '',
      createdAt: params.user.createdAt,
      linkedAccountId: params.linkedAccountId || params.studentProfile?.linkedAccountId || '',
      ...(params.studentProfile !== undefined ? { studentProfile: params.studentProfile } : {}),
      ...(params.advisorProfile !== undefined ? { advisorProfile: params.advisorProfile } : {}),
      ...(params.appState !== undefined ? { appState: params.appState } : {}),
      ...(params.appState
        ? {
            overloadScore: snap.overloadScore,
            overloadLevel: snap.overloadLevel,
            isOverloaded: snap.isOverloaded,
          }
        : {}),
      updatedAtISO: new Date().toISOString(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'users', docId), payload, { merge: true });
    return { ok: true };
  } catch (err) {
    console.warn('[Firestore] upsertUserDoc failed:', err);
    return { ok: false, error: getFriendlyFirestoreError(err) };
  }
}

export async function syncStudentStateToFirestore(params: {
  user: AuthUser;
  linkedAccountId: string;
  studentProfile?: NetworkStudentProfile | null;
  appState: AppState;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  return upsertUserDoc({
    user: params.user,
    linkedAccountId: params.linkedAccountId,
    studentProfile: params.studentProfile,
    appState: params.appState,
  });
}

export async function fetchUserByIdentifier(
  identifier: string
): Promise<FirestoreUserRecord | null> {
  const cleanId = identifier.trim().toLowerCase();
  if (!cleanId) return null;
  try {
    const q = query(
      collection(db, 'users'),
      where('identifierLower', '==', cleanId),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const raw = snap.docs[0].data() as FirestoreUserRecord;
    return {
      ...raw,
      appState: raw.appState ? normalizeAppState(raw.appState) : null,
    };
  } catch (err) {
    console.warn('[Firestore] fetchUserByIdentifier failed:', err);
    throw err;
  }
}

export async function fetchUserById(userId: string): Promise<FirestoreUserRecord | null> {
  try {
    const snap = await getDoc(doc(db, 'users', sanitizeFirestoreDocId(userId)));
    if (!snap.exists()) return null;
    const raw = snap.data() as FirestoreUserRecord;
    return {
      ...raw,
      appState: raw.appState ? normalizeAppState(raw.appState) : null,
    };
  } catch (err) {
    console.warn('[Firestore] fetchUserById failed:', err);
    return null;
  }
}

export async function fetchAllUserDocs(): Promise<FirestoreUserRecord[]> {
  try {
    const q = query(collection(db, 'users'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const raw = d.data() as FirestoreUserRecord;
      return {
        ...raw,
        appState: raw.appState ? normalizeAppState(raw.appState) : null,
      };
    });
  } catch (err) {
    console.warn('[Firestore] fetchAllUserDocs failed:', err);
    return [];
  }
}

export async function recordTelemetryEvent(params: {
  user: AuthUser;
  eventType: TelemetryEventType;
  summary: string;
  state?: AppState | null;
  grade?: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const snap = computeOverloadSnapshot(params.state);
    const payload = stripUndefined({
      userId: params.user.id,
      identifier: params.user.identifier,
      fullName: params.user.fullName,
      role: params.user.role,
      school: params.user.school || '',
      grade: params.grade || params.state?.profile?.grade || '',
      region: params.user.region || '',
      eventType: params.eventType,
      summary: params.summary.slice(0, 400),
      overloadScore: snap.overloadScore,
      overloadLevel: snap.overloadLevel,
      isOverloaded: snap.isOverloaded,
      testPercentage: snap.testPercentage,
      optionsCount: snap.optionsCount,
      methodsCount: snap.methodsCount,
      journalsCount: snap.journalsCount,
      selectedMethodCodes: snap.selectedMethodCodes,
      createdAtISO: new Date().toISOString(),
      createdAt: serverTimestamp(),
    });
    await addDoc(collection(db, 'telemetry'), payload);
    return { ok: true };
  } catch (err) {
    console.warn('[Firestore] recordTelemetryEvent failed:', err);
    return { ok: false, error: getFriendlyFirestoreError(err) };
  }
}

export function subscribeUsersCollection(
  onData: (users: FirestoreUserRecord[]) => void,
  onError: (message: string) => void
): () => void {
  const q = query(collection(db, 'users'), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => {
        const raw = d.data() as FirestoreUserRecord;
        return {
          ...raw,
          appState: raw.appState ? normalizeAppState(raw.appState) : null,
        };
      });
      onData(list);
    },
    (err) => {
      onError(getFriendlyFirestoreError(err));
    }
  );
}

export function subscribeTelemetryEvents(
  onData: (events: TelemetryRecord[]) => void,
  onError: (message: string) => void
): () => void {
  const q = query(
    collection(db, 'telemetry'),
    orderBy('createdAtISO', 'desc'),
    limit(200)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<TelemetryRecord, 'id'>),
      }));
      onData(list);
    },
    (err) => {
      onError(getFriendlyFirestoreError(err));
    }
  );
}
