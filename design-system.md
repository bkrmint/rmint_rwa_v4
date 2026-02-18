# RMINT Design System

This document outlines the design standards and best practices for the RMINT application. Use this as a reference for implementing UI components and layouts, and for reviewing existing pages against our design standards.

## Typography

### Font Families
- **Primary Font (Sans)**: Plus Jakarta Sans
- **Secondary Font (Serif)**: Lora
- **Monospace Font**: JetBrains Mono
  - Primary choice for wallet addresses and technical content
  - Fallback options: IBM Plex Mono, Fira Code, Source Code Pro

### Typography Scale

#### Display Styles
- **Display Large**: `clamp(2.5rem,4vw,4.5rem)` - Hero sections, main CTAs
  - Font Weight: 700 (Bold)
  - Line Height: 1.1
  - Letter Spacing: -0.02em
  - Usage: Main headlines, hero sections

- **Display Medium**: `clamp(2rem,3.5vw,3.75rem)` - Major section headers
  - Font Weight: 700 (Bold)
  - Line Height: 1.2
  - Letter Spacing: -0.02em
  - Usage: Section headers, feature highlights

- **Display Small**: `clamp(1.75rem,2.5vw,2.5rem)` - Sub-sections
  - Font Weight: 700 (Bold)
  - Line Height: 1.3
  - Letter Spacing: -0.01em
  - Usage: Card headers, feature titles

#### Heading Styles
- **H1**: `clamp(2.5rem,4vw,4.5rem)`
  - Font Weight: 700 (Bold)
  - Line Height: 1.1
  - Usage: Main page titles

- **H2**: `clamp(2rem,3.5vw,3.75rem)`
  - Font Weight: 700 (Bold)
  - Line Height: 1.2
  - Usage: Section titles

- **H3**: `clamp(1.75rem,2.5vw,2.5rem)`
  - Font Weight: 600 (Semi-bold)
  - Line Height: 1.3
  - Usage: Card titles, component headers

- **H4**: `clamp(1.5rem,2vw,2rem)`
  - Font Weight: 600 (Semi-bold)
  - Line Height: 1.3
  - Usage: Sub-section headers

- **H5**: `clamp(1.25rem,1.5vw,1.75rem)`
  - Font Weight: 600 (Semi-bold)
  - Line Height: 1.4
  - Usage: Minor headings

#### Body Text Styles
- **Large Text**: `clamp(1.125rem,1.5vw,1.25rem)`
  - Font Weight: 400 (Regular)
  - Line Height: 1.6
  - Usage: Hero sections, intro paragraphs

- **Body Text**: `clamp(1rem,1.2vw,1.125rem)`
  - Font Weight: 400 (Regular)
  - Line Height: 1.6
  - Usage: Standard paragraphs, general content

- **Small Text**: `clamp(0.875rem,1vw,1rem)`
  - Font Weight: 400 (Regular)
  - Line Height: 1.6
  - Usage: Descriptions, subtitles

- **Tiny Text**: `clamp(0.75rem,0.9vw,0.875rem)`
  - Font Weight: 400 (Regular)
  - Line Height: 1.4
  - Usage: Labels, captions, metadata

#### UI Element Styles
- **Button Text**: `1.125rem` (18px)
  - Font Weight: 600 (Semi-bold)
  - Line Height: 1.4
  - Letter Spacing: 0.01em
  - Usage: Primary and secondary buttons

- **Label Text**: `0.875rem` (14px)
  - Font Weight: 500 (Medium)
  - Line Height: 1.4
  - Letter Spacing: 0.01em
  - Usage: Form labels, navigation items

- **Caption Text**: `0.75rem` (12px)
  - Font Weight: 400 (Regular)
  - Line Height: 1.4
  - Letter Spacing: 0.01em
  - Usage: Helper text, footnotes

### Text Case Standards
- Use sentence case for all UI text (not ALL CAPS)
- First word capitalized, rest lowercase unless proper nouns
- Example: "Token sale configuration" (not "TOKEN SALE CONFIGURATION")

## Spacing System

