import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import { getDownloadURL, getStorage, ref, uploadBytesResumable } from 'firebase/storage';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function getAuthErrorMessage(err: unknown, lang: 'en' | 'so'): string {
  const code = (err as { code?: string })?.code || '';
  if (code === 'auth/network-request-failed') {
    return lang === 'so'
      ? 'Xiriirka internetka ama Firebase Auth ayaa go’ay (network-request-failed). Fadlan hubi internetkaaga, dami ad-blocker-ka haddii uu shidan yahay, kadibna mar kale guji Continue with Google.'
      : 'Connection to Firebase Auth failed (network-request-failed). Please check your internet connection, disable any ad/tracker blocker for googleapis.com, and try again.';
  }
  if (code === 'auth/popup-blocked') {
    return lang === 'so'
      ? 'Browser-ka ayaa xiray daaqadda Google Sign-In. Fadlan oggolow popups kadibna mar kale isku day.'
      : 'Your browser blocked the Google Sign-In popup. Please allow popups for this site and try again.';
  }
  if (code === 'auth/popup-closed-by-user') {
    return lang === 'so'
      ? 'Daaqadda Google Sign-In waa la xiray ka hor inta aan la dhammeystirin.'
      : 'Sign-in window was closed before completing login.';
  }
  if (code === 'auth/operation-not-allowed') {
    return lang === 'so'
      ? 'Email/Password weli lagama furin Firebase Console. Fadlan ku soo gal badhanka Google ee kore, ama ka fur Email/Password qaybta Firebase Console → Authentication → Sign-in method.'
      : 'Email/Password sign-in is not yet enabled in Firebase Console. Please use Continue with Google above, or enable Email/Password in Firebase Console → Authentication → Sign-in method.';
  }
  return err instanceof Error ? err.message : 'Authentication failed.';
}

export const BOOTSTRAPPED_ADMIN_EMAIL = 'cabdicziiz23@gmail.com';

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
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration. Firestore client is offline.');
      return false;
    }
    return true;
  }
}

export function uploadProductImage(
  file: File,
  productId: string,
  onProgress?: (percent: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storageRef = ref(storage, `products/${productId}_${Date.now()}_${safeName}`);
    const uploadTask = uploadBytesResumable(storageRef, file, {
      contentType: file.type || 'image/jpeg',
    });

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        if (onProgress && snapshot.totalBytes > 0) {
          const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          onProgress(pct);
        }
      },
      (error) => {
        reject(error);
      },
      async () => {
        try {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(url);
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}

void testConnection();
