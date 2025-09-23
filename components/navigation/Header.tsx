'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { NavigationItem } from '@/lib/types/cms';
import { useAdmin } from '@/lib/cms/admin-context';

interface HeaderProps {
  language?: 'he' | 'en';
}

export default function Header({ language = 'he' }: HeaderProps) {
  const [navigationItems, setNavigationItems] = useState<NavigationItem[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { user, signOut } = useAdmin();

  useEffect(() => {
    loadNavigationItems();
  }, []);

  const loadNavigationItems = async () => {
    try {
      // Try to load from Firebase CMS
      const { CMSHelpers } = await import('@/lib/cms/firebase-services');
      const items = await CMSHelpers.getMainNavigation();
      
      if (items.length > 0) {
        setNavigationItems(items);
      } else {
        // Fallback to default navigation if no CMS data found
        setNavigationItems(getDefaultNavigationItems());
      }
    } catch (error) {
      console.error('Failed to load navigation from CMS, using default:', error);
      setNavigationItems(getDefaultNavigationItems());
    } finally {
      setIsLoading(false);
    }
  };

  const getDefaultNavigationItems = (): NavigationItem[] => [
    {
      id: 'scholarship',
      titleHe: 'בקשת מלגה',
      titleEn: 'Scholarship Request',
      href: '/scholarship',
      icon: 'fas fa-graduation-cap',
      isVisible: true,
      order: 1,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 'donation',
      titleHe: 'תרומה לעמותה',
      titleEn: 'Donate to Association',
      href: 'https://www.jgive.com/new/he/ils/collect/donation-targets/70577/amount',
      icon: 'fas fa-heart',
      isExternal: true,
      isVisible: true,
      order: 2,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 'contact',
      titleHe: 'צור קשר',
      titleEn: 'Contact Us',
      href: '/contact',
      icon: 'fas fa-envelope',
      isVisible: true,
      order: 3,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 'iron-swords',
      titleHe: 'חרבות ברזל',
      titleEn: 'Iron Swords',
      href: '/iron-swords',
      icon: 'fas fa-sword',
      isVisible: true,
      order: 4,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  const getNavigationText = (item: NavigationItem): string => {
    return language === 'he' ? item.titleHe : item.titleEn;
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const renderNavigationLink = (item: NavigationItem) => {
    const text = getNavigationText(item);
    
    if (item.isExternal) {
      return (
        <a
          key={item.id}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className="nav-link"
          onClick={() => setIsMenuOpen(false)}
        >
          {item.icon && <i className={`${item.icon} icon-primary`} />}
          <span>{text}</span>
          <i className="fas fa-external-link-alt text-xs opacity-70" />
        </a>
      );
    }

    return (
      <Link
        key={item.id}
        href={item.href}
        className="nav-link"
        onClick={() => setIsMenuOpen(false)}
      >
        {item.icon && <i className={`${item.icon} icon-primary`} />}
        <span>{text}</span>
      </Link>
    );
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Mobile menu button - Right side for RTL */}
          <button
            onClick={toggleMenu}
            className="md:hidden p-2 rounded-md text-gray-700 hover:text-red-600 hover:bg-gray-100 transition-colors duration-200 order-first"
            aria-label={language === 'he' ? 'פתח תפריט' : 'Open menu'}
          >
            <i className={`fas ${isMenuOpen ? 'fa-times' : 'fa-bars'} text-lg`} />
          </button>

          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 flex-1 justify-center md:justify-start md:flex-none">
            <div className="logo-shine">
              <Image
                src="/logo.svg"
                alt="חטיבה 55"
                width={48}
                height={48}
                className="h-12"
                style={{ width: 'auto' }}
                priority
              />
            </div>
            <div className="hidden md:block">
              <h1 className="text-xl font-bold text-gray-900">
                {language === 'he' ? 'חטיבה 55' : 'Battalion 55'}
              </h1>
              <p className="text-sm text-gray-600">
                {language === 'he' 
                  ? 'בזכות היסטוריה מפוארת, למען עתיד מבטיח' 
                  : 'Thanks to a glorious history, for a promising future'
                }
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <nav className="flex items-center gap-8">
              {!isLoading && navigationItems.map(renderNavigationLink)}
            </nav>
            
            {/* Admin User Info */}
            {user && (
              <div className="bg-gray-50 rounded-lg p-2 text-sm border">
                <div className="flex items-center gap-2 mb-2">
                  <i className="fas fa-user text-gray-500" />
                  <span className="text-gray-700 font-medium text-xs">
                    {user?.displayName || user?.email}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <Link
                    href="/admin"
                    className="text-blue-600 hover:text-blue-700 text-xs flex items-center gap-1"
                  >
                    <i className="fas fa-users-cog" />
                    ניהול מנהלים
                  </Link>
                  <button
                    onClick={signOut}
                    className="text-red-600 hover:text-red-700 text-xs flex items-center gap-1"
                  >
                    <i className="fas fa-sign-out-alt" />
                    יציאה
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-200 py-4">
            <nav className="flex flex-col gap-4">
              {!isLoading && navigationItems.map(renderNavigationLink)}
            </nav>
          </div>
        )}
      </div>

      {/* Loading indicator */}
      {isLoading && (
        <div className="absolute top-0 left-0 w-full h-1 bg-gray-200">
          <div className="h-full bg-red-600 animate-pulse" style={{ width: '60%' }} />
        </div>
      )}
    </header>
  );
}