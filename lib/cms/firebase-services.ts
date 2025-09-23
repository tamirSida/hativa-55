// Firebase-integrated CMS services
// Replaces the TODO implementations with Firestore backend

import { firestoreServices } from '@/lib/firebase';
import {
  HeroSection,
  NavigationItem,
  ContentSection,
  HeroMember,
  Battalion,
  IronSwordsContent,
  SiteSettings
} from '@/lib/types/cms';

/**
 * Firebase-backed Service Factory
 * Uses Firestore services instead of empty implementations
 */
export class FirebaseCMSServiceFactory {
  static getHeroService() {
    return firestoreServices.heroSections;
  }

  static getNavigationService() {
    return firestoreServices.navigationItems;
  }

  static getContentSectionService() {
    return firestoreServices.contentSections;
  }

  static getHeroMemberService() {
    return firestoreServices.memorialEvents; // Memorial events for fallen heroes
  }

  static getContactInfoService() {
    return firestoreServices.contactInfo;
  }

  static getContactFormService() {
    return firestoreServices.contactForms;
  }

  static getDonationInfoService() {
    return firestoreServices.donationInfo;
  }

  static getScholarshipInfoService() {
    return firestoreServices.scholarshipInfo;
  }

  static getPageConfigService() {
    return firestoreServices.pageConfig;
  }

  // Initialize all Firebase services
  static async initializeAll() {
    const services = Object.values(firestoreServices);
    const initPromises = services.map(service => 
      service.initializeFirestore?.()
    ).filter(Boolean);
    
    await Promise.all(initPromises);
    console.log('All Firebase CMS services initialized');
  }
}

/**
 * Utility functions for common CMS operations
 */
export class CMSHelpers {
  static async getActiveHero(): Promise<HeroSection | null> {
    const heroService = FirebaseCMSServiceFactory.getHeroService();
    const heroes = await heroService.getVisible(1);
    return heroes.length > 0 ? heroes[0] as HeroSection : null;
  }

  static async saveHero(heroData: HeroSection): Promise<void> {
    const heroService = FirebaseCMSServiceFactory.getHeroService();
    if (heroData.id === 'default-hero') {
      // Create new hero
      await heroService.create(heroData);
    } else {
      // Update existing hero
      await heroService.update(heroData.id, heroData);
    }
  }

  static async getMainNavigation(): Promise<NavigationItem[]> {
    const navService = FirebaseCMSServiceFactory.getNavigationService();
    return await navService.getVisible() as NavigationItem[];
  }

  static async getContentByType(type: string): Promise<ContentSection[]> {
    const contentService = FirebaseCMSServiceFactory.getContentSectionService();
    const allContent = await contentService.getVisible() as ContentSection[];
    return allContent.filter(content => content.type === type);
  }

  static async getCurrentSiteSettings(): Promise<SiteSettings | null> {
    const configService = FirebaseCMSServiceFactory.getPageConfigService();
    const settings = await configService.getVisible(1);
    return settings.length > 0 ? settings[0] as SiteSettings : null;
  }

  /**
   * Undo/Redo functionality for Hero section
   */
  static async undoHeroAction(): Promise<HeroSection | null> {
    const heroService = FirebaseCMSServiceFactory.getHeroService();
    return await heroService.undo() as HeroSection | null;
  }

  static async redoHeroAction(): Promise<HeroSection | null> {
    const heroService = FirebaseCMSServiceFactory.getHeroService();
    return await heroService.redo() as HeroSection | null;
  }

  static canUndoHero(): boolean {
    const heroService = FirebaseCMSServiceFactory.getHeroService();
    return heroService.canUndo();
  }

  static canRedoHero(): boolean {
    const heroService = FirebaseCMSServiceFactory.getHeroService();
    return heroService.canRedo();
  }

  static getHeroUndoStackSize(): number {
    const heroService = FirebaseCMSServiceFactory.getHeroService();
    return heroService.getUndoStackSize();
  }

  static getHeroRedoStackSize(): number {
    const heroService = FirebaseCMSServiceFactory.getHeroService();
    return heroService.getRedoStackSize();
  }
}

// Export the Firebase factory as default
export default FirebaseCMSServiceFactory;