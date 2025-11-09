# Project Dependencies

This document lists all npm packages used in the KALRO Livestock Management System.

## Core Dependencies

### React & Framework
- `react` - Core React library
- `react-dom` - React DOM rendering

### UI Component Libraries
- `lucide-react` - Icon library
- `recharts` - Charting library for data visualization
- `sonner` - Toast notifications

### Radix UI Primitives
- `@radix-ui/react-slot` - Used by button component
- `@radix-ui/react-alert-dialog` - Alert dialog component
- `@radix-ui/react-avatar` - Avatar component  
- `@radix-ui/react-checkbox` - Checkbox component
- `@radix-ui/react-collapsible` - Collapsible component
- `@radix-ui/react-context-menu` - Context menu
- `@radix-ui/react-dialog` - Dialog/modal component
- `@radix-ui/react-dropdown-menu` - Dropdown menu
- `@radix-ui/react-hover-card` - Hover card component
- `@radix-ui/react-label` - Label component
- `@radix-ui/react-menubar` - Menubar component
- `@radix-ui/react-navigation-menu` - Navigation menu
- `@radix-ui/react-popover` - Popover component
- `@radix-ui/react-progress` - Progress bar
- `@radix-ui/react-radio-group` - Radio group
- `@radix-ui/react-scroll-area` - Scroll area
- `@radix-ui/react-select` - Select dropdown
- `@radix-ui/react-separator` - Separator/divider
- `@radix-ui/react-slider` - Slider component
- `@radix-ui/react-switch` - Switch/toggle
- `@radix-ui/react-tabs` - Tabs component
- `@radix-ui/react-toast` - Toast notifications
- `@radix-ui/react-toggle` - Toggle button
- `@radix-ui/react-toggle-group` - Toggle group
- `@radix-ui/react-tooltip` - Tooltip component
- `@radix-ui/react-aspect-ratio` - Aspect ratio container

### Utility Libraries
- `class-variance-authority` - CVA for component variants
- `clsx` - Conditional className utility
- `tailwind-merge` - Merge Tailwind classes
- `date-fns` - Date manipulation

### Form Libraries
- `react-hook-form@7.55.0` - Form handling (specific version required)
- `@hookform/resolvers` - Form validation resolvers
- `zod` - Schema validation

### Additional UI
- `embla-carousel-react` - Carousel component
- `vaul` - Drawer component
- `cmdk` - Command palette
- `react-day-picker` - Calendar/date picker
- `input-otp` - OTP input component
- `react-resizable-panels` - Resizable panels

## Version Notes

- `react-hook-form` must use version 7.55.0 (import with `react-hook-form@7.55.0`)
- `sonner` should be imported without version number (not `sonner@2.0.3`)
- All other packages use latest compatible versions

## Import Syntax

### Standard Import
```typescript
import { Component } from 'package-name';
```

### Versioned Import (only for specific packages)
```typescript
import { useForm } from 'react-hook-form@7.55.0';
```

## Troubleshooting

If you encounter "Failed to fetch" errors:

1. **Check import syntax** - Ensure no version numbers in imports (except react-hook-form)
2. **Verify package names** - Ensure package names are spelled correctly
3. **Clear build cache** - Sometimes the build system needs to refresh
4. **Check network** - Ensure the build system can access npm registry

## Package Categories

### Essential (Cannot remove)
- react, react-dom
- lucide-react (icons throughout app)
- All @radix-ui packages (UI components depend on them)
- class-variance-authority, clsx, tailwind-merge (styling utilities)

### Charts & Visualization  
- recharts (used in Dashboard, Reports, Analytics)

### Forms & Validation
- react-hook-form, zod (used in all form components)

### Notifications
- sonner (toast notifications throughout app)

### Optional (Can be replaced)
- date-fns (can use native Date if needed)
- embla-carousel-react (if carousel not needed)
