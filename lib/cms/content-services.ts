import { BaseCMSService } from './base-service';
import {
  HeroSection,
  NavigationItem,
  ContentSection,
  HeroMember,
  Battalion,
  HeritageEvent,
  ContactInfo,
  ContactForm,
  IronSwordsContent,
  DonationInfo,
  ScholarshipInfo,
  SiteSettings,
  PageConfig,
  Language
} from '@/lib/types/cms';

/**
 * Hero Section Service
 * Manages homepage hero content
 */
export class HeroSectionService extends BaseCMSService<HeroSection> {
  constructor() {
    super('hero-sections');
  }

  protected async fetchFromDatabase(): Promise<HeroSection[]> {
    // TODO: Implement Firebase integration
    return [];
  }

  protected async saveToDatabase(item: HeroSection): Promise<HeroSection> {
    // TODO: Implement Firebase integration
    return item;
  }

  protected async deleteFromDatabase(id: string): Promise<void> {
    // TODO: Implement Firebase integration
  }

  protected async updateInDatabase(id: string, updates: Partial<HeroSection>): Promise<HeroSection> {
    // TODO: Implement Firebase integration
    const existing = await this.getById(id);
    return { ...existing!, ...updates, updatedAt: new Date() };
  }

  async getActiveHero(): Promise<HeroSection | null> {
    const heroes = await this.getVisible(1);
    return heroes.length > 0 ? heroes[0] : null;
  }

  protected validateItem(item: Partial<HeroSection>): string[] {
    const errors = super.validateItem(item);
    const localizedErrors = this.validateLocalizedContent(item, ['title', 'subtitle']);
    return [...errors, ...localizedErrors];
  }
}

/**
 * Navigation Service
 * Manages site navigation items
 */
export class NavigationService extends BaseCMSService<NavigationItem> {
  constructor() {
    super('navigation-items');
  }

  protected async fetchFromDatabase(): Promise<NavigationItem[]> {
    // TODO: Implement Firebase integration
    return [];
  }

  protected async saveToDatabase(item: NavigationItem): Promise<NavigationItem> {
    // TODO: Implement Firebase integration
    return item;
  }

  protected async deleteFromDatabase(id: string): Promise<void> {
    // TODO: Implement Firebase integration
  }

  protected async updateInDatabase(id: string, updates: Partial<NavigationItem>): Promise<NavigationItem> {
    // TODO: Implement Firebase integration
    const existing = await this.getById(id);
    return { ...existing!, ...updates, updatedAt: new Date() };
  }

  async getMainNavigation(): Promise<NavigationItem[]> {
    return this.getVisible();
  }

  protected validateItem(item: Partial<NavigationItem>): string[] {
    const errors = super.validateItem(item);
    
    if (!item.href) {
      errors.push('href is required');
    }

    if (item.icon && !this.validateFASIcon(item.icon)) {
      errors.push('icon must be a valid FAS icon class');
    }

    const localizedErrors = this.validateLocalizedContent(item, ['title']);
    return [...errors, ...localizedErrors];
  }

  private validateFASIcon(icon: string): boolean {
    return /^fas\s+fa-[\w-]+$/.test(icon);
  }
}

/**
 * Content Section Service
 * Manages general content sections
 */
export class ContentSectionService extends BaseCMSService<ContentSection> {
  constructor() {
    super('content-sections');
  }

  protected async fetchFromDatabase(): Promise<ContentSection[]> {
    // TODO: Implement Firebase integration
    return [];
  }

  protected async saveToDatabase(item: ContentSection): Promise<ContentSection> {
    // TODO: Implement Firebase integration
    return item;
  }

  protected async deleteFromDatabase(id: string): Promise<void> {
    // TODO: Implement Firebase integration
  }

  protected async updateInDatabase(id: string, updates: Partial<ContentSection>): Promise<ContentSection> {
    // TODO: Implement Firebase integration
    const existing = await this.getById(id);
    return { ...existing!, ...updates, updatedAt: new Date() };
  }

  async getByType(type: ContentSection['type']): Promise<ContentSection[]> {
    const sections = await this.getVisible();
    return sections.filter(section => section.type === type);
  }
}

/**
 * Hero Member Service
 * Manages fallen heroes/memorial content
 */
export class HeroMemberService extends BaseCMSService<HeroMember> {
  constructor() {
    super('hero-members');
  }

  protected async fetchFromDatabase(): Promise<HeroMember[]> {
    // TODO: Implement Firebase integration
    return [];
  }

  protected async saveToDatabase(item: HeroMember): Promise<HeroMember> {
    // TODO: Implement Firebase integration
    return item;
  }

  protected async deleteFromDatabase(id: string): Promise<void> {
    // TODO: Implement Firebase integration
  }

  protected async updateInDatabase(id: string, updates: Partial<HeroMember>): Promise<HeroMember> {
    // TODO: Implement Firebase integration
    const existing = await this.getById(id);
    return { ...existing!, ...updates, updatedAt: new Date() };
  }

