import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getAuth, Auth } from 'firebase/auth';

// Firebase configuration
export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialize Firebase (singleton pattern)
let app: FirebaseApp;
let db: Firestore;
let auth: Auth;

export function initializeFirebase() {
  if (getApps().length === 0) {
    app = initializeApp(firebaseConfig);
  } else {
    app = getApps()[0];
  }
  
  db = getFirestore(app);
  auth = getAuth(app);
  
  console.log('Firebase initialized successfully with project:', firebaseConfig.projectId);
  
  return { app, db, auth };
}

// Export initialized instances
export { app, db, auth };

// Firestore collection names
export const COLLECTIONS = {
  HERO_SECTIONS: 'heroSections',
  NAVIGATION_ITEMS: 'navigationItems',
  CONTENT_SECTIONS: 'contentSections',
  MEMORIAL_EVENTS: 'memorialEvents',
  CONTACT_INFO: 'contactInfo',
  CONTACT_FORMS: 'contactForms',
  DONATION_INFO: 'donationInfo',
  SCHOLARSHIP_INFO: 'scholarshipInfo',
  PAGE_CONFIG: 'pageConfig',
} as const;