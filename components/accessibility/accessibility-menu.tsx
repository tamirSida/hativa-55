'use client';

import React, { useState, useRef } from 'react';
import { useAccessibility } from '@/lib/accessibility/accessibility-context';

export default function AccessibilityMenu() {
  const {
    settings,
    updateSetting,
    resetSettings,
    isAccessibilityMenuOpen,
    toggleAccessibilityMenu,
    presets,
  } = useAccessibility();

  const [position, setPosition] = useState({ x: 16, y: 16 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const menuRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.accessibility-controls')) {
      return; // Don't drag when clicking on controls
    }
    
    setIsDragging(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    
    const newX = Math.max(0, Math.min(e.clientX - dragStart.x, window.innerWidth - 320));
    const newY = Math.max(0, Math.min(e.clientY - dragStart.y, window.innerHeight - 100));
    
    setPosition({ x: newX, y: newY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  React.useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragStart]);

  if (!isAccessibilityMenuOpen) {
    return (
      <button
        onClick={toggleAccessibilityMenu}
        onMouseDown={handleMouseDown}
        style={{ left: position.x, top: position.y }}
        className={`fixed z-50 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full shadow-lg transition-all duration-200 ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        title="פתח תפריט נגישות / Open Accessibility Menu - ניתן לגרור / Draggable"
        aria-label="Accessibility Menu"
      >
        <i className="fas fa-universal-access text-lg" />
      </button>
    );
  }

  return (
    <div 
      ref={menuRef}
      onMouseDown={handleMouseDown}
      style={{ left: position.x, top: position.y }}
      className={`fixed z-50 bg-white rounded-lg shadow-xl border border-gray-200 w-80 max-h-[90vh] overflow-y-auto ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-blue-50">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <i className="fas fa-universal-access text-blue-600" />
            נגישות / Accessibility
            <i className="fas fa-arrows-alt text-xs text-gray-400 ml-2" title="ניתן לגרור / Draggable" />
          </h2>
          <button
            onClick={toggleAccessibilityMenu}
            className="text-gray-500 hover:text-gray-700 text-xl accessibility-controls"
          >
            <i className="fas fa-times" />
          </button>
        </div>
      </div>

      <div className="p-4 space-y-6 accessibility-controls">
        {/* Quick Presets */}
        <div>
          <h3 className="text-md font-semibold text-gray-900 mb-3">הגדרות מהירות / Quick Presets</h3>
          <div className="space-y-2">
            <button
              onClick={presets.dyslexia}
              className="w-full text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              <div className="font-medium">דיסלקציה / Dyslexia</div>
              <div className="text-sm text-gray-600">פונט גדול, ריווח מוגדל</div>
            </button>
            <button
              onClick={presets.lowVision}
              className="w-full text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              <div className="font-medium">ראייה חלשה / Low Vision</div>
              <div className="text-sm text-gray-600">טקסט גדול, ניגודיות גבוהה</div>
            </button>
            <button
              onClick={presets.motorImpairment}
              className="w-full text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              <div className="font-medium">מוגבלות מוטורית / Motor Impairment</div>
              <div className="text-sm text-gray-600">פוקוס מוגבר, פחות אנימציות</div>
            </button>
            <button
              onClick={presets.colorBlind}
              className="w-full text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              <div className="font-medium">עיוורון צבעים / Color Blind</div>
              <div className="text-sm text-gray-600">צבעים מותאמים, קישורים מודגשים</div>
            </button>
          </div>
        </div>

        {/* Font Size */}
        <div>
          <h3 className="text-md font-semibold text-gray-900 mb-3">גודל גופן / Font Size</h3>
          <div className="grid grid-cols-2 gap-2">
            {[
              { key: 'small', label: 'קטן / Small' },
              { key: 'normal', label: 'רגיל / Normal' },
              { key: 'large', label: 'גדול / Large' },
              { key: 'extra-large', label: 'ענק / X-Large' },
            ].map(option => (
              <button
                key={option.key}
                onClick={() => updateSetting('fontSize', option.key as 'small' | 'normal' | 'large' | 'extra-large')}
                className={`p-2 text-sm border rounded transition-colors duration-200 ${
                  settings.fontSize === option.key
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Contrast */}
        <div>
          <h3 className="text-md font-semibold text-gray-900 mb-3">ניגודיות / Contrast</h3>
          <div className="space-y-2">
            {[
              { key: 'normal', label: 'רגילה / Normal' },
              { key: 'high', label: 'גבוהה / High' },
              { key: 'inverted', label: 'הפוכה / Inverted' },
            ].map(option => (
              <button
                key={option.key}
                onClick={() => updateSetting('contrast', option.key as 'normal' | 'high' | 'inverted')}
                className={`w-full text-left p-2 text-sm border rounded transition-colors duration-200 ${
                  settings.contrast === option.key
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Color Scheme */}
        <div>
          <h3 className="text-md font-semibold text-gray-900 mb-3">ערכת צבעים / Color Scheme</h3>
          <div className="space-y-2">
            {[
              { key: 'normal', label: 'רגילה / Normal' },
              { key: 'deuteranopia', label: 'דאוטרנופיה / Deuteranopia' },
              { key: 'protanopia', label: 'פרוטנופיה / Protanopia' },
              { key: 'tritanopia', label: 'טריטנופיה / Tritanopia' },
              { key: 'monochrome', label: 'שחור לבן / Monochrome' },
            ].map(option => (
              <button
                key={option.key}
                onClick={() => updateSetting('colorScheme', option.key as 'normal' | 'deuteranopia' | 'protanopia' | 'tritanopia' | 'monochrome')}
                className={`w-full text-left p-2 text-sm border rounded transition-colors duration-200 ${
                  settings.colorScheme === option.key
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Spacing */}
        <div>
          <h3 className="text-md font-semibold text-gray-900 mb-3">ריווח / Spacing</h3>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium text-gray-700">ריווח שורות / Line Spacing</label>
              <div className="grid grid-cols-3 gap-2 mt-1">
                {[
                  { key: 'normal', label: 'רגיל' },
                  { key: 'wide', label: 'רחב' },
                  { key: 'extra-wide', label: 'רחב מאוד' },
                ].map(option => (
                  <button
                    key={option.key}
                    onClick={() => updateSetting('lineSpacing', option.key as 'normal' | 'wide' | 'extra-wide')}
                    className={`p-2 text-xs border rounded transition-colors duration-200 ${
                      settings.lineSpacing === option.key
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">ריווח אותיות / Letter Spacing</label>
              <div className="grid grid-cols-3 gap-2 mt-1">
                {[
                  { key: 'normal', label: 'רגיל' },
                  { key: 'wide', label: 'רחב' },
                  { key: 'extra-wide', label: 'רחב מאוד' },
                ].map(option => (
                  <button
                    key={option.key}
                    onClick={() => updateSetting('letterSpacing', option.key as 'normal' | 'wide' | 'extra-wide')}
                    className={`p-2 text-xs border rounded transition-colors duration-200 ${
                      settings.letterSpacing === option.key
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Toggle Options */}
        <div>
          <h3 className="text-md font-semibold text-gray-900 mb-3">אפשרויות נוספות / Additional Options</h3>
          <div className="space-y-3">
            {([
              { key: 'boldText' as const, label: 'טקסט מודגש / Bold Text' },
              { key: 'underlineLinks' as const, label: 'קו תחתון לקישורים / Underline Links' },
              { key: 'focusIndicator' as const, label: 'מעצר פוקוס משופר / Enhanced Focus' },
              { key: 'reduceMotion' as const, label: 'הפחת תנועה / Reduce Motion' },
            ] as const).map(option => (
              <label key={option.key} className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings[option.key] as boolean}
                  onChange={(e) => updateSetting(option.key, e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm">{option.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Reset Button */}
        <div className="pt-4 border-t border-gray-200">
          <button
            onClick={resetSettings}
            className="w-full bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
          >
            <i className="fas fa-undo" />
            איפוס הגדרות / Reset Settings
          </button>
        </div>
      </div>
    </div>
  );
}