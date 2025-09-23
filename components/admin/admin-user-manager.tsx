'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAdmin } from '@/lib/cms/admin-context';

interface AdminUser {
  uid: string;
  email: string;
  displayName?: string;
  createdAt: Date;
  lastLogin?: Date;
}

export default function AdminUserManager() {
  const { user } = useAdmin();
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserDisplayName, setNewUserDisplayName] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadAdminUsers = useCallback(async () => {
    try {
      setIsLoading(true);
      
      const response = await fetch('/api/admin/users');
      const data = await response.json();

      if (response.ok && data.success) {
        const users = data.users.map((user: Record<string, unknown>) => ({
          uid: user.uid as string,
          email: user.email as string,
          displayName: (user.displayName as string) || undefined,
          createdAt: new Date(user.createdAt as string),
          lastLogin: undefined // We can add this tracking later
        }));
        setAdminUsers(users);
      } else {
        throw new Error(data.error || 'Failed to load admin users');
      }
    } catch (error) {
      console.error('Error loading admin users:', error);
      setMessage({ type: 'error', text: 'שגיאה בטעינת רשימת המנהלים' });
      
      // Fallback: show current user if API fails
      if (user) {
        setAdminUsers([{
          uid: user.uid,
          email: user.email || '',
          displayName: user.displayName || undefined,
          createdAt: new Date(),
          lastLogin: new Date()
        }]);
      }
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadAdminUsers();
  }, [loadAdminUsers]);

  const generatePassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewUserPassword(password);
  };

  const createAdmin = async () => {
    if (!newUserEmail || !newUserPassword) {
      setMessage({ type: 'error', text: 'נא למלא כתובת אימייל וסיסמה' });
      return;
    }

    setIsCreating(true);
    try {
      // Import Firebase auth functions
      const { createUserWithEmailAndPassword } = await import('firebase/auth');
      const { auth, db } = await import('@/lib/firebase/config');
      const { doc, setDoc, serverTimestamp } = await import('firebase/firestore');

      // Create Firebase Auth user (client-side like alpha-bet)
      const userCredential = await createUserWithEmailAndPassword(auth, newUserEmail, newUserPassword);
      const firebaseUser = userCredential.user;

      // Create admin user record in Firestore
      const adminUserData: Record<string, unknown> = {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        createdAt: serverTimestamp(),
        createdBy: user?.uid || 'system',
        isActive: true,
        role: 'admin'
      };

      // Only add displayName if it has a value
      if (newUserDisplayName && newUserDisplayName.trim()) {
        adminUserData.displayName = newUserDisplayName.trim();
      }

      await setDoc(doc(db, 'adminUsers', firebaseUser.uid), adminUserData);

      // Refresh the admin users list
      await loadAdminUsers();
      
      setNewUserEmail('');
      setNewUserPassword('');
      setNewUserDisplayName('');
      setShowCreateForm(false);
      setMessage({ 
        type: 'success', 
        text: `מנהל חדש נוצר בהצלחה! פרטי הגישה: ${newUserEmail} / ${newUserPassword}` 
      });
    } catch (error: unknown) {
      console.error('Error creating admin:', error);
      
      let errorMessage = 'שגיאה ביצירת מנהל חדש';
      if (error && typeof error === 'object' && 'code' in error) {
        const firebaseError = error as { code: string };
        if (firebaseError.code === 'auth/email-already-in-use') {
          errorMessage = 'כתובת האימייל כבר בשימוש';
        } else if (firebaseError.code === 'auth/weak-password') {
          errorMessage = 'הסיסמה חלשה מדי';
        } else if (firebaseError.code === 'auth/invalid-email') {
          errorMessage = 'כתובת אימייל לא תקינה';
        }
      }
      
      setMessage({ type: 'error', text: errorMessage });
    } finally {
      setIsCreating(false);
    }
  };

  const removeAdmin = async (adminUid: string) => {
    if (adminUid === user?.uid) {
      setMessage({ type: 'error', text: 'לא ניתן להסיר את עצמך מרשימת המנהלים' });
      return;
    }

    if (!window.confirm('האם אתה בטוח שברצונך להסיר מנהל זה?')) {
      return;
    }

    try {
      // Soft delete: mark as inactive in Firestore
      const { db } = await import('@/lib/firebase/config');
      const { doc, updateDoc, serverTimestamp } = await import('firebase/firestore');
      
      await updateDoc(doc(db, 'adminUsers', adminUid), {
        isActive: false,
        deactivatedAt: serverTimestamp(),
        deactivatedBy: user?.uid
      });

      // Remove from local state
      setAdminUsers(prev => prev.filter(admin => admin.uid !== adminUid));
      setMessage({ type: 'success', text: 'המנהל הוסר בהצלחה' });
    } catch (error) {
      console.error('Error removing admin:', error);
      setMessage({ type: 'error', text: 'שגיאה בהסרת המנהל' });
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <i className="fas fa-spinner fa-spin text-2xl text-red-600 mb-4" />
        <p className="text-gray-600">טוען רשימת מנהלים...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Messages */}
      {message && (
        <div className={`p-4 rounded-lg ${
          message.type === 'success' 
            ? 'bg-green-50 border border-green-200 text-green-800' 
            : 'bg-red-50 border border-red-200 text-red-800'
        }`}>
          <div className="flex items-center gap-2">
            <i className={`fas ${message.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-triangle'}`} />
            {message.text}
          </div>
          <button
            onClick={() => setMessage(null)}
            className="ml-2 text-xs underline hover:no-underline"
          >
            סגור
          </button>
        </div>
      )}

      {/* Add New Admin Button */}
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">מנהלים קיימים</h3>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center gap-2"
        >
          <i className="fas fa-plus" />
          הוסף מנהל חדש
        </button>
      </div>

      {/* Create Admin Form */}
      {showCreateForm && (
        <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">יצירת מנהל חדש</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                כתובת אימייל *
              </label>
              <input
                type="email"
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="admin@battalion55.org"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                שם מלא (אופציונלי)
              </label>
              <input
                type="text"
                value={newUserDisplayName}
                onChange={(e) => setNewUserDisplayName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="שם המנהל"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                סיסמה זמנית *
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newUserPassword}
                  onChange={(e) => setNewUserPassword(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                  placeholder="סיסמה זמנית"
                  required
                />
                <button
                  onClick={generatePassword}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md transition-colors duration-200"
                  title="צור סיסמה אוטומטית"
                >
                  <i className="fas fa-random" />
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                המנהל יוכל לשנות את הסיסמה לאחר הכניסה הראשונה
              </p>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={createAdmin}
              disabled={isCreating || !newUserEmail || !newUserPassword}
              className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg transition-colors duration-200 flex items-center gap-2"
            >
              {isCreating ? (
                <>
                  <i className="fas fa-spinner fa-spin" />
                  יוצר...
                </>
              ) : (
                <>
                  <i className="fas fa-user-plus" />
                  צור מנהל
                </>
              )}
            </button>
            <button
              onClick={() => {
                setShowCreateForm(false);
                setNewUserEmail('');
                setNewUserPassword('');
                setNewUserDisplayName('');
              }}
              className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg transition-colors duration-200"
            >
              ביטול
            </button>
          </div>
        </div>
      )}

      {/* Admin Users List */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  מנהל
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  תאריך יצירה
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  כניסה אחרונה
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  פעולות
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {adminUsers.map((admin) => (
                <tr key={admin.uid} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center">
                          <i className="fas fa-user text-red-600" />
                        </div>
                      </div>
                      <div className="mr-4">
                        <div className="text-sm font-medium text-gray-900">
                          {admin.displayName || 'ללא שם'}
                        </div>
                        <div className="text-sm text-gray-500">{admin.email}</div>
                      </div>
                      {admin.uid === user?.uid && (
                        <span className="mr-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          אתה
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {admin.createdAt.toLocaleDateString('he-IL')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {admin.lastLogin?.toLocaleDateString('he-IL') || 'מעולם לא'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {admin.uid !== user?.uid && (
                      <button
                        onClick={() => removeAdmin(admin.uid)}
                        className="text-red-600 hover:text-red-900 transition-colors duration-200"
                        title="הסר מנהל"
                      >
                        <i className="fas fa-trash" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {adminUsers.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <i className="fas fa-users text-4xl mb-4" />
          <p>אין מנהלים רשומים במערכת</p>
        </div>
      )}
    </div>
  );
}