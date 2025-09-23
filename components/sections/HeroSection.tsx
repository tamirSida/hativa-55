'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { HeroSection, CTAButton } from '@/lib/types/cms';
import EditableSection from '@/components/admin/editable-section';
import HeroEditor from '@/components/cms/hero-editor';
import { CMSHelpers } from '@/lib/cms/firebase-services';

interface HeroSectionProps {
  language?: 'he' | 'en';
}

export default function HeroSectionComponent({ language = 'he' }: HeroSectionProps) {
  const [heroData, setHeroData] = useState<HeroSection | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [showEditor, setShowEditor] = useState(false);

  useEffect(() => {
    loadHeroData();
  }, []);

  // Slideshow effect
  useEffect(() => {
    if (!heroData?.slideshowEnabled || heroData.backgroundImages.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroData.backgroundImages.length);
    }, heroData.slideDuration * 1000);

    return () => clearInterval(interval);
  }, [heroData]);

  const loadHeroData = async () => {
    try {
      // Try to load from Firebase CMS
      const { CMSHelpers } = await import('@/lib/cms/firebase-services');
      const data = await CMSHelpers.getActiveHero();
      
      if (data) {
        setHeroData(data);
      } else {
        // Fallback to default data if no CMS data found
        setHeroData(getDefaultHeroData());
      }
    } catch (error) {
      console.error('Failed to load hero data from CMS, using default:', error);
      setHeroData(getDefaultHeroData());
    } finally {
      setIsLoading(false);
    }
  };

  const getDefaultHeroData = (): HeroSection => ({
    id: 'default-hero',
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
    order: 1,
    createdAt: new Date(),
    updatedAt: new Date()
  });

  const getText = (textHe: string, textEn: string): string => {
    return language === 'he' ? textHe : textEn;
  };

  const getButtonClass = (variant: CTAButton['variant']): string => {
    switch (variant) {
      case 'primary':
        return 'btn-primary';
      case 'secondary':
        return 'btn-secondary';
      case 'outline':
        return 'btn-outline';
      case 'accent':
        return 'btn-accent';
      default:
        return 'btn-primary';
    }
  };

  const renderCTAButton = (button: CTAButton) => {
    const text = getText(button.textHe, button.textEn);
    const buttonClass = getButtonClass(button.variant);

    if (button.isExternal) {
      return (
        <a
          key={button.id}
          href={button.href}
          target="_blank"
          rel="noopener noreferrer"
          className={`${buttonClass} inline-flex items-center justify-center gap-2 w-full sm:w-auto min-w-0 text-center`}
        >
          {button.icon && <i className={button.icon} />}
          <span>{text}</span>
          <i className="fas fa-external-link-alt text-sm" />
        </a>
      );
    }

    return (
      <Link
        key={button.id}
        href={button.href}
        className={`${buttonClass} inline-flex items-center gap-2`}
      >
        {button.icon && <i className={button.icon} />}
        <span>{text}</span>
      </Link>
    );
  };

  if (isLoading) {
    return (
      <div className="hero-gradient min-h-screen flex items-center justify-center">
        <div className="text-center text-white">
          <i className="fas fa-spinner fa-spin text-4xl mb-4" />
          <p className="text-xl">
            {language === 'he' ? 'טוען...' : 'Loading...'}
          </p>
        </div>
      </div>
    );
  }

  if (!heroData) {
    return null;
  }

  const nextSlide = () => {
    if (!heroData) return;
    setCurrentSlide((prev) => (prev + 1) % heroData.backgroundImages.length);
  };

  const prevSlide = () => {
    if (!heroData) return;
    setCurrentSlide((prev) => 
      prev === 0 ? heroData.backgroundImages.length - 1 : prev - 1
    );
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  const handleImageLoad = () => {
    setImageLoaded(true);
    setImageError(false);
  };

  const handleImageError = () => {
    setImageError(true);
    setImageLoaded(false);
  };

  const handleEditHero = () => {
    setShowEditor(true);
  };

  const handleSaveHero = async (updatedHero: HeroSection) => {
    try {
      // Save to Firebase
      await CMSHelpers.saveHero(updatedHero);
      
      // Update local state
      setHeroData(updatedHero);
      
      console.log('Hero data saved successfully');
    } catch (error) {
      console.error('Error saving hero data:', error);
      throw error;
    }
  };

  return (
    <>
    <EditableSection 
      onEdit={handleEditHero}
      editLabel="Edit Hero"
      canDelete={false}
    >
      <section className="relative min-h-screen flex items-center">
      {/* Background Image */}
      {heroData.backgroundImages.length > 0 && (
        <div className="absolute inset-0 z-0">
          {/* Loading placeholder */}
          {!imageLoaded && !imageError && (
            <div className="absolute inset-0 bg-gradient-to-br from-red-600 to-black flex items-center justify-center">
              <div className="text-white text-center">
                <i className="fas fa-spinner fa-spin text-4xl mb-4" />
                <p className="text-xl">
                  {language === 'he' ? 'טוען תמונה...' : 'Loading image...'}
                </p>
              </div>
            </div>
          )}

          {/* Error fallback */}
          {imageError && (
            <div className="absolute inset-0 bg-gradient-to-br from-red-600 to-black flex items-center justify-center">
              <div className="text-white text-center">
                <i className="fas fa-shield-alt text-6xl mb-4 opacity-50" />
                <h2 className="text-2xl font-bold mb-2">
                  {language === 'he' ? 'חטיבה 55' : 'Battalion 55'}
                </h2>
                <p className="text-lg opacity-75">
                  {language === 'he' 
                    ? 'בזכות היסטוריה מפוארת, למען עתיד מבטיח' 
                    : 'Thanks to a glorious history, for a promising future'
                  }
                </p>
              </div>
            </div>
          )}

          {/* Main image */}
          {heroData.backgroundImages.map((image, index) => (
            <div
              key={image.id}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                index === currentSlide && imageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <img
                src={image.url}
                alt={image.alt}
                onLoad={handleImageLoad}
                onError={handleImageError}
                className="w-full h-full object-cover"
                loading="eager"
              />
            </div>
          ))}
          
          {/* Overlay - reduced opacity */}
          <div className="absolute inset-0 hero-gradient opacity-40" />
        </div>
      )}


      {/* Slideshow Controls */}
      {heroData.slideshowEnabled && heroData.backgroundImages.length > 1 && (
        <>
          {/* Navigation Arrows */}
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 z-30 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-3 rounded-full transition-all duration-200 hover:scale-110"
            aria-label="תמונה קודמת"
          >
            <i className="fas fa-chevron-right text-xl" />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 z-30 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-3 rounded-full transition-all duration-200 hover:scale-110"
            aria-label="תמונה הבאה"
          >
            <i className="fas fa-chevron-left text-xl" />
          </button>

          {/* Slide Indicators */}
          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-30 flex gap-2">
            {heroData.backgroundImages.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`w-3 h-3 rounded-full transition-all duration-200 ${
                  index === currentSlide 
                    ? 'bg-white scale-125' 
                    : 'bg-white bg-opacity-50 hover:bg-opacity-75'
                }`}
                aria-label={`עבור לתמונה ${index + 1}`}
              />
            ))}
          </div>

          {/* Image Caption */}
          {heroData.backgroundImages[currentSlide]?.caption && (
            <div className="absolute bottom-20 left-4 z-30 bg-black bg-opacity-50 text-white px-4 py-2 rounded-lg">
              <p className="text-sm">{heroData.backgroundImages[currentSlide].caption}</p>
            </div>
          )}
        </>
      )}
      
      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="max-w-4xl mx-auto">
          {/* Logo */}
          <div className="flex justify-center mb-8 fade-in">
            <Image
              src="/logo.svg"
              alt={getText(heroData.titleHe, heroData.titleEn)}
              width={120}
              height={120}
              className="h-28 w-auto"
              priority
            />
          </div>

          {/* Main Title with Text Shadow */}
          <h1 className="text-hero text-white mb-6 fade-in drop-shadow-2xl" style={{ animationDelay: '0.2s', textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}>
            {getText(heroData.titleHe, heroData.titleEn)}
          </h1>
          
          {/* Subtitle with Text Shadow */}
          <h2 className="text-subtitle text-white mb-8 fade-in drop-shadow-xl" style={{ animationDelay: '0.4s', textShadow: '1px 1px 3px rgba(0,0,0,0.8)' }}>
            {getText(heroData.subtitleHe, heroData.subtitleEn)}
          </h2>
          
          {/* Description with Text Shadow */}
          {(heroData.descriptionHe || heroData.descriptionEn) && (
            <p className="text-body text-white mb-12 max-w-3xl mx-auto fade-in leading-relaxed drop-shadow-lg" style={{ animationDelay: '0.6s', textShadow: '1px 1px 2px rgba(0,0,0,0.8)' }}>
              {getText(heroData.descriptionHe || '', heroData.descriptionEn || '')}
            </p>
          )}
          
          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap justify-center gap-3 sm:gap-4 md:gap-6 fade-in" style={{ animationDelay: '0.8s' }}>
            {heroData.ctaButtons
              .sort((a, b) => a.order - b.order)
              .map(renderCTAButton)
            }
          </div>
        </div>

      </div>

      {/* Decorative Elements */}
      <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-white to-transparent z-20" />
      </section>
    </EditableSection>
    
    {/* Hero Editor Modal */}
    {showEditor && heroData && (
      <HeroEditor
        heroData={heroData}
        onSave={handleSaveHero}
        onClose={() => setShowEditor(false)}
      />
    )}
  </>
  );
}