'use client';

import React, { useState } from 'react';
import { useAdmin } from '@/lib/cms/admin-context';
import LoginForm from '@/components/cms/login-form';

export default function AdminToggle() {
  const { user, isAdminMode, toggleAdminMode, signOut } = useAdmin();
  const [showLogin, setShowLogin] = useState(false);

  if (!user && !showLogin) {
    return (
      <div className="fixed bottom-4 left-4 z-50">
        <button
          onClick={() => setShowLogin(true)}
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg shadow-lg transition-all duration-200 text-sm font-medium flex items-center gap-2"
        >
          <i className="fas fa-user-shield" />
          Admin Login
        </button>
      </div>
    );
  }

  if (!user && showLogin) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">Admin Login</h2>
              <button
                onClick={() => setShowLogin(false)}
                className="text-gray-500 hover:text-gray-700 text-xl"
              >
                <i className="fas fa-times" />
              </button>
            </div>
            <LoginForm onSuccess={() => setShowLogin(false)} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 left-4 z-50 flex flex-col gap-2">
      {/* Admin Mode Toggle */}
      <button
        onClick={toggleAdminMode}
        className={`px-4 py-2 rounded-lg shadow-lg transition-all duration-200 text-sm font-medium flex items-center gap-2 ${
          isAdminMode
            ? 'bg-green-600 hover:bg-green-700 text-white'
            : 'bg-gray-600 hover:bg-gray-700 text-white'
        }`}
      >
        <i className={`fas ${isAdminMode ? 'fa-edit' : 'fa-eye'}`} />
        {isAdminMode ? 'Edit Mode' : 'View Mode'}
      </button>

      {/* User Info & Sign Out */}
      <div className="bg-white rounded-lg shadow-lg p-3 text-sm">
        <div className="flex items-center gap-2 mb-2">
          <i className="fas fa-user text-gray-500" />
          <span className="text-gray-700 font-medium">
            {user?.displayName || user?.email}
          </span>
        </div>
        <button
          onClick={signOut}
          className="text-red-600 hover:text-red-700 text-xs flex items-center gap-1"
        >
          <i className="fas fa-sign-out-alt" />
          Sign Out
        </button>
      </div>
    </div>
  );
}