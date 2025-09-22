// Script to populate Firebase collections with default CMS content
// Run this after Firebase is set up to create initial collections

import { FirebaseCMSServiceFactory } from '@/lib/cms/firebase-services';
import { HeroSection, NavigationItem } from '@/lib/types/cms';

export async function setupFirebaseCollections() {
  console.log('🔥 Setting up Firebase CMS collections...');

  try {
    // Initialize Firebase services
    await FirebaseCMSServiceFactory.initializeAll();

    // Create default hero section
    await createDefaultHeroSection();
    
    // Create default navigation items  
    await createDefaultNavigation();

    console.log('✅ Firebase CMS collections created successfully!');
    return true;
  } catch (error) {
    console.error('❌ Error setting up Firebase collections:', error);
    return false;
  }
}

async function createDefaultHeroSection() {
  console.log('📝 Creating default hero section...');
  
  const heroService = FirebaseCMSServiceFactory.getHeroService();
  
  const defaultHero: Omit<HeroSection, 'id' | 'createdAt' | 'updatedAt'> = {
    titleHe: 'חטיבה 55',
    titleEn: 'Battalion 55',
    subtitleHe: 'בזכות היסטוריה מפוארת, למען עתיד מבטיח',
    subtitleEn: 'Thanks to a glorious history, for a promising future',
    descriptionHe: 'חטיבת הצנחנים 55 היא יחידה עתירת מסורת בצה"ל, הפועלת מתוך מחויבות לערכי הגבורה, האחווה והשירות למדינת ישראל.',
    descriptionEn: 'Paratrooper Battalion 55 is a tradition-rich unit in the IDF, operating with commitment to values of heroism, brotherhood and service to the State of Israel.',
    backgroundImages: [
      {
        id: 'hero',
        url: '/images/hero.jpg',
        alt: 'חיילי חטיבה 55',
        caption: 'חטיבה 55 - גבורה ומסירות',
        order: 1
      }
    ],
    slideshowEnabled: false,
    slideDuration: 0,
    ctaButtons: [
      {
        id: 'scholarship',
        textHe: 'בקשת מלגה',
        textEn: 'Scholarship Request',
        href: '/scholarship',
        variant: 'primary',
        icon: 'fas fa-graduation-cap',
        order: 1
      },
      {
        id: 'donation',
        textHe: 'תרומה לעמותה',
        textEn: 'Donate to Association',
        href: 'https://www.jgive.com/new/he/ils/collect/donation-targets/70577/amount',
        variant: 'secondary',
        icon: 'fas fa-heart',
        isExternal: true,
        order: 2
      },
      {
        id: 'contact',
        textHe: 'צור קשר',
        textEn: 'Contact Us',
        href: '/contact',
        variant: 'outline',
        icon: 'fas fa-envelope',
        order: 3
      },
      {
        id: 'iron-swords',
        textHe: 'חרבות ברזל',
        textEn: 'Iron Swords',
        href: '/iron-swords',
        variant: 'accent',
        icon: 'fas fa-sword',
        order: 4
      }
    ],
    isVisible: true,
    order: 1
  };

  await heroService.create(defaultHero);
  console.log('✅ Default hero section created');
}

async function createDefaultNavigation() {
  console.log('📝 Creating default navigation items...');
  
  const navService = FirebaseCMSServiceFactory.getNavigationService();
  
  const defaultNavItems: Array<Omit<NavigationItem, 'id' | 'createdAt' | 'updatedAt'>> = [
    {
      titleHe: 'בקשת מלגה',
      titleEn: 'Scholarship Request',
      href: '/scholarship',
      icon: 'fas fa-graduation-cap',
      isVisible: true,
      order: 1
    },
    {
      titleHe: 'תרומה לעמותה',
      titleEn: 'Donate to Association',
      href: 'https://www.jgive.com/new/he/ils/collect/donation-targets/70577/amount',
      icon: 'fas fa-heart',
      isExternal: true,
      isVisible: true,
      order: 2
    },
    {
      titleHe: 'צור קשר',
      titleEn: 'Contact Us',
      href: '/contact',
      icon: 'fas fa-envelope',
      isVisible: true,
      order: 3
    },
    {
      titleHe: 'חרבות ברזל',
      titleEn: 'Iron Swords',
      href: '/iron-swords',
      icon: 'fas fa-sword',
      isVisible: true,
      order: 4
    }
  ];

  for (const navItem of defaultNavItems) {
    await navService.create(navItem);
  }
  
  console.log('✅ Default navigation items created');
}

// Browser-compatible version for running in dev tools
export async function setupCMSFromBrowser() {
  if (typeof window === 'undefined') {
    console.error('This function must be run in a browser environment');
    return;
  }

  console.log('🔥 Setting up CMS from browser...');
  
  try {
    const result = await setupFirebaseCollections();
    if (result) {
      console.log('🎉 CMS setup complete! Refresh the page to see CMS content.');
    }
  } catch (error) {
    console.error('Setup failed:', error);
  }
}

// Make it available globally for browser console
if (typeof window !== 'undefined') {
  (window as any).setupCMS = setupCMSFromBrowser;
}