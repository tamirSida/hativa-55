'use client';

import { useState, useEffect } from 'react';
import { useAdmin } from '@/lib/cms/admin-context';
import { useRouter } from 'next/navigation';
import AdminUserManager from '@/components/admin/admin-user-manager';

export default function AdminPage() {
  const { user, isLoading } = useAdmin();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Redirect if not authenticated
  useEffect(() => {
    if (mounted && !isLoading && !user) {
      router.push('/');
    }
  }, [mounted, isLoading, user, router]);

  if (!mounted || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <i className="fas fa-spinner fa-spin text-4xl text-red-600 mb-4" />
          <p className="text-lg text-gray-600">טוען...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <i className="fas fa-users-cog text-red-600" />
              ניהול מנהלים / Admin Management
            </h1>
            <button
              onClick={() => router.push('/')}
              className="text-gray-500 hover:text-gray-700 flex items-center gap-2"
            >
              <i className="fas fa-home" />
              חזרה לאתר / Back to Site
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center gap-3 mb-2">
              <i className="fas fa-shield-alt text-red-600" />
              <h2 className="text-xl font-semibold text-gray-900">
                ניהול גישות מנהל / Admin Access Management
              </h2>
            </div>
            <p className="text-gray-600 text-sm">
              הוסף או הסר מנהלים לאתר. כל משתמש מאומת הוא מנהל עם הרשאות מלאות.
            </p>
          </div>

          <div className="p-6">
            <AdminUserManager />
          </div>
        </div>
      </div>
    </div>
  );
}