  async getFallenHeroes(): Promise<HeroMember[]> {
    return this.getVisible();
  }

  async getByUnit(unit: string): Promise<HeroMember[]> {
    const heroes = await this.getVisible();
    return heroes.filter(hero => hero.unit === unit);
  }
}

/**
 * Battalion Service
 * Manages battalion information
 */
export class BattalionService extends BaseCMSService<Battalion> {
  constructor() {
    super('battalions');
  }

  protected async fetchFromDatabase(): Promise<Battalion[]> {
    // TODO: Implement Firebase integration
    return [];
  }

  protected async saveToDatabase(item: Battalion): Promise<Battalion> {
    // TODO: Implement Firebase integration
    return item;
  }

  protected async deleteFromDatabase(id: string): Promise<void> {
    // TODO: Implement Firebase integration
  }

  protected async updateInDatabase(id: string, updates: Partial<Battalion>): Promise<Battalion> {
    // TODO: Implement Firebase integration
    const existing = await this.getById(id);
    return { ...existing!, ...updates, updatedAt: new Date() };
  }

  async getBattalionsByNumber(): Promise<Battalion[]> {
    const battalions = await this.getVisible();
    return battalions.sort((a, b) => a.number.localeCompare(b.number));
  }
}

/**
 * Iron Swords Content Service
 * Manages Iron Swords operation content
 */
export class IronSwordsService extends BaseCMSService<IronSwordsContent> {
  constructor() {
    super('iron-swords-content');
  }

  protected async fetchFromDatabase(): Promise<IronSwordsContent[]> {
    // TODO: Implement Firebase integration
    return [];
  }

  protected async saveToDatabase(item: IronSwordsContent): Promise<IronSwordsContent> {
    // TODO: Implement Firebase integration
    return item;
  }

  protected async deleteFromDatabase(id: string): Promise<void> {
    // TODO: Implement Firebase integration
  }

  protected async updateInDatabase(id: string, updates: Partial<IronSwordsContent>): Promise<IronSwordsContent> {
    // TODO: Implement Firebase integration
    const existing = await this.getById(id);
    return { ...existing!, ...updates, updatedAt: new Date() };
  }

  async getActiveOperation(): Promise<IronSwordsContent | null> {
    const operations = await this.getVisible(1);
    return operations.length > 0 ? operations[0] : null;
  }
}

/**
 * Site Settings Service
 * Manages global site configuration
 */
export class SiteSettingsService extends BaseCMSService<SiteSettings> {
  constructor() {
    super('site-settings');
  }

  protected async fetchFromDatabase(): Promise<SiteSettings[]> {
    // TODO: Implement Firebase integration
    return [];
  }

  protected async saveToDatabase(item: SiteSettings): Promise<SiteSettings> {
    // TODO: Implement Firebase integration
    return item;
  }

  protected async deleteFromDatabase(id: string): Promise<void> {
    // TODO: Implement Firebase integration
  }

  protected async updateInDatabase(id: string, updates: Partial<SiteSettings>): Promise<SiteSettings> {
    // TODO: Implement Firebase integration
    const existing = await this.getById(id);
    return { ...existing!, ...updates, updatedAt: new Date() };
  }

  async getCurrentSettings(): Promise<SiteSettings | null> {
    const settings = await this.getVisible(1);
    return settings.length > 0 ? settings[0] : null;
  }
}

/**
 * Service Factory for easy access to all CMS services
 */
export class CMSServiceFactory {
  private static heroService: HeroSectionService;
  private static navigationService: NavigationService;
  private static contentSectionService: ContentSectionService;
  private static heroMemberService: HeroMemberService;
  private static battalionService: BattalionService;
  private static ironSwordsService: IronSwordsService;
  private static siteSettingsService: SiteSettingsService;

  static getHeroService(): HeroSectionService {
    if (!this.heroService) {
      this.heroService = new HeroSectionService();
    }
    return this.heroService;
  }

  static getNavigationService(): NavigationService {
    if (!this.navigationService) {
      this.navigationService = new NavigationService();
    }
    return this.navigationService;
  }

  static getContentSectionService(): ContentSectionService {
    if (!this.contentSectionService) {
      this.contentSectionService = new ContentSectionService();
    }
    return this.contentSectionService;
  }

  static getHeroMemberService(): HeroMemberService {
    if (!this.heroMemberService) {
      this.heroMemberService = new HeroMemberService();
    }
    return this.heroMemberService;
  }

  static getBattalionService(): BattalionService {
    if (!this.battalionService) {
      this.battalionService = new BattalionService();
    }
    return this.battalionService;
  }

  static getIronSwordsService(): IronSwordsService {
    if (!this.ironSwordsService) {
      this.ironSwordsService = new IronSwordsService();
    }
    return this.ironSwordsService;
  }

  static getSiteSettingsService(): SiteSettingsService {
    if (!this.siteSettingsService) {
      this.siteSettingsService = new SiteSettingsService();
    }
    return this.siteSettingsService;
  }
}