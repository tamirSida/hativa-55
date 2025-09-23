import { CMSContentBase, Language } from '@/lib/types/cms';

/**
 * Abstract base class for all CMS services
 * Follows OOP principles with common functionality
 */
/**
 * Action types for undo/redo functionality
 */
export interface CMSAction<T> {
  type: 'create' | 'update' | 'delete' | 'reorder' | 'toggle-visibility';
  itemId: string;
  previousState?: T;
  newState?: T;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

export abstract class BaseCMSService<T extends CMSContentBase> {
  protected collectionName: string;
  protected cache: Map<string, T> = new Map();
  protected cacheExpiry: number = 5 * 60 * 1000; // 5 minutes
  protected lastCacheUpdate: number = 0;
  
  // Undo/Redo stack functionality
  protected undoStack: CMSAction<T>[] = [];
  protected redoStack: CMSAction<T>[] = [];
  protected maxStackSize: number = 50;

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
    
    // Record action for undo/redo
    this.addToUndoStack({
      type: 'create',
      itemId: savedItem.id,
      newState: savedItem,
      timestamp: Date.now()
    });
    
    return savedItem;
  }

  async update(id: string, updates: Partial<T>): Promise<T> {
    // Get previous state for undo
    const previousState = await this.getById(id);
    
    const updatedItem = await this.updateInDatabase(id, {
      ...updates,
      updatedAt: new Date(),
    });
    
    this.cache.set(id, updatedItem);
    
    // Record action for undo/redo
    if (previousState) {
      this.addToUndoStack({
        type: 'update',
        itemId: id,
        previousState,
        newState: updatedItem,
        timestamp: Date.now()
      });
    }
    
    return updatedItem;
  }

  async delete(id: string): Promise<void> {
    // Get previous state for undo
    const previousState = await this.getById(id);
    
    await this.deleteFromDatabase(id);
    this.cache.delete(id);
    
    // Record action for undo/redo
    if (previousState) {
      this.addToUndoStack({
        type: 'delete',
        itemId: id,
        previousState,
        timestamp: Date.now()
      });
    }
  }

  async reorder(items: { id: string; order: number }[]): Promise<void> {
    // Get current order for undo
    const currentItems = await this.getAll();
    const previousOrder = currentItems.map(item => ({ 
      id: item.id, 
      order: item.order 
    }));
    
    const updatePromises = items.map(({ id, order }) =>
      this.update(id, { order } as Partial<T>)
    );
    await Promise.all(updatePromises);
    
    // Record action for undo/redo
    this.addToUndoStack({
      type: 'reorder',
      itemId: 'bulk-reorder',
      timestamp: Date.now(),
      metadata: {
        previousOrder,
        newOrder: items
      }
    });
  }

  async toggleVisibility(id: string): Promise<T> {
    const item = await this.getById(id);
    if (!item) {
      throw new Error(`Item with id ${id} not found`);
    }
    
    const previousState = { ...item };
    const updatedItem = await this.update(id, { isVisible: !item.isVisible } as Partial<T>);
    
    // Record action for undo/redo
    this.addToUndoStack({
      type: 'toggle-visibility',
      itemId: id,
      previousState,
      newState: updatedItem,
      timestamp: Date.now()
    });
    
    return updatedItem;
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
   * Undo/Redo functionality
   */
  protected addToUndoStack(action: CMSAction<T>): void {
    this.undoStack.push(action);
    
    // Clear redo stack when new action is performed
    this.redoStack = [];
    
    // Limit stack size
    if (this.undoStack.length > this.maxStackSize) {
      this.undoStack.shift();
    }
  }

  async undo(): Promise<T | null> {
    const action = this.undoStack.pop();
    if (!action) {
      return null;
    }

    let result: T | null = null;

    try {
      switch (action.type) {
        case 'create':
          // Undo create by deleting the item
          await this.deleteFromDatabase(action.itemId);
          this.cache.delete(action.itemId);
          break;

        case 'update':
          // Undo update by restoring previous state
          if (action.previousState) {
            result = await this.updateInDatabase(action.itemId, action.previousState);
            this.cache.set(action.itemId, result);
          }
          break;

        case 'delete':
          // Undo delete by recreating the item
          if (action.previousState) {
            result = await this.saveToDatabase(action.previousState);
            this.cache.set(action.itemId, result);
          }
          break;

        case 'toggle-visibility':
          // Undo visibility toggle
          if (action.previousState) {
            result = await this.update(action.itemId, { 
              isVisible: action.previousState.isVisible 
            } as Partial<T>);
          }
          break;

        case 'reorder':
          // Undo reorder by restoring previous order
          if (action.metadata?.previousOrder && Array.isArray(action.metadata.previousOrder)) {
            await this.reorder(action.metadata.previousOrder as { id: string; order: number }[]);
          }
          break;
      }

      // Add to redo stack
      this.redoStack.push(action);
      
      // Limit redo stack size
      if (this.redoStack.length > this.maxStackSize) {
        this.redoStack.shift();
      }

      return result;
    } catch (error) {
      // If undo fails, restore action to undo stack
      this.undoStack.push(action);
      console.error('Undo operation failed:', error);
      throw error;
    }
  }

  async redo(): Promise<T | null> {
    const action = this.redoStack.pop();
    if (!action) {
      return null;
    }

    let result: T | null = null;

    try {
      switch (action.type) {
        case 'create':
          // Redo create
          if (action.newState) {
            result = await this.saveToDatabase(action.newState);
            this.cache.set(action.itemId, result);
          }
          break;

        case 'update':
          // Redo update
          if (action.newState) {
            result = await this.updateInDatabase(action.itemId, action.newState);
            this.cache.set(action.itemId, result);
          }
          break;

        case 'delete':
          // Redo delete
          await this.deleteFromDatabase(action.itemId);
          this.cache.delete(action.itemId);
          break;

        case 'toggle-visibility':
          // Redo visibility toggle
          if (action.newState) {
            result = await this.update(action.itemId, { 
              isVisible: action.newState.isVisible 
            } as Partial<T>);
          }
          break;

        case 'reorder':
          // Redo reorder
          if (action.metadata?.newOrder && Array.isArray(action.metadata.newOrder)) {
            await this.reorder(action.metadata.newOrder as { id: string; order: number }[]);
          }
          break;
      }

      // Add back to undo stack
      this.undoStack.push(action);
      
      return result;
    } catch (error) {
      // If redo fails, restore action to redo stack
      this.redoStack.push(action);
      console.error('Redo operation failed:', error);
      throw error;
    }
  }

  canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  getUndoStackSize(): number {
    return this.undoStack.length;
  }

  getRedoStackSize(): number {
    return this.redoStack.length;
  }

  clearUndoRedoHistory(): void {
    this.undoStack = [];
    this.redoStack = [];
  }

  getLastAction(): CMSAction<T> | null {
    return this.undoStack.length > 0 ? this.undoStack[this.undoStack.length - 1] : null;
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