'use client';

import React, { useEffect, useState } from 'react';
import { useAdmin } from '@/lib/cms/admin-context';

export default function DiscreteAdminAccess() {
  const { setAdminMode } = useAdmin();
  const [clickCount, setClickCount] = useState(0);
  const [lastClickTime, setLastClickTime] = useState(0);

  useEffect(() => {
    // Check URL parameters for admin access
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('admin') === 'true' || urlParams.get('edit') === 'true') {
      setAdminMode(true);
    }

    // Secret key combination: Ctrl+Shift+A
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.shiftKey && event.key === 'A') {
        event.preventDefault();
        setAdminMode(true);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [setAdminMode]);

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
      setAdminMode(true);
      setClickCount(0);
    }

    // Reset click count after 2 seconds
    setTimeout(() => setClickCount(0), 2000);
  };

  // Invisible trigger area in corner
  return (
    <>
      {/* Secret corner click area */}
      <div
        className="fixed top-0 right-0 w-8 h-8 z-50 cursor-pointer opacity-0 hover:opacity-10 hover:bg-red-500 transition-opacity"
        onClick={() => setAdminMode(true)}
        title="Admin Access"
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
    </>
  );
}