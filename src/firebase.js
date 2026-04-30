// ===== DRIPLYTICS FIREBASE MODULE =====
// All Firebase Auth + Firestore logic lives here.

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  addDoc,
  collection,
  query,
  where,
  orderBy,
  getDocs,
  updateDoc,
  increment,
  serverTimestamp
} from 'firebase/firestore';

// ──────────────────────────────────────
// 🔧 FIREBASE CONFIG
// Replace these with your actual Firebase project values
// ──────────────────────────────────────
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// ──────────────────────────────────────
// 🔐 AUTH FUNCTIONS
// ──────────────────────────────────────

/**
 * Sign up a new user with email/password.
 * Creates a Firestore user profile document with 10 free trial credits.
 */
export async function signUp(email, password, profileData) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const uid = cred.user.uid;

  await setDoc(doc(db, 'users', uid), {
    name: profileData.name || '',
    businessName: profileData.businessName || '',
    phone: profileData.phone || '',
    city: profileData.city || '',
    businessType: profileData.businessType || 'Distributor',
    email: email,
    trialCredits: 10,
    createdAt: serverTimestamp()
  });

  return cred.user;
}

/**
 * Log in an existing user.
 */
export async function logIn(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

/**
 * Sign out the current user.
 */
export async function logOutUser() {
  await signOut(auth);
}

/**
 * Listen for auth state changes.
 * Returns the unsubscribe function.
 */
export function onAuthChange(callback) {
  return onAuthStateChanged(auth, callback);
}

// ──────────────────────────────────────
// 👤 USER PROFILE FUNCTIONS
// ──────────────────────────────────────

/**
 * Get user profile from Firestore.
 */
export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  if (snap.exists()) {
    return { id: snap.id, ...snap.data() };
  }
  return null;
}

/**
 * Update user profile fields.
 */
export async function updateUserProfile(uid, data) {
  await updateDoc(doc(db, 'users', uid), data);
}

/**
 * Deduct one trial credit from user.
 */
export async function deductCredit(uid) {
  await updateDoc(doc(db, 'users', uid), {
    trialCredits: increment(-1)
  });
}

// ──────────────────────────────────────
// 📊 REPORT FUNCTIONS
// ──────────────────────────────────────

/**
 * Save a report to Firestore.
 * Caps rawData at 500 rows to stay within Firestore doc size limits.
 */
export async function saveReport(uid, reportData) {
  const docRef = await addDoc(collection(db, 'reports'), {
    userId: uid,
    fileName: reportData.fileName || 'Untitled',
    rawData: (reportData.rawData || []).slice(0, 500),
    analytics: reportData.analytics || {},
    createdAt: serverTimestamp()
  });
  return docRef.id;
}

/**
 * Get all reports for a user, sorted newest first.
 */
export async function getUserReports(uid) {
  const q = query(
    collection(db, 'reports'),
    where('userId', '==', uid),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}
