'use client';

import React, { useState, useEffect } from 'react';
import { HeroSection, CTAButton } from '@/lib/types/cms';
import { CMSHelpers } from '@/lib/cms/firebase-services';
import { useAdmin } from '@/lib/cms/admin-context';

interface HeroEditorProps {
  heroData: HeroSection;
  onSave: (data: HeroSection) => void;
  onClose: () => void;
}

export default function HeroEditor({ heroData, onSave, onClose }: HeroEditorProps) {
  const [formData, setFormData] = useState<HeroSection>(heroData);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'content' | 'buttons' | 'image'>('content');
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const { user, isAdminMode, toggleAdminMode, signOut } = useAdmin();

  // Check undo/redo state on component mount and after operations
  useEffect(() => {
    updateUndoRedoState();
  }, []);

  const updateUndoRedoState = () => {
    setCanUndo(CMSHelpers.canUndoHero());
    setCanRedo(CMSHelpers.canRedoHero());
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(formData);
      updateUndoRedoState();
      onClose();
    } catch (error) {
      console.error('Error saving hero data:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleUndo = async () => {
    try {
      const undoneState = await CMSHelpers.undoHeroAction();
      if (undoneState) {
        setFormData(undoneState);
      }
      updateUndoRedoState();
    } catch (error) {
      console.error('Undo failed:', error);
    }
  };

  const handleRedo = async () => {
    try {
      const redoneState = await CMSHelpers.redoHeroAction();
      if (redoneState) {
        setFormData(redoneState);
      }
      updateUndoRedoState();
    } catch (error) {
      console.error('Redo failed:', error);
    }
  };

  const addButton = () => {
    const newButton: CTAButton = {
      id: `btn-${Date.now()}`,
      textHe: 'כפתור חדש',
      textEn: 'New Button',
      href: '/new-page',
      variant: 'primary',
      icon: 'fas fa-link',
      order: formData.ctaButtons.length + 1,
    };
    setFormData({
      ...formData,
      ctaButtons: [...formData.ctaButtons, newButton]
    });
  };

  const updateButton = (index: number, updates: Partial<CTAButton>) => {
    const updatedButtons = formData.ctaButtons.map((btn, i) => 
      i === index ? { ...btn, ...updates } : btn
    );
    setFormData({
      ...formData,
      ctaButtons: updatedButtons
    });
  };

  const removeButton = (index: number) => {
    const updatedButtons = formData.ctaButtons.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      ctaButtons: updatedButtons
    });
  };

  const moveButton = (index: number, direction: 'up' | 'down') => {
    const buttons = [...formData.ctaButtons];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    
    if (newIndex >= 0 && newIndex < buttons.length) {
      [buttons[index], buttons[newIndex]] = [buttons[newIndex], buttons[index]];
      
      // Update order values
      buttons.forEach((btn, i) => {
        btn.order = i + 1;
      });
      
      setFormData({
        ...formData,
        ctaButtons: buttons
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col">
        {/* Admin Controls */}
        <div className="p-4 bg-gray-50 border-b border-gray-200">
          <div className="flex justify-between items-center">
            {/* Undo/Redo Controls */}
            <div className="flex gap-2">
              <button
                onClick={handleUndo}
                disabled={!canUndo}
                className="px-3 py-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded text-xs flex items-center gap-1 transition-colors duration-200"
                title="ביטול פעולה אחרונה / Undo"
              >
                <i className="fas fa-undo" />
                Undo
              </button>
              <button
                onClick={handleRedo}
                disabled={!canRedo}
                className="px-3 py-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded text-xs flex items-center gap-1 transition-colors duration-200"
                title="חזרה על פעולה / Redo"
              >
                <i className="fas fa-redo" />
                Redo
              </button>
            </div>

            {/* User Info & Sign Out */}
            <div className="bg-white rounded-lg shadow-lg p-3 text-sm">
              <div className="flex items-center gap-2 mb-2">
                <i className="fas fa-user text-gray-500" />
                <span className="text-gray-700 font-medium">
                  {user?.displayName || user?.email}
                </span>
              </div>
              <button
                onClick={signOut}
                className="text-red-600 hover:text-red-700 text-xs flex items-center gap-1"
              >
                <i className="fas fa-sign-out-alt" />
                יציאה / Sign Out
              </button>
            </div>
          </div>
        </div>

        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">עריכת דף הבית</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-xl"
            >
              <i className="fas fa-times" />
            </button>
          </div>
          
          {/* Tabs */}
          <div className="flex gap-1 mt-4">
            {[
              { key: 'content', label: 'תוכן', icon: 'fa-text' },
              { key: 'buttons', label: 'כפתורים', icon: 'fa-mouse-pointer' },
              { key: 'image', label: 'תמונה', icon: 'fa-image' }
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as 'content' | 'buttons' | 'image')}
                className={`px-4 py-2 rounded-t-lg transition-colors duration-200 flex items-center gap-2 ${
                  activeTab === tab.key
                    ? 'bg-red-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <i className={`fas ${tab.icon}`} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {/* Content Tab */}
          {activeTab === 'content' && (
            <div className="space-y-6">
              <div className="max-w-2xl mx-auto">
                {/* Hebrew Content */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <i className="fas fa-language" />
                    תוכן הדף
                  </h3>
                  
                  <div>
                    <label className="form-label">כותרת ראשית</label>
                    <input
                      type="text"
                      value={formData.titleHe}
                      onChange={(e) => setFormData({ ...formData, titleHe: e.target.value })}
                      className="form-input text-right"
                      placeholder="חטיבה 55"
                      dir="rtl"
                    />
                  </div>

                  <div>
                    <label className="form-label">כותרת משנה</label>
                    <input
                      type="text"
                      value={formData.subtitleHe}
                      onChange={(e) => setFormData({ ...formData, subtitleHe: e.target.value })}
                      className="form-input text-right"
                      placeholder="בזכות היסטוריה מפוארת, למען עתיד מבטיח"
                      dir="rtl"
                    />
                  </div>

                  <div>
                    <label className="form-label">תיאור</label>
                    <textarea
                      value={formData.descriptionHe || ''}
                      onChange={(e) => setFormData({ ...formData, descriptionHe: e.target.value })}
                      className="form-input text-right h-32"
                      placeholder="תיאור מפורט של החטיבה..."
                      dir="rtl"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Buttons Tab */}
          {activeTab === 'buttons' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <i className="fas fa-mouse-pointer" />
                  כפתורי פעולה / Action Buttons
                </h3>
                <button
                  onClick={addButton}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center gap-2"
                >
                  <i className="fas fa-plus" />
                  הוסף כפתור / Add Button
                </button>
              </div>

              <div className="space-y-4">
                {formData.ctaButtons.map((button, index) => (
                  <div key={button.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Hebrew Button Text */}
                      <div>
                        <label className="form-label">טקסט בעברית</label>
                        <input
                          type="text"
                          value={button.textHe}
                          onChange={(e) => updateButton(index, { textHe: e.target.value })}
                          className="form-input text-right"
                          dir="rtl"
                        />
                      </div>


                      {/* URL */}
                      <div className="md:col-span-2">
                        <label className="form-label">קישור / URL</label>
                        <input
                          type="text"
                          value={button.href}
                          onChange={(e) => updateButton(index, { href: e.target.value })}
                          className="form-input"
                          placeholder="/page or https://external.com"
                        />
                      </div>

                      {/* Style & Icon */}
                      <div>
                        <label className="form-label">סגנון / Style</label>
                        <select
                          value={button.variant}
                          onChange={(e) => updateButton(index, { variant: e.target.value as CTAButton['variant'] })}
                          className="form-input"
                        >
                          <option value="primary">Primary (Red)</option>
                          <option value="secondary">Secondary (White)</option>
                          <option value="outline">Outline</option>
                          <option value="accent">Accent (Black)</option>
                        </select>
                      </div>

                      <div>
                        <label className="form-label">אייקון / Icon</label>
                        <input
                          type="text"
                          value={button.icon || ''}
                          onChange={(e) => updateButton(index, { icon: e.target.value })}
                          className="form-input"
                          placeholder="fas fa-heart"
                        />
                      </div>

                      {/* External Link & Controls */}
                      <div className="md:col-span-2 flex items-center justify-between">
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={button.isExternal || false}
                            onChange={(e) => updateButton(index, { isExternal: e.target.checked })}
                            className="rounded"
                          />
                          <span className="text-sm text-gray-600">קישור חיצוני / External Link</span>
                        </label>

                        <div className="flex gap-2">
                          <button
                            onClick={() => moveButton(index, 'up')}
                            disabled={index === 0}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded disabled:opacity-50"
                          >
                            <i className="fas fa-arrow-up" />
                          </button>
                          <button
                            onClick={() => moveButton(index, 'down')}
                            disabled={index === formData.ctaButtons.length - 1}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded disabled:opacity-50"
                          >
                            <i className="fas fa-arrow-down" />
                          </button>
                          <button
                            onClick={() => removeButton(index)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded"
                          >
                            <i className="fas fa-trash" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Image Tab */}
          {activeTab === 'image' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <i className="fas fa-image" />
                תמונת רקע / Background Image
              </h3>

              <div>
                <label className="form-label">URL של התמונה / Image URL</label>
                <input
                  type="text"
                  value={formData.backgroundImages[0]?.url || ''}
                  onChange={(e) => {
                    const updatedImages = [...formData.backgroundImages];
                    if (updatedImages[0]) {
                      updatedImages[0].url = e.target.value;
                    } else {
                      updatedImages[0] = {
                        id: 'hero',
                        url: e.target.value,
                        alt: 'Hero Image',
                        caption: '',
                        order: 1
                      };
                    }
                    setFormData({ ...formData, backgroundImages: updatedImages });
                  }}
                  className="form-input"
                  placeholder="/images/hero.jpg or https://example.com/image.jpg"
                />
                <p className="text-sm text-gray-500 mt-1">
                  ניתן להשתמש בנתיב יחסי (/images/file.jpg) או כתובת מלאה (https://...)
                </p>
              </div>

              <div>
                <label className="form-label">טקסט חלופי / Alt Text</label>
                <input
                  type="text"
                  value={formData.backgroundImages[0]?.alt || ''}
                  onChange={(e) => {
                    const updatedImages = [...formData.backgroundImages];
                    if (updatedImages[0]) {
                      updatedImages[0].alt = e.target.value;
                    }
                    setFormData({ ...formData, backgroundImages: updatedImages });
                  }}
                  className="form-input"
                  placeholder="תיאור התמונה לנגישות"
                />
              </div>

              {formData.backgroundImages[0]?.url && (
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="text-md font-medium text-gray-900 mb-2">תצוגה מקדימה / Preview</h4>
                  <img
                    src={formData.backgroundImages[0].url}
                    alt={formData.backgroundImages[0].alt}
                    className="w-full h-48 object-cover rounded"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              ביטול
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSaving ? (
                <>
                  <i className="fas fa-spinner fa-spin" />
                  שומר...
                </>
              ) : (
                <>
                  <i className="fas fa-save" />
                  שמור
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}