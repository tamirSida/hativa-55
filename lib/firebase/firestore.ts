// Firestore service layer - implements the abstract CMS services

import { 
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  Timestamp,
  DocumentSnapshot,
  QuerySnapshot
} from 'firebase/firestore';
import { db, initializeFirebase } from './config';
import { BaseCMSService } from '@/lib/cms/base-service';
import { CMSContentBase } from '@/lib/types/cms';
import { COLLECTIONS } from './config';

/**
 * Firebase Firestore implementation of the base CMS service
 * Extends the abstract base class with Firestore operations
 */
export class FirestoreCMSService<T extends CMSContentBase> extends BaseCMSService<T> {
  private isInitialized = false;

  constructor(collectionName: string) {
    super(collectionName);
  }

  // Initialize Firestore connection
  async initializeFirestore() {
    if (typeof window === 'undefined') return;
    
    try {
      // Initialize Firebase
      initializeFirebase();
      this.isInitialized = true;
      console.log(`Firestore collection "${this.collectionName}" initialized successfully`);
    } catch (error) {
      console.error('Firestore initialization error:', error);
      throw error;
    }
  }

  private ensureInitialized() {
    if (!this.isInitialized) {
      throw new Error(`Firestore service for "${this.collectionName}" not initialized`);
    }
  }

  private documentToObject(doc: DocumentSnapshot): T {
    const data = doc.data();
    if (!data) {
      throw new Error(`Document ${doc.id} has no data`);
    }
    
    return {
      ...data,
      id: doc.id,
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
    } as T;
  }

  // Abstract method implementations for Firestore
  protected async fetchFromDatabase(): Promise<T[]> {
    this.ensureInitialized();

    try {
      const collectionRef = collection(db, this.collectionName);
      const q = query(collectionRef, orderBy('order', 'asc'));
      const snapshot = await getDocs(q);
      
      return snapshot.docs.map(doc => this.documentToObject(doc));
    } catch (error) {
      console.error(`Error fetching from ${this.collectionName}:`, error);
      return [];
    }
  }

  protected async saveToDatabase(item: T): Promise<T> {
    this.ensureInitialized();

    try {
      const collectionRef = collection(db, this.collectionName);
      const dataToSave = {
        ...item,
        createdAt: Timestamp.fromDate(item.createdAt),
        updatedAt: Timestamp.fromDate(item.updatedAt),
      };
      
      const docRef = await addDoc(collectionRef, dataToSave);
      return { ...item, id: docRef.id };
    } catch (error) {
      console.error(`Error saving to ${this.collectionName}:`, error);
      throw error;
    }
  }

  protected async updateInDatabase(id: string, updates: Partial<T>): Promise<T> {
    this.ensureInitialized();

    try {
      const docRef = doc(db, this.collectionName, id);
      const updateData = {
        ...updates,
        updatedAt: Timestamp.fromDate(new Date()),
      };
      
      await updateDoc(docRef, updateData);
      
      const updatedDoc = await getDoc(docRef);
      return this.documentToObject(updatedDoc);
    } catch (error) {
      console.error(`Error updating in ${this.collectionName}:`, error);
      throw error;
    }
  }

  protected async deleteFromDatabase(id: string): Promise<void> {
    this.ensureInitialized();

    try {
      const docRef = doc(db, this.collectionName, id);
      await deleteDoc(docRef);
    } catch (error) {
      console.error(`Error deleting from ${this.collectionName}:`, error);
      throw error;
    }
  }

  // Real-time listeners for CMS updates
  subscribeToChanges(callback: (items: T[]) => void): () => void {
    if (!this.isInitialized) {
      console.warn('Firestore not initialized, cannot subscribe to changes');
      return () => {};
    }

    try {
      const collectionRef = collection(db, this.collectionName);
      const q = query(collectionRef, orderBy('order', 'asc'));
      
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const items = snapshot.docs.map(doc => this.documentToObject(doc));
        callback(items);
      });
      
      return unsubscribe;
    } catch (error) {
      console.error(`Error subscribing to ${this.collectionName}:`, error);
      return () => {};
    }
  }
}

/**
 * Factory function to create Firestore-backed CMS services
 */
export function createFirestoreCMSService<T extends CMSContentBase>(
  collectionName: string
): FirestoreCMSService<T> {
  return new FirestoreCMSService<T>(collectionName);
}

/**
 * Pre-configured Firestore services for each content type
 */
export const firestoreServices = {
  heroSections: createFirestoreCMSService(COLLECTIONS.HERO_SECTIONS),
  navigationItems: createFirestoreCMSService(COLLECTIONS.NAVIGATION_ITEMS),
  contentSections: createFirestoreCMSService(COLLECTIONS.CONTENT_SECTIONS),
  memorialEvents: createFirestoreCMSService(COLLECTIONS.MEMORIAL_EVENTS),
  contactInfo: createFirestoreCMSService(COLLECTIONS.CONTACT_INFO),
  contactForms: createFirestoreCMSService(COLLECTIONS.CONTACT_FORMS),
  donationInfo: createFirestoreCMSService(COLLECTIONS.DONATION_INFO),
  scholarshipInfo: createFirestoreCMSService(COLLECTIONS.SCHOLARSHIP_INFO),
  pageConfig: createFirestoreCMSService(COLLECTIONS.PAGE_CONFIG),
} as const;