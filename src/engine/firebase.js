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
  deleteDoc,
  collection,
  onSnapshot,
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
      const userRef = doc(db, 'users', fbUser.uid);
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        const data = snap.data();
        role = data.role === 'admin' ? 'admin' : 'student';
        savedSettings = data.settings || null;
      } else {
        // Auto-create user document if user registered before Firestore rules were published
        await setDoc(userRef, {
          name: fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
          email: fbUser.email,
          role: 'student',
          createdAt: serverTimestamp(),
          settings: {},
        });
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

/**
 * Tracks real-time active users in Firestore `presence/{sessionId}` collection.
 * Refreshes every 40 seconds and cleans up on tab close / logout.
 */
export function startPresenceHeartbeat(user) {
  if (!db) return () => {};
  const sessionId =
    user?.uid ||
    sessionStorage.getItem('rtl_session_id') ||
    (() => {
      const id = `guest_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      sessionStorage.setItem('rtl_session_id', id);
      return id;
    })();

  const ref = doc(db, 'presence', sessionId);
  const ping = () => {
    setDoc(
      ref,
      {
        uid: user?.uid || null,
        name: user?.name || 'Guest',
        role: user?.role || 'guest',
        lastSeenMs: Date.now(),
        lastSeen: serverTimestamp(),
      },
      { merge: true }
    ).catch(() => {});
  };

  ping();
  const interval = setInterval(ping, 40000);
  const handleUnload = () => {
    deleteDoc(ref).catch(() => {});
  };
  window.addEventListener('beforeunload', handleUnload);

  return () => {
    clearInterval(interval);
    window.removeEventListener('beforeunload', handleUnload);
    deleteDoc(ref).catch(() => {});
  };
}

/**
 * Real-time Admin listener for Total Registered Users + Live Active Online Users.
 */
export function subscribeRealtimeUserStats(callback) {
  if (!db) {
    callback({ totalUsers: 0, onlineNow: 1, usersList: [] });
    return () => {};
  }

  let state = { totalUsers: 0, onlineNow: 1, usersList: [] };
  const emit = () => callback({ ...state });

  const unsubUsers = onSnapshot(
    collection(db, 'users'),
    (snap) => {
      const list = snap.docs.map((d) => ({
        uid: d.id,
        name: d.data().name || 'User',
        email: d.data().email || '',
        role: d.data().role || 'student',
      }));
      state.totalUsers = list.length;
      state.usersList = list;
      emit();
    },
    () => {}
  );

  const unsubPresence = onSnapshot(
    collection(db, 'presence'),
    (snap) => {
      const now = Date.now();
      const active = snap.docs.filter((d) => {
        const ms = d.data().lastSeenMs || 0;
        return now - ms < 120000; // active within last 2 minutes
      });
      state.onlineNow = Math.max(1, active.length);
      emit();
    },
    () => {}
  );

  return () => {
    unsubUsers();
    unsubPresence();
  };
}

/**
 * Allows an Admin to manually create a new Firebase Auth user (with student or admin role)
 * using a secondary Firebase App instance so the Admin stays signed in!
 */
export async function adminCreateUserAccount({ name, email, password, role = 'student' }) {
  if (!db || !isFirebaseConfigured()) {
    throw new Error('Firebase কনফিগার করা নেই।');
  }
  const cleanEmail = email.trim();
  const cleanName = name.trim() || cleanEmail.split('@')[0];
  if (!cleanEmail || !password || password.length < 6) {
    throw new Error('সঠিক ইমেইল এবং কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন।');
  }

  let secondaryApp;
  try {
    secondaryApp = initializeApp(firebaseConfig, `admin-creator-${Date.now()}`);
    const secondaryAuth = getAuth(secondaryApp);
    const cred = await createUserWithEmailAndPassword(secondaryAuth, cleanEmail, password);
    await updateProfile(cred.user, { displayName: cleanName });
    // Save user doc using primary (Admin-authenticated) Firestore instance
    await setDoc(doc(db, 'users', cred.user.uid), {
      name: cleanName,
      email: cred.user.email,
      role: role === 'admin' ? 'admin' : 'student',
      createdAt: serverTimestamp(),
      createdByAdmin: true,
      settings: {},
    });
    await signOut(secondaryAuth);
    return { uid: cred.user.uid, name: cleanName, email: cred.user.email, role };
  } finally {
    if (secondaryApp) {
      import('firebase/app').then(({ deleteApp }) => deleteApp(secondaryApp).catch(() => {}));
    }
  }
}

export async function adminUpdateUserRole(uid, nextRole) {
  if (!db || !uid) return;
  await setDoc(
    doc(db, 'users', uid),
    { role: nextRole === 'admin' ? 'admin' : 'student', updatedAt: serverTimestamp() },
    { merge: true }
  );
}