### Component Internal Spacing
- **Card Padding**: `p-6` (24px)
- **Section Padding**: `px-4 py-6` (16px horizontal, 24px vertical)
- **Input Field Padding**: `px-3 py-2` (12px horizontal, 8px vertical)
- **Button Padding**: `px-4 py-2` (16px horizontal, 8px vertical)

### Component External Spacing
- **Between Related Components**: `gap-6` (24px)
- **Between Unrelated Sections**: `mt-12` (48px)
- **Between Form Fields**: `space-y-4` (16px)
- **Between Paragraphs**: `mb-4` (16px)
- **Below Headings**: `mb-6` (24px) for h1, `mb-4` (16px) for h2, `mb-3` (12px) for h3

### Vertical Rhythm
- Base on multiples of 4px (0.25rem)
- Prefer `space-y-{size}` for consistent spacing between children
- Maintain consistent spacing within similar component types

## Color System

### Text Colors
- **Primary Text**: `text-foreground`
- **Secondary Text**: `text-muted-foreground`
- **Disabled Text**: `text-muted-foreground/50`
- **Link Text**: `text-primary`
- **Error Text**: `text-destructive`

### Background Colors
- **Page Background**: `bg-background`
- **Card Background**: `bg-card`
- **Input Background**: `bg-background`
- **Active State**: `bg-primary`
- **Hover State**: `hover:bg-muted`

## Component Standards

### Cards
```html
<div class="rounded-lg border border-border bg-card p-6">
  <h3 class="text-xl font-semibold mb-4">Card Title</h3>
  <div class="space-y-4">
    <!-- Card content -->
  </div>
</div>
```

### Buttons
```html
<!-- Primary Button -->
<button class="rounded-md bg-primary text-primary-foreground px-4 py-2 hover:bg-primary/90">
  Primary Action
</button>

<!-- Secondary Button -->
<button class="rounded-md bg-secondary text-secondary-foreground px-4 py-2 hover:bg-secondary/90">
  Secondary Action
</button>

<!-- Outline Button -->
<button class="rounded-md border border-border bg-background px-4 py-2 hover:bg-muted">
  Tertiary Action
</button>
```

### Form Fields
```html
<div class="space-y-2">
  <label class="text-sm font-medium">Field Label</label>
  <input 
    type="text" 
    class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
    placeholder="Placeholder text" 
  />
  <p class="text-xs text-muted-foreground">Helper text goes here</p>
</div>
```

### Tables
```html
<div class="rounded-md border border-border overflow-hidden">
  <table class="w-full">
    <thead class="bg-muted">
      <tr>
        <th class="px-4 py-3 text-left text-sm font-medium">Column 1</th>
        <th class="px-4 py-3 text-left text-sm font-medium">Column 2</th>
      </tr>
    </thead>
    <tbody>
      <tr class="border-t border-border">
        <td class="px-4 py-3 text-sm">Data 1</td>
        <td class="px-4 py-3 text-sm">Data 2</td>
      </tr>
    </tbody>
  </table>
</div>
```

## Layout Patterns

### Page Layout
```html
<div class="container mx-auto py-6 max-w-7xl">
  <h1 class="text-2xl font-bold mb-6">Page Title</h1>
  
  <!-- Content sections with proper spacing -->
  <div class="space-y-8">
    <section>
      <h2 class="text-xl font-semibold mb-4">Section Title</h2>
      <!-- Section content -->
    </section>
    
    <section>
      <h2 class="text-xl font-semibold mb-4">Another Section</h2>
      <!-- Section content -->
    </section>
  </div>
</div>
```

### Grid Layouts
- Use Tailwind's grid system for structured layouts
- Responsive considerations:
  - Mobile: `grid-cols-1`
  - Tablet: `md:grid-cols-2`
  - Desktop: `lg:grid-cols-3` or `lg:grid-cols-4`

```html
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  <!-- Grid items -->
</div>
```

## Responsive Design Guidelines

- Use mobile-first approach (default styles for mobile, then add breakpoints)
- Common breakpoints:
  - `sm`: 640px
  - `md`: 768px
  - `lg`: 1024px
  - `xl`: 1280px
  - `2xl`: 1536px
- Ensure all interactive elements are at least 44px tall for touch targets
- Test layouts at all breakpoints

## Accessibility Standards

