// TEMPLATE: CMS + Accessibility Compatible Component
// Copy this template for all new components

'use client';

import React, { useState, useEffect } from 'react';
import EditableSection from '@/components/admin/editable-section';
import { useAdmin } from '@/lib/cms/admin-context';

// 1. Define CMS content interface
interface ExampleContent {
  id: string;
  titleHe: string;
  descriptionHe: string;
  isVisible: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

interface ExampleComponentProps {
  // Add any props needed for the component
}

export default function ExampleComponent({}: ExampleComponentProps) {
  // 2. CMS state management
  const [contentData, setContentData] = useState<ExampleContent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showEditor, setShowEditor] = useState(false);
  const { isAdminMode } = useAdmin();

  // 3. Load CMS data with fallback
  useEffect(() => {
    loadContentData();
  }, []);

  const loadContentData = async () => {
    try {
      // TODO: Replace with actual CMS service call
      // const data = await CMSService.getExampleContent();
      const data = null; // Placeholder
      
      if (data) {
        setContentData(data);
      } else {
        setContentData(getDefaultContent());
      }
    } catch (error) {
      console.error('Failed to load content:', error);
      setContentData(getDefaultContent());
    } finally {
      setIsLoading(false);
    }
  };

  // 4. Default/fallback content
  const getDefaultContent = (): ExampleContent => ({
    id: 'default-example',
    titleHe: 'כותרת דוגמה',
    descriptionHe: 'תיאור דוגמה בעברית עם תמיכה מלאה בנגישות ו-CMS.',
    isVisible: true,
    order: 1,
    createdAt: new Date(),
    updatedAt: new Date()
  });

  // 6. Edit handlers
  const handleEdit = () => {
    setShowEditor(true);
  };

  const handleSave = async (updatedContent: ExampleContent) => {
    try {
      // TODO: Save to CMS
      // await CMSService.saveExampleContent(updatedContent);
      setContentData(updatedContent);
      setShowEditor(false);
    } catch (error) {
      console.error('Error saving content:', error);
      throw error;
    }
  };

  // 7. Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8" role="status" aria-label="טוען תוכן">
        <i className="fas fa-spinner fa-spin text-2xl text-gray-500" />
        <span className="sr-only">Loading content...</span>
      </div>
    );
  }

  if (!contentData || !contentData.isVisible) {
    return null;
  }

  // 8. Main render with accessibility and CMS support
  return (
    <>
      {/* CMS EditableSection wrapper */}
      <EditableSection 
        onEdit={handleEdit}
        editLabel="עריכת תוכן"
        canDelete={false}
      >
        {/* Semantic HTML structure */}
        <section 
          className="py-12 px-4"
          aria-label="קטע תוכן"
        >
          <div className="max-w-4xl mx-auto">
            {/* Accessible heading with proper hierarchy */}
            <h2 className="text-hero mb-6 text-center">
              {contentData.titleHe}
            </h2>
            
            {/* Content with accessibility-aware styling */}
            <div className="text-body leading-relaxed max-w-3xl mx-auto">
              <p>{contentData.descriptionHe}</p>
            </div>

            {/* Interactive elements with keyboard support */}
            <div className="mt-8 text-center">
              <button
                onClick={() => console.log('Action clicked')}
                onKeyDown={(e) => e.key === 'Enter' && console.log('Action clicked')}
                className="btn-primary"
                aria-label="לחץ לפעולה"
              >
                <i className="fas fa-arrow-left mr-2" aria-hidden="true" />
                פעולה
              </button>
            </div>
          </div>
        </section>
      </EditableSection>

      {/* CMS Editor Modal */}
      {showEditor && contentData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Editor Header */}
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">
                  עריכת תוכן
                </h3>
                <button
                  onClick={() => setShowEditor(false)}
                  className="text-gray-500 hover:text-gray-700 text-xl"
                  aria-label="סגור"
                >
                  <i className="fas fa-times" />
                </button>
              </div>

              {/* Editor Form */}
              <form className="space-y-6">
                {/* Title */}
                <div>
                  <label className="form-label">כותרת</label>
                  <input
                    type="text"
                    value={contentData.titleHe}
                    onChange={(e) => setContentData({...contentData, titleHe: e.target.value})}
                    className="form-input text-right"
                    placeholder="הכנס כותרת"
                    dir="rtl"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="form-label">תיאור</label>
                  <textarea
                    value={contentData.descriptionHe}
                    onChange={(e) => setContentData({...contentData, descriptionHe: e.target.value})}
                    className="form-input text-right h-32"
                    placeholder="הכנס תיאור"
                    dir="rtl"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowEditor(false)}
                    className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                  >
                    ביטול
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSave(contentData)}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                  >
                    שמור
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* 
ACCESSIBILITY TESTING CHECKLIST:
□ Test with font-size: extra-large
□ Test with contrast: high
□ Test with contrast: inverted  
□ Test with colorScheme: deuteranopia
□ Test with spacing: extra-wide
□ Test keyboard navigation (Tab, Enter, Arrow keys)
□ Test screen reader compatibility
□ Verify focus indicators are visible

CMS TESTING CHECKLIST:
□ Click discrete dot (top-right corner)
□ Login with admin credentials
□ Toggle edit mode
□ Verify dashed border appears around component
□ Click edit button
□ Test form inputs and save functionality
□ Verify content updates in real-time
□ Test with both Hebrew and English content

RTL TESTING CHECKLIST:
□ Verify Hebrew text aligns right
□ Check icon positioning in RTL
□ Test button layouts
□ Verify form field alignment
*/