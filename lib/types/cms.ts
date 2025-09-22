// Base CMS Content Interface
export interface CMSContentBase {
  id: string;
  isVisible: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

// Navigation and Site Content
export interface NavigationItem extends CMSContentBase {
  titleHe: string;
  titleEn: string;
  href: string;
  icon?: string; // FAS icon class
  isExternal?: boolean;
}

export interface SiteSettings extends CMSContentBase {
  siteTitleHe: string;
  siteTitleEn: string;
  logoUrl: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  language: 'he' | 'en';
  rtl: boolean;
}

// Hero Section with Slideshow Support
export interface HeroSection extends CMSContentBase {
  titleHe: string;
  titleEn: string;
  subtitleHe: string;
  subtitleEn: string;
  descriptionHe?: string;
  descriptionEn?: string;
  backgroundImages: HeroSlideImage[]; // Changed to support multiple images
  ctaButtons: CTAButton[];
  slideshowEnabled: boolean;
  slideDuration: number; // in seconds
}

export interface HeroSlideImage {
  id: string;
  url: string;
  alt: string;
  caption?: string;
  order: number;
}

export interface CTAButton {
  id: string;
  textHe: string;
  textEn: string;
  href: string;
  variant: 'primary' | 'secondary' | 'outline' | 'accent';
  icon?: string; // FAS icon class
  isExternal?: boolean;
  order: number;
}

// Content Sections
export interface ContentSection extends CMSContentBase {
  type: 'heritage' | 'memorial' | 'battalions' | 'contact' | 'iron-swords' | 'custom';
  titleHe: string;
  titleEn: string;
  contentHe: string;
  contentEn: string;
  icon?: string; // FAS icon class
  backgroundColor?: string;
  textColor?: string;
}

// Memorial/Heroes Content
export interface HeroMember extends CMSContentBase {
  nameHe: string;
  nameEn: string;
  rank?: string;
  unit?: string;
  ageAtDeath?: number;
  dateOfDeath?: string;
  biographyHe: string;
  biographyEn: string;
  photoUrl?: string;
  memorialText?: string;
}

// Battalion Information
export interface Battalion extends CMSContentBase {
  nameHe: string;
  nameEn: string;
  number: string;
  descriptionHe: string;
  descriptionEn: string;
  commanderName?: string;
  establishedYear?: number;
  icon?: string; // FAS icon class
}

// Heritage/History Content
export interface HeritageEvent extends CMSContentBase {
  titleHe: string;
  titleEn: string;
  year: number;
  descriptionHe: string;
  descriptionEn: string;
  images?: string[];
  significance?: string;
  casualties?: number;
}

// Contact Information
export interface ContactInfo extends CMSContentBase {
  type: 'phone' | 'email' | 'address' | 'social';
  labelHe: string;
  labelEn: string;
  value: string;
  icon: string; // FAS icon class
  isPrimary: boolean;
}

export interface ContactForm extends CMSContentBase {
  titleHe: string;
  titleEn: string;
  descriptionHe?: string;
  descriptionEn?: string;
  fields: ContactFormField[];
  submitButtonTextHe: string;
  submitButtonTextEn: string;
  successMessageHe: string;
  successMessageEn: string;
}

export interface ContactFormField {
  id: string;
  type: 'text' | 'email' | 'tel' | 'textarea' | 'select';
  labelHe: string;
  labelEn: string;
  placeholderHe?: string;
  placeholderEn?: string;
  required: boolean;
  options?: { value: string; labelHe: string; labelEn: string }[];
  order: number;
}

// Iron Swords Operation Content
export interface IronSwordsContent extends CMSContentBase {
  titleHe: string;
  titleEn: string;
  descriptionHe: string;
  descriptionEn: string;
  startDate: string;
  status: 'active' | 'completed' | 'commemorated';
  heroesCount: number;
  operationDetails: OperationDetail[];
}

export interface OperationDetail {
  id: string;
  titleHe: string;
  titleEn: string;
  contentHe: string;
  contentEn: string;
  icon?: string; // FAS icon class
  order: number;
}

// Donation/Support Content
export interface DonationInfo extends CMSContentBase {
  titleHe: string;
  titleEn: string;
  descriptionHe: string;
  descriptionEn: string;
  externalUrl: string;
  amounts: number[];
  currency: string;
  icon?: string; // FAS icon class
}

// Scholarship Information
export interface ScholarshipInfo extends CMSContentBase {
  titleHe: string;
  titleEn: string;
  descriptionHe: string;
  descriptionEn: string;
  eligibilityCriteriaHe: string[];
  eligibilityCriteriaEn: string[];
  applicationDeadline?: string;
  amount?: number;
  currency?: string;
}

// Page Configuration
export interface PageConfig extends CMSContentBase {
  slug: string;
  titleHe: string;
  titleEn: string;
  metaDescriptionHe?: string;
  metaDescriptionEn?: string;
  sections: string[]; // Array of section IDs in order
  layoutType: 'default' | 'memorial' | 'archive' | 'form';
}

// CMS User Management
export interface CMSUser {
  id: string;
  email: string;
  displayName: string;
  role: 'admin' | 'editor' | 'viewer';
  permissions: string[];
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Content Types Union
export type CMSContent = 
  | NavigationItem
  | SiteSettings
  | HeroSection
  | ContentSection
  | HeroMember
  | Battalion
  | HeritageEvent
  | ContactInfo
  | ContactForm
  | IronSwordsContent
  | DonationInfo
  | ScholarshipInfo
  | PageConfig;

// Language Support
export type Language = 'he' | 'en';

export interface LocalizedString {
  he: string;
  en: string;
}

// Theme Configuration
export interface ThemeConfig {
  colors: {
    primary: string; // Red
    secondary: string; // White
    accent: string; // Black
    text: string;
    background: string;
    border: string;
  };
  fonts: {
    primary: string;
    secondary: string;
  };
  rtl: boolean;
}