import { CMSContentBase, Language } from '@/lib/types/cms';

/**
 * Abstract base class for all CMS services
 * Follows OOP principles with common functionality
 */
export abstract class BaseCMSService<T extends CMSContentBase> {
  protected collectionName: string;
  protected cache: Map<string, T> = new Map();
  protected cacheExpiry: number = 5 * 60 * 1000; // 5 minutes
  protected lastCacheUpdate: number = 0;

  constructor(collectionName: string) {
    this.collectionName = collectionName;
  }

  /**
   * Abstract methods to be implemented by child classes
   */
  protected abstract fetchFromDatabase(): Promise<T[]>;
  protected abstract saveToDatabase(item: T): Promise<T>;
  protected abstract deleteFromDatabase(id: string): Promise<void>;
  protected abstract updateInDatabase(id: string, updates: Partial<T>): Promise<T>;

  /**
   * Common CRUD operations
   */
  async getAll(): Promise<T[]> {
    if (this.isCacheValid()) {
      return Array.from(this.cache.values());
    }

    const items = await this.fetchFromDatabase();
    this.updateCache(items);
    return items;
  }

  async getById(id: string): Promise<T | null> {
    if (this.cache.has(id) && this.isCacheValid()) {
      return this.cache.get(id) || null;
    }

    const items = await this.getAll();
    return items.find(item => item.id === id) || null;
  }

  async getVisible(limit?: number): Promise<T[]> {
    const items = await this.getAll();
    const visible = items
      .filter(item => item.isVisible)
      .sort((a, b) => a.order - b.order);
    
    return limit ? visible.slice(0, limit) : visible;
  }

  async create(data: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<T> {
    const now = new Date();
    const item: T = {
      ...data,
      id: this.generateId(),
      createdAt: now,
      updatedAt: now,
    } as T;

    const savedItem = await this.saveToDatabase(item);
    this.cache.set(savedItem.id, savedItem);
    return savedItem;
  }

  async update(id: string, updates: Partial<T>): Promise<T> {
    const updatedItem = await this.updateInDatabase(id, {
      ...updates,
      updatedAt: new Date(),
    });
    
    this.cache.set(id, updatedItem);
    return updatedItem;
  }

  async delete(id: string): Promise<void> {
    await this.deleteFromDatabase(id);
    this.cache.delete(id);
  }

  async reorder(items: { id: string; order: number }[]): Promise<void> {
    const updatePromises = items.map(({ id, order }) =>
      this.update(id, { order } as Partial<T>)
    );
    await Promise.all(updatePromises);
  }

  async toggleVisibility(id: string): Promise<T> {
    const item = await this.getById(id);
    if (!item) {
      throw new Error(`Item with id ${id} not found`);
    }
    
    return this.update(id, { isVisible: !item.isVisible } as Partial<T>);
  }

  /**
   * Cache management
   */
  protected isCacheValid(): boolean {
    return Date.now() - this.lastCacheUpdate < this.cacheExpiry;
  }

  protected updateCache(items: T[]): void {
    this.cache.clear();
    items.forEach(item => this.cache.set(item.id, item));
    this.lastCacheUpdate = Date.now();
  }

  protected invalidateCache(): void {
    this.cache.clear();
    this.lastCacheUpdate = 0;
  }

  /**
   * Utility methods
   */
  protected generateId(): string {
    return `${this.collectionName}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  protected validateItem(item: Partial<T>): string[] {
    const errors: string[] = [];
    
    if (!item.isVisible === undefined) {
      errors.push('isVisible is required');
    }
    
    if (item.order === undefined || item.order < 0) {
      errors.push('order must be a non-negative number');
    }

    return errors;
  }

  /**
   * Search functionality
   */
  async search(query: string, fields: (keyof T)[]): Promise<T[]> {
    const items = await this.getVisible();
    const lowercaseQuery = query.toLowerCase();

    return items.filter(item =>
      fields.some(field => {
        const value = item[field];
        return typeof value === 'string' && 
               value.toLowerCase().includes(lowercaseQuery);
      })
    );
  }

  /**
   * Bulk operations
   */
  async bulkUpdate(updates: { id: string; data: Partial<T> }[]): Promise<T[]> {
    const updatePromises = updates.map(({ id, data }) => this.update(id, data));
    return Promise.all(updatePromises);
  }

  async bulkDelete(ids: string[]): Promise<void> {
    const deletePromises = ids.map(id => this.delete(id));
    await Promise.all(deletePromises);
  }

  /**
   * Content localization helpers
   */
  protected getLocalizedField<K extends keyof T>(
    item: T,
    fieldBase: string,
    language: Language = 'he'
  ): string {
    const field = `${fieldBase}${language.charAt(0).toUpperCase() + language.slice(1)}` as K;
    return (item[field] as string) || '';
  }

  protected validateLocalizedContent(
    data: Partial<T>,
    requiredFields: string[]
  ): string[] {
    const errors: string[] = [];
    const languages: Language[] = ['he', 'en'];

    requiredFields.forEach(field => {
      languages.forEach(lang => {
        const localizedField = `${field}${lang.charAt(0).toUpperCase() + lang.slice(1)}`;
        if (!data[localizedField as keyof T]) {
          errors.push(`${localizedField} is required`);
        }
      });
    });

    return errors;
  }
}

/**
 * Service factory for dependency injection
 */
export class CMSServiceRegistry {
  private static services: Map<string, BaseCMSService<CMSContentBase>> = new Map();

  static register<T extends CMSContentBase>(
    name: string,
    service: BaseCMSService<T>
  ): void {
    this.services.set(name, service);
  }

  static get<T extends CMSContentBase>(name: string): BaseCMSService<T> | null {
    return this.services.get(name) as BaseCMSService<T> || null;
  }

  static getAll(): Map<string, BaseCMSService<CMSContentBase>> {
    return new Map(this.services);
  }

  static clear(): void {
    this.services.clear();
  }
}

/**
 * Content validation utilities
 */
export class CMSValidator {
  static validateFASIcon(icon: string): boolean {
    return /^fa[srlb]\s+fa-[\w-]+$/.test(icon);
  }

  static validateHexColor(color: string): boolean {
    return /^#[0-9A-F]{6}$/i.test(color);
  }

  static validateUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  static validateEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  static sanitizeHtml(html: string): string {
    // Basic HTML sanitization - in production, use a proper library like DOMPurify
    return html
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
      .replace(/on\w+="[^"]*"/gi, '');
  }
}