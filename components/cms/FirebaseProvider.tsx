'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService, type CMSUser } from '@/lib/firebase';
import FirebaseCMSServiceFactory from '@/lib/cms/firebase-services';

interface FirebaseContextType {
  user: CMSUser | null;
  isLoading: boolean;
  isInitialized: boolean;
  signOut: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextType>({
  user: null,
  isLoading: true,
  isInitialized: false,
  signOut: async () => {},
});

export function useFirebase() {
  return useContext(FirebaseContext);
}

interface FirebaseProviderProps {
  children: React.ReactNode;
}

export default function FirebaseProvider({ children }: FirebaseProviderProps) {
  const [user, setUser] = useState<CMSUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    initializeFirebase();
  }, []);

  const initializeFirebase = async () => {
    try {
      // Initialize Firebase console message
      if (typeof window !== 'undefined') {
        console.log('Firebase services ready for console configuration');
        console.log('Required environment variables:');
        console.log('- NEXT_PUBLIC_FIREBASE_API_KEY');
        console.log('- NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN');
        console.log('- NEXT_PUBLIC_FIREBASE_PROJECT_ID');
        console.log('- NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET');
        console.log('- NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID');
        console.log('- NEXT_PUBLIC_FIREBASE_APP_ID');
      }
      
      // Initialize Firebase Auth service
      await authService.initialize();
      
      // Initialize Firebase CMS services
      await FirebaseCMSServiceFactory.initializeAll();
      
      // Set up auth state listener
      const unsubscribe = authService.onAuthStateChanged((user) => {
        setUser(user);
        setIsLoading(false);
      });

      setIsInitialized(true);
      setIsLoading(false);

      return unsubscribe;
    } catch (error) {
      console.error('Firebase initialization error:', error);
      setIsLoading(false);
      setIsInitialized(true); // Still allow app to work with defaults
    }
  };

  const signOut = async () => {
    try {
      await authService.signOut();
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const value: FirebaseContextType = {
    user,
    isLoading,
    isInitialized,
    signOut,
  };

  return (
    <FirebaseContext.Provider value={value}>
      {children}
    </FirebaseContext.Provider>
  );
}