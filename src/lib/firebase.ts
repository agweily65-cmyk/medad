import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const ADMIN_EMAIL = 'agweily65@gmail.com';

export function isAuthorizedAdmin(user: User | null): boolean {
  if (!user || !user.emailVerified) return false;
  return (user.email || '').trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();
}

export function getAuthErrorDetails(err: unknown): { message: string; code: string } {
  const code =
    typeof err === 'object' && err !== null && 'code' in err && typeof err.code === 'string'
      ? err.code
      : '';
  const host = typeof window !== 'undefined' ? window.location.hostname : '';

  switch (code) {
    case 'auth/popup-blocked':
      return {
        code,
        message:
          'المتصفح منع فتح نافذة تسجيل الدخول المنبثقة. اسمح بالنوافذ المنبثقة لهذا الموقع، أو افتح التطبيق في تبويب مستقل ثم جرّب مرة أخرى.',
      };
    case 'auth/popup-closed-by-user':
      return {
        code,
        message: 'تم إغلاق نافذة تسجيل الدخول قبل إتمام الاختيار. اضغط الزر مجدداً واختر حسابك.',
      };
    case 'auth/cancelled-popup-request':
      return {
        code,
        message: 'تم إلغاء الطلب بسبب فتح أكثر من نافذة في وقت واحد. انتظر لحظة ثم اضغط مرة واحدة فقط.',
      };
    case 'auth/unauthorized-domain':
      return {
        code,
        message: `النطاق الحالي (${host}) غير مضاف ضمن النطاقات المصرح بها (Authorized domains) في إعدادات Firebase Authentication. أضفه من لوحة تحكم Firebase ثم أعد المحاولة.`,
      };
    case 'auth/operation-not-allowed':
      return {
        code,
        message: 'تسجيل الدخول بحساب Google غير مفعّل في مشروع Firebase. يرجى تفعيله من قسم Authentication → Sign-in method.',
      };
    case 'auth/network-request-failed':
      return {
        code,
        message: 'تعذّر الاتصال بخدمات Google. تحقق من اتصال الإنترنت أو تعطيل مانع الإعلانات مؤقتاً.',
      };
    case 'auth/web-storage-unsupported':
      return {
        code,
        message: 'المتصفح يمنع تخزين الجلسة داخل الإطار الحالي. افتح المنصة في تبويب جديد مستقل لتسجيل الدخول.',
      };
    default: {
      const raw = err instanceof Error ? err.message : '';
      return {
        code: code || 'auth/unknown',
        message: raw
          ? `تعذّر إتمام تسجيل الدخول (${code || 'خطأ غير متوقع'}). إذا كنت داخل نافذة المعاينة، افتح المنصة في تبويب جديد ثم أعد المحاولة.`
          : 'تعذّر إتمام تسجيل الدخول بحساب Google. جرّب فتح المنصة في تبويب جديد مستقل.',
      };
    }
  }
}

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
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;
export async function testConnection(): Promise<void> {
  if (connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'settings', 'public'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export async function signInAdminWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

export function sanitizeId(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 100);
  return cleaned || `item-${Date.now()}`;
}

export function formatArabicDate(date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}
