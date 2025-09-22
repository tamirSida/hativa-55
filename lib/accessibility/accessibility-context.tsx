'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';

interface AccessibilitySettings {
  fontSize: 'small' | 'normal' | 'large' | 'extra-large';
  contrast: 'normal' | 'high' | 'inverted';
  colorScheme: 'normal' | 'deuteranopia' | 'protanopia' | 'tritanopia' | 'monochrome';
  lineSpacing: 'normal' | 'wide' | 'extra-wide';
  letterSpacing: 'normal' | 'wide' | 'extra-wide';
  focusIndicator: boolean;
  reduceMotion: boolean;
  underlineLinks: boolean;
  boldText: boolean;
}

interface AccessibilityContextType {
  settings: AccessibilitySettings;
  updateSetting: <K extends keyof AccessibilitySettings>(
    key: K,
    value: AccessibilitySettings[K]
  ) => void;
  resetSettings: () => void;
  isAccessibilityMenuOpen: boolean;
  toggleAccessibilityMenu: () => void;
  presets: {
    dyslexia: () => void;
    lowVision: () => void;
    motorImpairment: () => void;
    colorBlind: () => void;
  };
}

const defaultSettings: AccessibilitySettings = {
  fontSize: 'normal',
  contrast: 'normal',
  colorScheme: 'normal',
  lineSpacing: 'normal',
  letterSpacing: 'normal',
  focusIndicator: true,
  reduceMotion: false,
  underlineLinks: false,
  boldText: false,
};

const AccessibilityContext = createContext<AccessibilityContextType | null>(null);

export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within AccessibilityProvider');
  }
  return context;
}

interface AccessibilityProviderProps {
  children: ReactNode;
}

export function AccessibilityProvider({ children }: AccessibilityProviderProps) {
  const [settings, setSettings] = useState<AccessibilitySettings>(defaultSettings);
  const [isAccessibilityMenuOpen, setIsAccessibilityMenuOpen] = useState(false);

  // Load settings from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('accessibility-settings');
    if (saved) {
      try {
        setSettings(JSON.parse(saved));
      } catch (error) {
        console.error('Error loading accessibility settings:', error);
      }
    }
  }, []);

  // Save settings to localStorage when they change
  useEffect(() => {
    localStorage.setItem('accessibility-settings', JSON.stringify(settings));
    applyAccessibilityStyles(settings);
  }, [settings]);

  const updateSetting = <K extends keyof AccessibilitySettings>(
    key: K,
    value: AccessibilitySettings[K]
  ) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
  };

  const toggleAccessibilityMenu = () => {
    setIsAccessibilityMenuOpen(!isAccessibilityMenuOpen);
  };

  // Accessibility presets
  const presets = {
    dyslexia: () => {
      setSettings({
        ...settings,
        fontSize: 'large',
        lineSpacing: 'wide',
        letterSpacing: 'wide',
        boldText: false,
        underlineLinks: true,
        reduceMotion: true,
      });
    },
    lowVision: () => {
      setSettings({
        ...settings,
        fontSize: 'extra-large',
        contrast: 'high',
        boldText: true,
        focusIndicator: true,
        underlineLinks: true,
      });
    },
    motorImpairment: () => {
      setSettings({
        ...settings,
        fontSize: 'large',
        focusIndicator: true,
        reduceMotion: true,
        lineSpacing: 'wide',
      });
    },
    colorBlind: () => {
      setSettings({
        ...settings,
        colorScheme: 'deuteranopia',
        underlineLinks: true,
        boldText: true,
      });
    },
  };

  const value: AccessibilityContextType = {
    settings,
    updateSetting,
    resetSettings,
    isAccessibilityMenuOpen,
    toggleAccessibilityMenu,
    presets,
  };

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
}

// Apply accessibility styles to document
function applyAccessibilityStyles(settings: AccessibilitySettings) {
  const root = document.documentElement;
  
  // Font size
  const fontSizeMap = {
    small: '14px',
    normal: '16px',
    large: '18px',
    'extra-large': '22px',
  };
  root.style.setProperty('--base-font-size', fontSizeMap[settings.fontSize]);

  // Line spacing
  const lineSpacingMap = {
    normal: '1.6',
    wide: '2.0',
    'extra-wide': '2.5',
  };
  root.style.setProperty('--line-height', lineSpacingMap[settings.lineSpacing]);

  // Letter spacing
  const letterSpacingMap = {
    normal: '0',
    wide: '0.05em',
    'extra-wide': '0.1em',
  };
  root.style.setProperty('--letter-spacing', letterSpacingMap[settings.letterSpacing]);

  // Bold text
  root.style.setProperty('--font-weight', settings.boldText ? '600' : '400');

  // Contrast
  const contrastClasses = ['high-contrast', 'inverted-contrast'];
  contrastClasses.forEach(cls => root.classList.remove(cls));
  if (settings.contrast !== 'normal') {
    root.classList.add(`${settings.contrast}-contrast`);
  }

  // Color scheme
  const colorSchemeClasses = ['deuteranopia', 'protanopia', 'tritanopia', 'monochrome'];
  colorSchemeClasses.forEach(cls => root.classList.remove(cls));
  if (settings.colorScheme !== 'normal') {
    root.classList.add(settings.colorScheme);
  }

  // Reduce motion
  root.style.setProperty('--animation-duration', settings.reduceMotion ? '0s' : '0.3s');
  root.style.setProperty('--transition-duration', settings.reduceMotion ? '0s' : '0.2s');

  // Underline links
  root.classList.toggle('underline-links', settings.underlineLinks);

  // Focus indicator
  root.classList.toggle('enhanced-focus', settings.focusIndicator);
}