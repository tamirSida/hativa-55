'use client';

import React from 'react';
import { useAdmin } from '@/lib/cms/admin-context';

export default function SimpleAdminToggle() {
  const { user, isAdminMode, toggleAdminMode, signOut } = useAdmin();

  // Only show if user is authenticated
  if (!user) {
    return null;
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
        title={isAdminMode ? 'מצב עריכה פעיל / Edit Mode Active' : 'מצב צפייה / View Mode'}
      >
        <i className={`fas ${isAdminMode ? 'fa-edit' : 'fa-eye'}`} />
        {isAdminMode ? 'מצב עריכה / Edit Mode' : 'מצב צפייה / View Mode'}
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
          יציאה / Sign Out
        </button>
      </div>
    </div>
  );
}