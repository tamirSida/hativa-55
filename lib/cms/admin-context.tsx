'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { authService, type CMSUser } from '@/lib/firebase/auth';

interface AdminContextType {
  user: CMSUser | null;
  isAdminMode: boolean;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  toggleAdminMode: () => void;
  setAdminMode: (enabled: boolean) => void;
}

const AdminContext = createContext<AdminContextType | null>(null);

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within AdminProvider');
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
        const unsubscribe = authService.onAuthStateChanged((user) => {
          setUser(user);
          setIsLoading(false);
          
          // Auto-enable admin mode when user signs in
          if (user && !isAdminMode) {
            setIsAdminMode(true);
          } else if (!user && isAdminMode) {
            setIsAdminMode(false);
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

  // Persist admin mode state in localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedAdminMode = localStorage.getItem('adminMode');
      if (savedAdminMode === 'true' && user) {
        setIsAdminMode(true);
      }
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

  const signInWithGoogle = async () => {
    try {
      await authService.signInWithGoogle();
    } catch (error) {
      console.error('Google sign in error:', error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await authService.signOut();
      setIsAdminMode(false);
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    }
  };

  const toggleAdminMode = () => {
    setIsAdminMode(!isAdminMode);
  };

  const setAdminMode = (enabled: boolean) => {
    setIsAdminMode(enabled);
  };

  const value: AdminContextType = {
    user,
    isAdminMode: isAdminMode && !!user, // Only enable admin mode if user is authenticated
    isLoading,
    signIn,
    signInWithGoogle,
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