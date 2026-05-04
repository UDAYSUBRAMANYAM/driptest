// ===== DRIPLYTICS FIREBASE MODULE =====
// All Firebase Auth + Firestore logic lives here.

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup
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

const googleProvider = new GoogleAuthProvider();

// ──────────────────────────────────────
// 🔐 AUTH FUNCTIONS
// ──────────────────────────────────────

/**
 * Sign up a new user with email/password.
 * Saves full business profile to Firestore with 100 trial credits.
 */
export async function signUp(email, password, profileData = {}) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const uid = cred.user.uid;

  await setDoc(doc(db, 'users', uid), {
    name: profileData.name || '',
    businessName: profileData.businessName || '',
    phone: profileData.phone || '',
    city: profileData.city || '',
    email: email,
    businessType: profileData.businessType || 'Distributor',
    fmcgCategory: profileData.fmcgCategory || '',
    skuCapacity: profileData.skuCapacity || '',
    monthlyRevenue: profileData.monthlyRevenue || '',
    distributionArea: profileData.distributionArea || '',
    trialCredits: 100,
    isPremiumUser: false,
    createdAt: serverTimestamp()
  });

  return cred.user;
}

/**
 * Log in an existing user with email + password.
 */
export async function logIn(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

/**
 * Sign in / sign up via Google.
 * If the user is new, creates a Firestore profile with default fields.
 */
export async function signInWithGoogle() {
  const cred = await signInWithPopup(auth, googleProvider);
  const uid = cred.user.uid;

  // Check if profile already exists
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) {
    // First-time Google user — create minimal profile
    await setDoc(doc(db, 'users', uid), {
      name: cred.user.displayName || '',
      businessName: '',
      phone: '',
      city: '',
      email: cred.user.email || '',
      businessType: 'Distributor',
      fmcgCategory: '',
      skuCapacity: '',
      monthlyRevenue: '',
      distributionArea: '',
      trialCredits: 100,
      isPremiumUser: false,
      createdAt: serverTimestamp()
    });
  }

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

// ──────────────────────────────────────
// 🔗 COLUMN MAPPING FUNCTIONS
// ──────────────────────────────────────

/**
 * Save user's column mapping to Firestore.
 * So returning users don't need to remap their CSV columns.
 */
export async function saveUserMapping(uid, mapping) {
  await setDoc(doc(db, 'mappings', uid), {
    mapping,
    updatedAt: serverTimestamp()
  }, { merge: true });
}

/**
 * Load user's saved column mapping from Firestore.
 */
export async function getUserMapping(uid) {
  const snap = await getDoc(doc(db, 'mappings', uid));
  if (snap.exists()) {
    return snap.data().mapping || {};
  }
  return {};
}

// ──────────────────────────────────────
// 💡 INSIGHTS CRUD FUNCTIONS
// ──────────────────────────────────────

/**
 * Save an AI insight to Firestore.
 */
export async function saveInsight(uid, insightData) {
  const docRef = await addDoc(collection(db, 'insights'), {
    userId: uid,
    title: insightData.title || '',
    content: insightData.content || '',
    type: insightData.type || 'general',
    kpiSnapshot: insightData.kpiSnapshot || {},
    reportId: insightData.reportId || null,
    createdAt: serverTimestamp()
  });
  return docRef.id;
}

/**
 * Get all insights for a user, sorted newest first.
 */
export async function getUserInsights(uid) {
  const q = query(
    collection(db, 'insights'),
    where('userId', '==', uid),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/**
 * Update an existing insight.
 */
export async function updateInsight(insightId, data) {
  await updateDoc(doc(db, 'insights', insightId), {
    ...data,
    updatedAt: serverTimestamp()
  });
}

/**
 * Delete an insight from Firestore.
 */
export async function deleteInsight(insightId) {
  const { deleteDoc } = await import('firebase/firestore');
  await deleteDoc(doc(db, 'insights', insightId));
}

// ──────────────────────────────────────
// 📦 DATASET STORAGE (named, by user)
// ──────────────────────────────────────

export async function saveDataset(uid, datasetName, payload) {
  const mainRef = await addDoc(collection(db, 'datasets'), {
    userId: uid,
    name: datasetName,
    fileName: payload.fileName || datasetName,
    mapping: payload.mapping || {},
    kpis: payload.kpis || {},
    advancedKPIs: payload.advancedKPIs || {},
    rowCount: (payload.normalizedData || []).length,
    tableNames: (payload.tables || []).map(t => t.name),
    createdAt: serverTimestamp()
  });
  const rows = payload.normalizedData || [];
  for (let i = 0; i < rows.length; i += 500) {
    await addDoc(collection(db, 'datasets', mainRef.id, 'data'), {
      chunk: Math.floor(i / 500), rows: rows.slice(i, i + 500), createdAt: serverTimestamp()
    });
  }
  return mainRef.id;
}

export async function getUserDatasets(uid) {
  const q = query(collection(db, 'datasets'), where('userId', '==', uid), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getDataset(datasetId) {
  const mainSnap = await getDoc(doc(db, 'datasets', datasetId));
  if (!mainSnap.exists()) return null;
  const meta = { id: mainSnap.id, ...mainSnap.data() };
  const dataSnap = await getDocs(query(collection(db, 'datasets', datasetId, 'data'), orderBy('chunk')));
  return { ...meta, normalizedData: dataSnap.docs.flatMap(d => d.data().rows || []) };
}

export async function getDatasetByName(uid, name) {
  const q = query(collection(db, 'datasets'), where('userId', '==', uid), where('name', '==', name), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return getDataset(snap.docs[0].id);
}

export async function deleteDataset(datasetId) {
  const { deleteDoc } = await import('firebase/firestore');
  const dataSnap = await getDocs(collection(db, 'datasets', datasetId, 'data'));
  await Promise.all(dataSnap.docs.map(d => deleteDoc(d.ref)));
  await deleteDoc(doc(db, 'datasets', datasetId));
}

export async function renameDataset(datasetId, newName) {
  await updateDoc(doc(db, 'datasets', datasetId), { name: newName, updatedAt: serverTimestamp() });
}


