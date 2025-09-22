'use client';

import { 
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  sendPasswordResetEmail
} from 'firebase/auth';
import { auth, initializeFirebase } from './config';

// Firebase Auth service - simplified CMS user model
// Any authenticated user has full CMS access

export interface CMSUser {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  isAuthenticated: boolean;
}

export class FirebaseAuthService {
  private static instance: FirebaseAuthService;
  private currentUser: CMSUser | null = null;
  private authListeners: ((user: CMSUser | null) => void)[] = [];
  private unsubscribeAuth: (() => void) | null = null;

  private constructor() {}

  static getInstance(): FirebaseAuthService {
    if (!FirebaseAuthService.instance) {
      FirebaseAuthService.instance = new FirebaseAuthService();
    }
    return FirebaseAuthService.instance;
  }

  // Initialize Firebase Auth
  async initialize() {
    if (typeof window === 'undefined') return;
    
    try {
      // Initialize Firebase
      initializeFirebase();
      
      // Set up auth state listener
      this.unsubscribeAuth = onAuthStateChanged(auth, (user: User | null) => {
        const cmsUser = user ? this.userToCMSUser(user) : null;
        this.notifyAuthListeners(cmsUser);
      });
      
      console.log('Firebase Auth initialized successfully');
    } catch (error) {
      console.error('Firebase Auth initialization error:', error);
    }
  }

  private userToCMSUser(user: User): CMSUser {
    return {
      uid: user.uid,
      email: user.email || '',
      displayName: user.displayName || undefined,
      photoURL: user.photoURL || undefined,
      isAuthenticated: true,
    };
  }

  // Auth state management
  getCurrentUser(): CMSUser | null {
    return this.currentUser;
  }

  isAuthenticated(): boolean {
    return this.currentUser?.isAuthenticated || false;
  }

  // Auth listeners
  onAuthStateChanged(callback: (user: CMSUser | null) => void) {
    this.authListeners.push(callback);
    
    // Call immediately with current state
    callback(this.currentUser);
    
    // Return unsubscribe function
    return () => {
      this.authListeners = this.authListeners.filter(listener => listener !== callback);
    };
  }

  // Notify all listeners of auth state changes
  private notifyAuthListeners(user: CMSUser | null) {
    this.currentUser = user;
    this.authListeners.forEach(listener => listener(user));
  }

  // Sign in methods
  async signInWithEmail(email: string, password: string): Promise<CMSUser> {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return this.userToCMSUser(userCredential.user);
    } catch (error) {
      console.error('Email sign in error:', error);
      throw error;
    }
  }

  async signInWithGoogle(): Promise<CMSUser> {
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      return this.userToCMSUser(userCredential.user);
    } catch (error) {
      console.error('Google sign in error:', error);
      throw error;
    }
  }

  async signOut(): Promise<void> {
    try {
      await firebaseSignOut(auth);
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    }
  }

  // Password reset
  async resetPassword(email: string): Promise<void> {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error) {
      console.error('Password reset error:', error);
      throw error;
    }
  }

  // Cleanup
  destroy() {
    if (this.unsubscribeAuth) {
      this.unsubscribeAuth();
    }
  }
}

// Singleton instance
export const authService = FirebaseAuthService.getInstance();