- Use semantic HTML elements (`<button>`, `<a>`, `<input>`, etc.)
- Maintain color contrast ratios (4.5:1 for normal text, 3:1 for large text)
- Include focus states for all interactive elements
- Use `aria-*` attributes where appropriate
- Ensure all forms have proper labels
- Include alt text for all images

## Design Review Checklist

When reviewing a page against our design system, check:

- [ ] Typography follows size and weight standards
- [ ] Text uses sentence case (not all caps)
- [ ] Spacing is consistent with our spacing system
- [ ] Color usage matches our color system
- [ ] Components follow the standard patterns
- [ ] Layout is responsive across breakpoints
- [ ] Accessibility standards are met
- [ ] Interactive elements have proper states (hover, focus, active)
- [ ] Visual hierarchy effectively guides users through content
- [ ] Consistent with existing pages and components

## shadcn/ui Components

Our application uses shadcn/ui components that have been customized to match our design system and theme defined in tailwind.config.js and globals.css. Follow these guidelines when using shadcn components.

### Component Customization

- All shadcn components use our custom OKLCH color palette via CSS variables
- Components respect our border-radius theme setting (`--radius: 0.625rem`)
- Typography in components follows our font hierarchy (Plus Jakarta Sans, Lora, Open Sans)

### Key Components and Usage Guidelines

#### Button

```tsx
import { Button } from "@/components/ui/button";

// Primary action (high emphasis)
<Button>Primary Action</Button>

// Secondary action
<Button variant="secondary">Secondary Action</Button>

// Outline style for tertiary actions
<Button variant="outline">Tertiary Action</Button>

// Ghost style for subtle actions
<Button variant="ghost">Subtle Action</Button>

// Destructive actions
<Button variant="destructive">Delete</Button>
```

#### Card

Use for contained content sections with consistent padding:

```tsx
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

<Card>
  <CardHeader>
    <CardTitle>Card Title</CardTitle>
    <CardDescription>Optional description text</CardDescription>
  </CardHeader>
  <CardContent className="space-y-4">
    {/* Content with our standard spacing */}
  </CardContent>
  <CardFooter className="flex justify-between">
    <Button variant="outline">Cancel</Button>
    <Button>Submit</Button>
  </CardFooter>
</Card>
```

#### Form Components

Standardized form elements with proper spacing:

```tsx
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

<div className="space-y-4">
  <div className="space-y-2">
    <Label htmlFor="email">Email</Label>
    <Input id="email" type="email" placeholder="Email address" />
  </div>
  
  <div className="space-y-2">
    <Label htmlFor="message">Message</Label>
    <Textarea id="message" placeholder="Your message" />
  </div>
  
  <div className="flex items-center space-x-2">
    <Checkbox id="terms" />
    <Label htmlFor="terms">Accept terms and conditions</Label>
  </div>
</div>
```

#### Tabs

For content organization with our theme styling:

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

<Tabs defaultValue="overview">
  <TabsList>
    <TabsTrigger value="overview">Overview</TabsTrigger>
    <TabsTrigger value="details">Details</TabsTrigger>
    <TabsTrigger value="settings">Settings</TabsTrigger>
  </TabsList>
  <TabsContent value="overview" className="space-y-4 pt-4">
    {/* Overview content */}
  </TabsContent>
  <TabsContent value="details" className="space-y-4 pt-4">
    {/* Details content */}
  </TabsContent>
  <TabsContent value="settings" className="space-y-4 pt-4">
    {/* Settings content */}
  </TabsContent>
</Tabs>
```

#### Dialog

For modal interactions with consistent styling:

```tsx
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

<Dialog>
  <DialogTrigger asChild>
    <Button>Open Dialog</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Dialog Title</DialogTitle>
      <DialogDescription>This is a description of the dialog content.</DialogDescription>
    </DialogHeader>
    <div className="py-4">
      {/* Dialog content */}
    </div>
    <DialogFooter>
      <Button variant="outline">Cancel</Button>
      <Button>Continue</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

#### Table

For data display with our theme styling:

