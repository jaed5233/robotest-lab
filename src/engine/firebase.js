import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyBl5mta4GXmGkJ_adTm1FBQv7ZgNcoJVXg',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'robotest-eee0f.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'robotest-eee0f',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'robotest-eee0f.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '864910436765',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:864910436765:web:75a00e4b9b669ace4c6774',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-5WYSNVGPX4',
};

export function isFirebaseConfigured() {
  return Boolean(
    firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
  );
}

let app = null;
let auth = null;
let db = null;

if (isFirebaseConfigured()) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

export async function firebaseSignIn(email, password) {
  if (!auth) throw new Error('Firebase কনফিগার করা হয়নি।');
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return cred.user;
}

export async function firebaseSignUp(name, email, password) {
  if (!auth || !db) throw new Error('Firebase কনফিগার করা হয়নি।');
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  if (name.trim()) {
    await updateProfile(cred.user, { displayName: name.trim() });
  }
  // Create user document with student role (admin role can ONLY be set in Firebase Console)
  await setDoc(
    doc(db, 'users', cred.user.uid),
    {
      name: name.trim() || email.split('@')[0],
      email: cred.user.email,
      role: 'student',
      createdAt: serverTimestamp(),
      settings: {},
    },
    { merge: true }
  );
  return cred.user;
}

export async function firebaseResetPassword(email) {
  if (!auth) throw new Error('Firebase কনফিগার করা হয়নি।');
  await sendPasswordResetEmail(auth, email.trim());
}

export async function firebaseSignOut() {
  if (!auth) return;
  await signOut(auth);
}

export function subscribeFirebaseAuth(callback) {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, async (fbUser) => {
    if (!fbUser) {
      callback(null);
      return;
    }
    let role = 'student';
    let savedSettings = null;
    try {
      const snap = await getDoc(doc(db, 'users', fbUser.uid));
      if (snap.exists()) {
        const data = snap.data();
        role = data.role === 'admin' ? 'admin' : 'student';
        savedSettings = data.settings || null;
      }
    } catch {
      // Firestore rules or offline fallback
    }
    callback({
      uid: fbUser.uid,
      email: fbUser.email,
      name: fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
      role,
      savedSettings,
    });
  });
}

export async function saveUserSettingsToCloud(uid, settings) {
  if (!db || !uid) return;
  try {
    await setDoc(
      doc(db, 'users', uid),
      {
        settings,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch {
    // ignore offline errors; localStorage still caches locally
  }
}

export async function loadAdminConfigFromCloud() {
  if (!db) return null;
  try {
    const snap = await getDoc(doc(db, 'config', 'admin'));
    return snap.exists() ? snap.data() : null;
  } catch {
    return null;
  }
}

export async function saveAdminConfigToCloud(config) {
  if (!db) return;
  try {
    await setDoc(doc(db, 'config', 'admin'), {
      ...config,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // non-admin or offline
  }
}
