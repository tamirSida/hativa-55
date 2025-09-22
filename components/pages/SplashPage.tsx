'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';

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

  useEffect(() => {
    if (!autoRedirect) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [autoRedirect]);

  useEffect(() => {
    if (autoRedirect && timeLeft === 0) {
      const timeout = setTimeout(() => {
        if (onEnter) {
          onEnter();
        } else {
          window.location.href = redirectUrl;
        }
      }, 100);

      return () => clearTimeout(timeout);
    }
  }, [timeLeft, autoRedirect, onEnter, redirectUrl]);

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
    <div className={`fixed inset-0 z-50 bg-gradient-to-br from-red-600 via-red-700 to-black flex items-center justify-center transition-opacity duration-300 ${
      isVisible ? 'opacity-100' : 'opacity-0'
    }`}>
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          backgroundSize: '60px 60px'
        }} />
      </div>

      {/* Main Content */}
      <div className="relative text-center text-white fade-in">
        {/* Logo with Shine Effect */}
        <div className="mb-8 flex justify-center">
          <div className="logo-shine relative">
            <Image
              src="/logo.svg"
              alt={getText('חטיבה 55', 'Battalion 55')}
              width={200}
              height={200}
              className="h-48 w-auto drop-shadow-2xl"
              priority
            />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-5xl md:text-7xl font-bold mb-4 tracking-wide">
          {getText('חטיבה 55', 'Battalion 55')}
        </h1>

        {/* Subtitle */}
        <h2 className="text-xl md:text-2xl font-medium mb-8 text-gray-100 max-w-2xl mx-auto leading-relaxed">
          {getText(
            'בזכות היסטוריה מפוארת, למען עתיד מבטיח',
            'Thanks to a glorious history, for a promising future'
          )}
        </h2>

        {/* Enter Button */}
        <button
          onClick={handleEnter}
          className="btn-secondary bg-white text-red-600 hover:bg-gray-100 px-8 py-4 text-lg font-semibold rounded-lg shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 mb-8"
        >
          <i className="fas fa-play ml-2" />
          {getText('כניסה לאתר', 'Enter Site')}
        </button>

        {/* Auto Redirect Timer */}
        {autoRedirect && timeLeft > 0 && (
          <div className="text-gray-200 text-sm">
            <p className="mb-2">
              {getText('מעבר אוטומטי בעוד', 'Automatic redirect in')}
            </p>
            <div className="flex items-center justify-center gap-2">
              <i className="fas fa-clock" />
              <span className="font-mono text-lg font-bold">{timeLeft}</span>
              <span>{getText('שניות', 'seconds')}</span>
            </div>
          </div>
        )}

        {/* Progress Bar */}
        {autoRedirect && (
          <div className="mt-6 w-64 mx-auto bg-white bg-opacity-20 rounded-full h-1">
            <div 
              className="bg-white h-1 rounded-full transition-all duration-1000 ease-linear"
              style={{ 
                width: `${((redirectDelay - timeLeft) / redirectDelay) * 100}%` 
              }}
            />
          </div>
        )}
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