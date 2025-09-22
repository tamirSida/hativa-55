// Main Firebase integration entry point

export { firebaseConfig, COLLECTIONS } from './config';
export { authService, type CMSUser } from './auth';
export { 
  FirestoreCMSService, 
  createFirestoreCMSService, 
  firestoreServices 
} from './firestore';

// Firebase initialization hook
export function useFirebaseInit() {
  if (typeof window === 'undefined') return;
  
  console.log('Firebase services ready for console configuration');
  console.log('Required environment variables:');
  console.log('- NEXT_PUBLIC_FIREBASE_API_KEY');
  console.log('- NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN');
  console.log('- NEXT_PUBLIC_FIREBASE_PROJECT_ID');
  console.log('- NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET');
  console.log('- NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID');
  console.log('- NEXT_PUBLIC_FIREBASE_APP_ID');
}