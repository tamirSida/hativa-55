'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';

interface SplashPageProps {
  language?: 'he' | 'en';
  autoRedirect?: boolean;
  redirectDelay?: number; // in seconds
  redirectUrl?: string;
  onEnter?: () => void;
}

export default function SplashPage({ 
  language = 'he',
  autoRedirect = true,
  redirectDelay = 3,
  redirectUrl = '/home',
  onEnter
}: SplashPageProps) {
  const [timeLeft, setTimeLeft] = useState(redirectDelay);
  const [isVisible, setIsVisible] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingText, setLoadingText] = useState('');
  const [assetsLoaded, setAssetsLoaded] = useState(false);

  // Asset preloading effect
  useEffect(() => {
    const preloadAssets = async () => {
      const assets = [
        '/images/hero.jpg',
        '/logo.svg'
      ];

      const loadingSteps = [
        { text: getText('טוען משאבים...', 'Loading resources...'), progress: 20 },
        { text: getText('מכין תמונות...', 'Preparing images...'), progress: 50 },
        { text: getText('מטען ממשק...', 'Loading interface...'), progress: 80 },
        { text: getText('מסיים הכנות...', 'Finalizing...'), progress: 100 }
      ];

      for (let i = 0; i < loadingSteps.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 400));
        setLoadingText(loadingSteps[i].text);
        setLoadingProgress(loadingSteps[i].progress);
      }

      // Preload critical images
      const imagePromises = assets.map(src => {
        return new Promise((resolve, reject) => {
          const img = new window.Image();
          img.onload = resolve;
          img.onerror = reject;
          img.src = src;
        });
      });

      try {
        await Promise.all(imagePromises);
        setAssetsLoaded(true);
        setLoadingText(getText('מוכן!', 'Ready!'));
      } catch (error) {
        console.log('Some assets failed to load, continuing anyway');
        setAssetsLoaded(true);
        setLoadingText(getText('מוכן!', 'Ready!'));
      }
    };

    preloadAssets();
  }, [language]);

  // No auto-timer - user chooses when to enter after loading
  // Assets are loaded, user can click to enter

  const handleEnter = () => {
    setIsVisible(false);
    setTimeout(() => {
      if (onEnter) {
        onEnter();
      } else {
        window.location.href = redirectUrl;
      }
    }, 300);
  };

  const getText = (he: string, en: string) => {
    return language === 'he' ? he : en;
  };

  return (
    <div className={`fixed inset-0 z-50 overflow-hidden transition-opacity duration-500 ${
      isVisible ? 'opacity-100' : 'opacity-0'
    }`}>
      {/* Dynamic Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-red-600 via-red-800 to-black">
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-red-700 to-transparent animate-pulse opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-bl from-transparent via-black to-transparent animate-pulse opacity-20" style={{ animationDelay: '1s' }} />
      </div>

      {/* Military Pattern Overlay */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0 animate-pulse" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Cpolygon points='50,5 95,50 50,95 5,50'/%3E%3Cpolygon points='50,25 75,50 50,75 25,50'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          backgroundSize: '100px 100px',
          animation: 'float 4s ease-in-out infinite'
        }} />
      </div>

      {/* Animated Particles System */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Large floating elements */}
        {[...Array(12)].map((_, i) => (
          <div
            key={`large-${i}`}
            className="absolute opacity-10"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animation: `float ${3 + Math.random() * 2}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 2}s`
            }}
          >
            <i className={`fas fa-${['star', 'shield-alt', 'medal', 'flag'][Math.floor(Math.random() * 4)]} text-white text-lg`} />
          </div>
        ))}
        
        {/* Small particles */}
        {[...Array(20)].map((_, i) => (
          <div
            key={`small-${i}`}
            className="absolute w-1 h-1 bg-white rounded-full opacity-30"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animation: `twinkle ${2 + Math.random() * 3}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 2}s`
            }}
          />
        ))}
      </div>

      {/* Radial Glow Effect */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-96 h-96 bg-gradient-radial from-red-500/20 via-red-600/10 to-transparent rounded-full animate-pulse" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex items-center justify-center min-h-screen">
        <div className="text-center text-white">
          {/* Logo with Enhanced Effects */}
          <div className="mb-8 flex justify-center">
            <div className="relative">
              {/* Multiple glow rings */}
              <div className="absolute inset-0 -m-8 rounded-full border-2 border-white opacity-20 animate-spin" style={{ animationDuration: '8s' }} />
              <div className="absolute inset-0 -m-6 rounded-full border border-red-300 opacity-30 animate-spin" style={{ animationDuration: '6s', animationDirection: 'reverse' }} />
              <div className="absolute inset-0 -m-4 rounded-full border border-white opacity-10 animate-ping" />
              
              {/* Main logo */}
              <div className="relative">
                <Image
                  src="/logo.svg"
                  alt={getText('חטיבה 55', 'Battalion 55')}
                  width={180}
                  height={180}
                  className="h-44 w-auto filter drop-shadow-2xl transform hover:scale-105 transition-transform duration-300"
                  priority
                />
                {/* Inner glow */}
                <div className="absolute inset-0 bg-gradient-to-r from-red-500/20 to-white/20 rounded-full blur-xl animate-pulse" />
              </div>
            </div>
          </div>

          {/* Title with Enhanced Animation */}
          <div className="mb-4 relative">
            <h1 className="text-5xl md:text-7xl font-bold tracking-wide bg-gradient-to-r from-white via-red-100 to-white bg-clip-text text-transparent animate-fade-in">
              {getText('חטיבה 55', 'Battalion 55')}
            </h1>
            {/* Text glow effect */}
            <div className="absolute inset-0 text-5xl md:text-7xl font-bold tracking-wide text-white opacity-20 blur-sm">
              {getText('חטיבה 55', 'Battalion 55')}
            </div>
          </div>

          {/* Subtitle with typewriter effect */}
          <h2 className="text-xl md:text-2xl font-medium mb-12 text-gray-100 max-w-2xl mx-auto leading-relaxed opacity-90 border-r-2 border-white animate-pulse">
            {getText(
              'בזכות היסטוריה מפוארת, למען עתיד מבטיח',
              'Thanks to a glorious history, for a promising future'
            )}
          </h2>

          {/* Enhanced Loading Section */}
          <div className="mb-12 space-y-6">
            {/* Loading Text with Animation */}
            <div className="text-white text-xl font-medium min-h-[32px] flex items-center justify-center gap-3">
              {!assetsLoaded && (
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                </div>
              )}
              <span className="tracking-wide">{loadingText}</span>
            </div>

            {/* Enhanced Progress Bar */}
            <div className="w-96 mx-auto">
              <div className="bg-black bg-opacity-40 rounded-full h-3 overflow-hidden border border-white border-opacity-20">
                <div 
                  className="h-3 rounded-full transition-all duration-500 ease-out relative overflow-hidden"
                  style={{ 
                    width: `${loadingProgress}%`,
                    background: 'linear-gradient(90deg, #dc2626, #ef4444, #ffffff, #ef4444, #dc2626)',
                    backgroundSize: '200% 100%',
                    animation: 'shimmer 2s infinite'
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse" />
                </div>
              </div>

              {/* Progress Percentage */}
              <div className="text-white text-lg font-bold mt-2 tracking-wider">
                {loadingProgress}%
              </div>
            </div>
          </div>

          {/* Enter Button - only show when loaded */}
          {assetsLoaded && (
            <div className="space-y-4">
              <button
                onClick={handleEnter}
                className="group relative px-12 py-5 text-xl font-bold rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white shadow-2xl hover:shadow-red-500/25 transition-all duration-300 hover:scale-105 border-2 border-red-400 hover:border-red-300"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 opacity-0 group-hover:opacity-100 group-hover:animate-pulse" />
                <i className="fas fa-rocket ml-3 group-hover:animate-bounce" />
                <span className="tracking-wide">{getText('כניסה לאתר', 'Enter Site')}</span>
                <i className="fas fa-chevron-left mr-3 group-hover:translate-x-1 transition-transform" />
              </button>
              
              <p className="text-gray-300 text-sm opacity-75 animate-pulse">
                {getText('לחץ כדי להמשיך', 'Click to continue')}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="absolute top-10 left-10 text-white opacity-20">
        <i className="fas fa-star text-2xl" />
      </div>
      <div className="absolute top-20 right-16 text-white opacity-20">
        <i className="fas fa-shield-alt text-3xl" />
      </div>
      <div className="absolute bottom-16 left-20 text-white opacity-20">
        <i className="fas fa-medal text-2xl" />
      </div>
      <div className="absolute bottom-10 right-10 text-white opacity-20">
        <i className="fas fa-flag text-2xl" />
      </div>

      {/* Skip Button */}
      {autoRedirect && (
        <button
          onClick={handleEnter}
          className="absolute top-6 right-6 text-white opacity-70 hover:opacity-100 transition-opacity duration-200 text-sm"
        >
          <i className="fas fa-times ml-1" />
          {getText('דלג', 'Skip')}
        </button>
      )}
    </div>
  );
}