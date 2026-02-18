/**
 * Height tokens for layout components
 * Used for consistent sizing and scroll management
 */
export const heightTokens = {
  // Fixed pixel heights
  'card-xs': '100px',
  'card-sm': '200px',
  'card-md': '300px',
  'card-lg': '400px',
  'card-xl': '500px',
  
  // Viewport-relative heights
  'view-sm': '30vh',
  'view-md': '50vh',
  'view-lg': '70vh',
  'view-xl': '90vh',
};

export type HeightToken = keyof typeof heightTokens | 'auto';

/**
 * Width ratio tokens for multi-column layouts
 */
export const ratioTokens = {
  '1:1': 'grid-cols-1 md:grid-cols-2',
  '3:2': 'grid-cols-1 md:grid-cols-5 [&>*:first-child]:md:col-span-3 [&>*:last-child]:md:col-span-2',
  '2:1': 'grid-cols-1 md:grid-cols-3 [&>*:first-child]:md:col-span-2 [&>*:last-child]:md:col-span-1',
  '7:5': 'grid-cols-1 md:grid-cols-12 [&>*:first-child]:md:col-span-7 [&>*:last-child]:md:col-span-5',
};

export type RatioToken = keyof typeof ratioTokens;

/**
 * Gap tokens for consistent spacing
 */
export const gapTokens = {
  'small': 'gap-2',
  'medium': 'gap-4',
  'large': 'gap-6',
};

export type GapToken = keyof typeof gapTokens;
