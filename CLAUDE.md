# Claude Code Development Standards for Hativa55 Website

## Core Requirements
Every component, page, and feature MUST include:
1. **CMS Compatibility** - All content must be editable via Firebase CMS
2. **Accessibility Compatibility** - Full support for accessibility features
3. **RTL Support** - Hebrew language right-to-left layout
4. **Alpha-bet Pattern** - Follow discrete admin access patterns

## CMS Compatibility Checklist

### ✅ Required for ALL Components:
- [ ] Wrap with `<EditableSection>` component when content is editable
- [ ] Use Hebrew content interfaces (`titleHe`, `descriptionHe`) - Hebrew only site
- [ ] Import from `/lib/types/cms.ts` interfaces
- [ ] Include fallback/default content when CMS data unavailable
- [ ] Add to appropriate CMS service in `/lib/cms/`
- [ ] Create editor modal/form for complex content editing

### 🔧 CMS Implementation Pattern:
```tsx
// 1. Import required types and components
import { ContentSection } from '@/lib/types/cms';
import EditableSection from '@/components/admin/editable-section';
import { useAdmin } from '@/lib/cms/admin-context';

// 2. Component with CMS state
const [contentData, setContentData] = useState<ContentSection | null>(null);
const { isAdminMode } = useAdmin();

// 3. Load CMS data with fallback
useEffect(() => {
  loadContentData();
}, []);

const loadContentData = async () => {
  try {
    const data = await CMSService.getContent();
    setContentData(data || getDefaultContent());
  } catch (error) {
    setContentData(getDefaultContent());
  }
};

// 4. Wrap in EditableSection
return (
  <EditableSection onEdit={handleEdit} editLabel="Edit Content">
    <div>
      {getText(contentData.titleHe, contentData.titleEn)}
    </div>
  </EditableSection>
);
```

## Accessibility Compatibility Checklist

### ✅ Required for ALL Components:
- [ ] Support all accessibility CSS custom properties
- [ ] Use semantic HTML elements (`<main>`, `<section>`, `<article>`, `<nav>`)
- [ ] Include proper ARIA labels and roles
- [ ] Test with all accessibility settings enabled
- [ ] Support keyboard navigation
- [ ] Include focus indicators
- [ ] Responsive font sizes using CSS custom properties

### 🎨 Accessibility Implementation Pattern:
```tsx
// 1. Use accessibility-aware CSS classes
className="text-body" // Uses --base-font-size CSS custom property

// 2. Semantic HTML structure
<main>
  <section aria-label="Page content">
    <h1>Title</h1>
    <article>Content</article>
  </section>
</main>

// 3. Keyboard and focus support
<button 
  onClick={handleAction}
  onKeyDown={(e) => e.key === 'Enter' && handleAction()}
  aria-label="Action description"
>
  Content
</button>

// 4. Test with accessibility settings
// Run with: font-size: extra-large, contrast: high, color-scheme: deuteranopia
```

## Build Commands

### 🔨 Development Workflow:
```bash
# Start development server
npm run dev

# Type checking
npm run build

# Production build
npm run build

# Accessibility testing (manual)
# 1. Click accessibility menu (blue icon top-left)
# 2. Test all presets: dyslexia, low vision, motor impairment, color blind
# 3. Test individual settings: font size, contrast, spacing
```

## File Structure Standards

### 📁 Required Organization:
```
/components/
  /cms/           # CMS-specific components (editors, forms)
  /admin/         # Admin-only components (editable sections, toggles)
  /sections/      # Main page sections (Hero, About, Contact)
  /pages/         # Full page components
  /accessibility/ # Accessibility menu and controls

/lib/
  /types/         # TypeScript interfaces for CMS content
  /cms/           # CMS services and admin context
  /accessibility/ # Accessibility context and settings
  /firebase/      # Firebase configuration and utilities

/app/             # Next.js app router pages
```

## TypeScript Interface Standards

### 📝 Required CMS Interface Pattern:
```typescript
// All content interfaces MUST include:
interface ContentSection {
  id: string;
  titleHe: string;
  titleEn: string;
  descriptionHe?: string;
  descriptionEn?: string;
  isVisible: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

// Bilingual text helper
const getText = (textHe: string, textEn: string): string => {
  return language === 'he' ? textHe : textEn;
};
```

## Testing Requirements

### ✅ Before Any Commit:
1. **Build Success**: `npm run build` must pass
2. **CMS Testing**: 
   - Access admin via discrete dot (top-right)
   - Login with email/password
   - Toggle edit mode
   - Verify dashed borders on editable sections
   - Test editor modals/forms
3. **Accessibility Testing**:
   - Test all 4 accessibility presets
   - Verify font scaling works
   - Check contrast modes
   - Test keyboard navigation
4. **RTL Testing**:
   - Verify Hebrew text displays correctly
   - Check layout in RTL mode
   - Test navigation and buttons

## Firebase CMS Requirements

### 🔥 Every Content Type Needs:
1. **Firestore Collection**: Properly configured with public read access
2. **CMS Service**: Methods for CRUD operations
3. **Editor Component**: Modal/form for content editing
4. **Default Content**: Fallback when CMS data unavailable
5. **Type Safety**: TypeScript interfaces for all data

## Security & Access

### 🔒 Admin Access Pattern:
- **Discrete Access**: Dot in top-right corner
- **Login Required**: Email/password authentication only
- **Edit Mode**: Toggle after successful login
- **Hebrew Interface**: All admin dialogs in Hebrew/English

## Common Patterns to Follow

### 🎯 Component Structure:
1. Import necessary types and components
2. Set up CMS state management
3. Load data with fallback
4. Wrap content in EditableSection
5. Include accessibility-aware styling
6. Add proper semantic HTML
7. Test with all accessibility settings

This ensures every new component/page automatically supports both CMS editing and accessibility features while maintaining the established patterns and security model.