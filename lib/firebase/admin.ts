// Re-export client-side Firebase for admin operations
// Note: In production, you'd use Firebase Admin SDK for server-side operations
// This setup works for client-side admin operations

export { auth, db } from './config';
export { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged 
} from 'firebase/auth';

export {
  doc,
  setDoc,
  getDoc,
  getDocs,
  collection,
  query,
  where,
  orderBy,
  serverTimestamp,
  deleteDoc,
  updateDoc
} from 'firebase/firestore';