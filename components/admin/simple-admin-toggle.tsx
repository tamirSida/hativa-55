'use client';

import React from 'react';
import { useAdmin } from '@/lib/cms/admin-context';

export default function SimpleAdminToggle() {
  const { user, isAdminMode, toggleAdminMode } = useAdmin();

  // Only show if user is authenticated
  if (!user) {
    return null;
  }

  const handleToggle = () => {
    toggleAdminMode();
  };

  return (
    <div className="fixed bottom-4 right-4 z-40">
      <button
        onClick={handleToggle}
        className={`px-4 py-2 rounded-lg shadow-lg transition-all duration-200 text-sm font-medium flex items-center gap-2 transform hover:scale-105 ${
          isAdminMode
            ? 'bg-green-600 hover:bg-green-700 text-white ring-2 ring-green-300'
            : 'bg-gray-600 hover:bg-gray-700 text-white hover:ring-2 hover:ring-gray-300'
        }`}
        title={isAdminMode ? 'לחץ לכיבוי מצב עריכה / Click to disable edit mode' : 'לחץ להפעלת מצב עריכה / Click to enable edit mode'}
      >
        <i className={`fas ${isAdminMode ? 'fa-edit' : 'fa-eye'}`} />
        {isAdminMode ? 'מצב עריכה / Edit Mode' : 'מצב צפייה / View Mode'}
      </button>
    </div>
  );
}