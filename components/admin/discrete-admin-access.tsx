'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useAdmin } from '@/lib/cms/admin-context';
import LoginForm from '@/components/cms/login-form';

export default function DiscreteAdminAccess() {
  const { user, isAdminMode } = useAdmin();
  const [clickCount, setClickCount] = useState(0);
  const [lastClickTime, setLastClickTime] = useState(0);
  const [showLoginDialog, setShowLoginDialog] = useState(false);

  const handleAdminAccess = useCallback(() => {
    console.log('Admin access clicked, user:', user, 'admin mode:', isAdminMode);
    if (user) {
      // User is already logged in, this shouldn't happen with discrete access
      console.log('User already authenticated');
    } else {
      // Show login dialog
      setShowLoginDialog(true);
    }
  }, [user, isAdminMode]);

  useEffect(() => {
    // Check URL parameters for admin access
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('admin') === 'true' || urlParams.get('edit') === 'true') {
      handleAdminAccess();
    }

    // Secret key combination: Ctrl+Shift+A
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.shiftKey && event.key === 'A') {
        event.preventDefault();
        handleAdminAccess();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleAdminAccess]);

  // Triple-click on logo for admin access
  const handleLogoClick = () => {
    const now = Date.now();
    if (now - lastClickTime < 500) { // Within 500ms
      setClickCount(prev => prev + 1);
    } else {
      setClickCount(1);
    }
    setLastClickTime(now);

    if (clickCount >= 2) { // Triple click
      handleAdminAccess();
      setClickCount(0);
    }

    // Reset click count after 2 seconds
    setTimeout(() => setClickCount(0), 2000);
  };

  // Discrete admin access
  return (
    <>
      {/* Discrete dot in top-right corner */}
      <div
        className="fixed top-2 right-2 w-3 h-3 rounded-full bg-gray-400 opacity-50 hover:opacity-100 hover:bg-red-500 transition-all cursor-pointer z-50"
        onClick={handleAdminAccess}
        title="Admin Access"
      />
      
      {/* Secret corner click area */}
      <div
        className="fixed top-0 left-0 w-8 h-8 z-40 cursor-pointer opacity-0"
        onClick={handleAdminAccess}
      />
      
      {/* Logo click handler - make the logo clickable for admin access */}
      <style jsx global>{`
        .admin-logo-trigger {
          cursor: pointer;
          user-select: none;
        }
        .admin-logo-trigger:hover {
          opacity: 0.8;
        }
      `}</style>
      
      {/* Login Dialog Modal */}
      {showLoginDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900">כניסת מנהל / Admin Login</h2>
                <button
                  onClick={() => setShowLoginDialog(false)}
                  className="text-gray-500 hover:text-gray-700 text-xl"
                >
                  <i className="fas fa-times" />
                </button>
              </div>
              <LoginForm onSuccess={() => setShowLoginDialog(false)} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}