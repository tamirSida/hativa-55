'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { authService, type CMSUser } from '@/lib/firebase/auth';

interface AdminContextType {
  user: CMSUser | null;
  isAdminMode: boolean;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  toggleAdminMode: () => void;
  setAdminMode: (enabled: boolean) => void;
}

const AdminContext = createContext<AdminContextType | null>(null);

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    // Return a default context instead of throwing error
    return {
      user: null,
      isAdminMode: false,
      isLoading: false,
      signIn: async () => {},
      signOut: async () => {},
      toggleAdminMode: () => {},
      setAdminMode: () => {},
    };
  }
  return context;
}

interface AdminProviderProps {
  children: ReactNode;
}

export function AdminProvider({ children }: AdminProviderProps) {
  const [user, setUser] = useState<CMSUser | null>(null);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initialize auth service and listen for auth changes
    const initAuth = async () => {
      try {
        await authService.initialize();
        
        // Listen for auth state changes
        const unsubscribe = authService.onAuthStateChanged(async (user) => {
          setUser(user);
          setIsLoading(false);
          
          // Reset admin mode when user signs out
          if (!user) {
            setIsAdminMode(false);
          } else {
            // Auto-create admin user record if it doesn't exist (like alpha-bet)
            try {
              const { db } = await import('@/lib/firebase/config');
              const { doc, getDoc, setDoc, serverTimestamp } = await import('firebase/firestore');
              
              const adminUserRef = doc(db, 'adminUsers', user.uid);
              const adminUserDoc = await getDoc(adminUserRef);
              
              if (!adminUserDoc.exists()) {
                // Create admin user record for first-time login
                const adminUserData: Record<string, unknown> = {
                  uid: user.uid,
                  email: user.email,
                  createdAt: serverTimestamp(),
                  isActive: true,
                  role: 'admin',
                  lastLogin: serverTimestamp()
                };

                // Only add displayName if it has a value
                if (user.displayName && user.displayName.trim()) {
                  adminUserData.displayName = user.displayName.trim();
                }

                await setDoc(adminUserRef, adminUserData);
                console.log('Admin user record created for:', user.email);
              } else {
                // Update last login
                const { updateDoc } = await import('firebase/firestore');
                await updateDoc(adminUserRef, {
                  lastLogin: serverTimestamp()
                });
              }
            } catch (error) {
              console.error('Error managing admin user record:', error);
            }
          }
        });

        return unsubscribe;
      } catch (error) {
        console.error('Admin auth initialization error:', error);
        setIsLoading(false);
      }
    };

    initAuth();
  }, [isAdminMode]);

  // Check for admin mode in URL parameters (discrete access)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('admin') === 'true' || urlParams.get('edit') === 'true') {
        setIsAdminMode(true);
      }
    }
  }, []);

  // Reset admin mode if user is not logged in
  useEffect(() => {
    if (!user) {
      setIsAdminMode(false);
    }
  }, [user]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('adminMode', isAdminMode.toString());
    }
  }, [isAdminMode]);

  const signIn = async (email: string, password: string) => {
    try {
      await authService.signInWithEmail(email, password);
    } catch (error) {
      console.error('Sign in error:', error);
      throw error;
    }
  };


  const signOut = async () => {
    try {
      await authService.signOut();
      setIsAdminMode(false);
      // Clear localStorage when signing out
      if (typeof window !== 'undefined') {
        localStorage.removeItem('adminMode');
      }
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    }
  };

  const toggleAdminMode = () => {
    setIsAdminMode(prev => !prev);
  };

  const setAdminMode = (enabled: boolean) => {
    setIsAdminMode(enabled);
  };

  const value: AdminContextType = {
    user,
    isAdminMode: isAdminMode && !!user,
    isLoading,
    signIn,
    signOut,
    toggleAdminMode,
    setAdminMode,
  };

  return (
    <AdminContext.Provider value={value}>
      {children}
    </AdminContext.Provider>
  );
}