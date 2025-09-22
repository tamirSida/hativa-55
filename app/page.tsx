'use client';

import { useState } from 'react';
import SplashPage from '@/components/pages/SplashPage';
import HeroSection from '@/components/sections/HeroSection';

export default function Home() {
  const [showSplash, setShowSplash] = useState(true);

  if (showSplash) {
    return (
      <SplashPage 
        language="he"
        autoRedirect={true}
        redirectDelay={5}
        onEnter={() => setShowSplash(false)}
      />
    );
  }

  return (
    <main className="min-h-screen">
      <HeroSection language="he" />
    </main>
  );
}
