'use client';

import { useState, useCallback } from 'react';
import SplashPage from '@/components/pages/SplashPage';
import HeroSection from '@/components/sections/HeroSection';

export default function Home() {
  const [showSplash, setShowSplash] = useState(true);

  const handleEnterSite = useCallback(() => {
    setShowSplash(false);
  }, []);

  if (showSplash) {
    return (
      <SplashPage 
        language="he"
        autoRedirect={true}
        redirectDelay={5}
        onEnter={handleEnterSite}
      />
    );
  }

  return (
    <main className="min-h-screen">
      <HeroSection language="he" />
    </main>
  );
}