```tsx
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

<Table>
  <TableCaption>Optional table caption</TableCaption>
  <TableHeader>
    <TableRow>
      <TableHead>Column 1</TableHead>
      <TableHead>Column 2</TableHead>
      <TableHead>Column 3</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell>Cell 1-1</TableCell>
      <TableCell>Cell 1-2</TableCell>
      <TableCell>Cell 1-3</TableCell>
    </TableRow>
    {/* Additional rows */}
  </TableBody>
</Table>
```

### Component Composition Best Practices

- Use standard spacing between component sections (e.g., `space-y-4` or `gap-6`)
- Maintain consistent padding within components (e.g., `p-6` for card content)
- Combine shadcn components with our spacing and typography standards
- For responsive layouts, use Tailwind's responsive variants (`sm:`, `md:`, `lg:`, etc.)

### Theme Integration

shadcn components automatically use our theme variables defined in globals.css:

- Light/dark mode support is automatic via CSS variables
- Color tokens like `--primary`, `--secondary`, etc. are consistently applied
- Our border radius (`--radius`) is applied to all relevant components

## How to Use This Guide with AI

When reviewing a component or page:

1. Ask AI to analyze a component against these standards
2. Provide specific sections or components to review
3. Request specific improvements aligned with these standards

Example prompt:
"Review this component against our design system standards, focusing on typography and spacing. Suggest specific improvements to make it consistent with our standards."

### Monospace Font Usage

#### Wallet Addresses and Technical Content
```tsx
// Example 1: Full wallet address
<span className="font-mono text-sm tracking-wide">
  0x1234...5678
</span>

// Example 2: Truncated wallet address with hover
<span className="font-mono text-sm tracking-wide hover:text-primary" title="0x1234...5678">
  0x1234...5678
</span>

// Example 3: Transaction hash
<span className="font-mono text-xs bg-muted/40 px-2 py-1 rounded">
  0x1234...5678
</span>
```

#### Recommended Monospace Fonts
1. **JetBrains Mono** (Primary)
   - Modern, clean design
   - Excellent readability
   - Built-in ligatures
   - Perfect for wallet addresses and code
   - Example: `0x1234...5678`

2. **IBM Plex Mono** (Alternative)
   - Professional, corporate feel
   - Great for financial applications
   - Example: `0x1234...5678`

3. **Fira Code** (Alternative)
   - Modern, technical appearance
   - Programming ligatures
   - Example: `0x1234...5678`

#### Implementation
```css
/* In globals.css */
:root {
  --font-mono: "JetBrains Mono", "IBM Plex Mono", "Fira Code", ui-monospace, monospace;
}
```

#### Best Practices
1. **Size and Spacing**
   - Use `text-sm` (14px) for full addresses
   - Use `text-xs` (12px) for truncated addresses
   - Add `tracking-wide` for better readability
   - Consider `letter-spacing: 0.05em` for very long addresses

2. **Visual Treatment**
   - Use `bg-muted/40` for subtle background
   - Add `rounded` for contained addresses
   - Use `hover:text-primary` for interactive elements
   - Include `title` attribute for full address on hover

3. **Accessibility**
   - Maintain minimum contrast ratio of 4.5:1
   - Use `title` attribute for truncated addresses
   - Consider copy-to-clipboard functionality
   - Ensure sufficient touch target size

#### Wallet Address Component
```tsx
import { WalletAddress } from "@/components/ui/wallet-address"

// Default usage (truncated)
<WalletAddress address="0x1234...5678" />

// Full address with copy button
<WalletAddress 
  address="0x1234...5678" 
  truncate={false} 
  showCopy 
/>

// Subtle variant
<WalletAddress 
  address="0x1234...5678" 
  variant="subtle" 
/>

// Contained variant
<WalletAddress 
  address="0x1234...5678" 
  variant="contained" 
/>
```

#### Component Variants
1. **Default**
   - Size: `text-sm`
   - Tracking: `tracking-wide`
   - Use: Primary wallet address display

2. **Subtle**
   - Size: `text-xs`
   - Color: `text-muted-foreground`
   - Use: Secondary information, metadata

3. **Contained**
   - Size: `text-xs`
   - Background: `bg-muted/40`
   - Padding: `px-2 py-1`
   - Border: `rounded`
   - Use: Transaction hashes, contract addresses

#### Features
- Automatic truncation (configurable)
- Copy to clipboard functionality
- Hover tooltip with full address
- Consistent monospace font usage
- Accessible button for copying
- Visual feedback on copy action

## ThemedAvatar Component

A reusable avatar/icon background component that adapts to your theme and supports key variants for wallet, contract, user, and default. Uses diagonal gradients that blend with both light and dark modes.

### Variants
- `wallet`: Gold gradient, premium look
- `contract`: Warm brown gradient
- `user`: Soft brown gradient
- `default`: Light neutral gradient

### Props
| Prop      | Type     | Default   | Description                                 |
|-----------|----------|-----------|---------------------------------------------|
| variant   | string   | default   | One of 'wallet', 'contract', 'user', 'default' |
| icon      | ReactNode| required  | The icon or logo to display                 |
| size      | number   | 80        | Diameter in pixels                          |
| className | string   | ""        | Extra classes for customization             |

### Example Usage
```tsx
import { ThemedAvatar } from "@/components/ui/ThemedAvatar";

function RIcon({ color = "white", size = 40 }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} fill="none">
      <rect width="40" height="40" rx="20" fill="none" />
      <text x="50%" y="55%" textAnchor="middle" fill={color} fontSize="22" fontWeight="bold" fontFamily="sans-serif" dominantBaseline="middle">R</text>
    </svg>
  );
}

<ThemedAvatar variant="wallet" icon={<RIcon />} />
<ThemedAvatar variant="contract" icon={<RIcon color="#222" />} />
<ThemedAvatar variant="user" icon={<RIcon color="#B98D4B" />} />
<ThemedAvatar variant="default" icon={<RIcon color="#B98D4B" />} />
```

### Design Rationale
- **Consistency:** Ensures all avatars and icons use the same color logic and adapt to theme.
- **Scalability:** Add new variants or change gradients in one place.
- **Accessibility:** High contrast and clear visual distinction between types.
- **Branding:** Gold and brown gradients reinforce the premium, financial brand.

## Icon Component (shadcn style)

A versatile icon component that follows shadcn design patterns, with support for different variants, styles, and sizes. Uses theme colors and provides multiple style options including the signature "shard" effect.

### Variants & Styles
Each variant (wallet, contract, user, default) supports these styles:
- `base`: Solid background with hover effect
- `outline`: Bordered with transparent background
- `ghost`: Transparent with hover effect
- `shard`: Signature shadcn gradient shard effect

### Props
| Prop      | Type     | Default   | Description                                 |
|-----------|----------|-----------|---------------------------------------------|
| variant   | string   | default   | One of 'wallet', 'contract', 'user', 'default' |
| style     | string   | base      | One of 'base', 'outline', 'ghost', 'shard' |
| size      | string   | md        | One of 'sm', 'md', 'lg', 'xl'             |
| className | string   | ""        | Extra classes for customization             |
| children  | ReactNode| required  | The icon content                           |

### Example Usage
```tsx
import { Icon } from "@/components/ui/Icon";

// Basic usage with different variants
<Icon variant="wallet">
  <RIcon />
</Icon>

// Different styles
<Icon variant="contract" style="outline">
  <RIcon />
</Icon>

<Icon variant="user" style="ghost">
  <RIcon />
</Icon>

// Shard effect (shadcn signature style)
<Icon variant="wallet" style="shard">
  <RIcon />
</Icon>

// Different sizes
<Icon variant="default" size="sm">
  <RIcon />
</Icon>

<Icon variant="default" size="xl">
  <RIcon />
</Icon>
```

### Size Guide
- `sm`: 32x32px (w-8 h-8)
- `md`: 40x40px (w-10 h-10)
- `lg`: 48x48px (w-12 h-12)
- `xl`: 64x64px (w-16 h-16)

### Theme Integration
Uses your theme's color tokens:
- Wallet: primary colors
- Contract: accent colors
- User: secondary colors
- Default: muted colors

### Shard Effect Details
The shard effect creates a subtle gradient overlay using:
- Transparent background
- Diagonal gradient with varying opacity
- Theme-appropriate colors
- Proper z-indexing for content

This matches shadcn's signature aesthetic while maintaining your brand's color scheme.
