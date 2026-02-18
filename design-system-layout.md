# RMINT Design System: Layout Components

## Overview

This document outlines the standardized layout components for the RMINT application. These layouts are designed to provide consistent structure and spacing across the application while allowing for content-specific variations.

## Layout Types

We define five core layout patterns that can be composed to build consistent pages throughout the application:

### Layout A: Full-Width Hero Card

A full-width container designed for prominent content, page headers, or overview information.

### Layout B: Row of Small Info Cards

A grid layout for displaying 2-4 small information cards in a row, commonly used for stats, summaries, or small action items.

### Layout C: Two-Column Layout

A flexible two-column layout with customizable width ratios for side-by-side content presentation.

### Layout D: Main Column with Smaller Side Cards

An asymmetrical layout with a primary content area and a sidebar containing stacked half-width cards.

### Layout E: Full-Width Action Card

A full-width container similar to Layout A but with a shorter height, designed for important actions or forms.

## Button Placement Rule

**Button Placement Rule**: Buttons should only appear in half-width column layouts (Layout D side cards) or full-width layouts (Layout E). Other layouts should be used for informational content only.

## Height Management

To standardize the height of components and manage overflow with scrolling, we implement a height token system.

## Implementation Details

### Layout Components

```tsx
// Layout A: Full-Width Hero Card
<LayoutHero>
  <HeroCard title="Title" description="Description" />
</LayoutHero>

// Layout B: Row of Small Info Cards
<LayoutInfoCards columns={4}>
  <InfoCard title="Card 1" value="Value" />
  <InfoCard title="Card 2" value="Value" />
  <InfoCard title="Card 3" value="Value" />
  <InfoCard title="Card 4" value="Value" />
</LayoutInfoCards>

// Layout C: Two-Column Layout
<LayoutTwoColumn ratio="1:1">
  <Column>
    <ContentCard title="Left Content" />
  </Column>
  <Column>
    <ContentCard title="Right Content" />
  </Column>
</LayoutTwoColumn>

// Layout D: Main Column with Side Cards
<LayoutMainWithSidebar ratio="7:5">
  <MainColumn>
    <ContentCard title="Main Content" />
  </MainColumn>
  <SidebarColumn>
    <ActionCard title="Side Card 1" actionBtn="Action" />
    <ActionCard title="Side Card 2" actionBtn="Action" />
  </SidebarColumn>
</LayoutMainWithSidebar>

// Layout E: Full-Width Action Card
<LayoutAction>
  <ActionCard 
    title="Action Card"
    description="Description"
    actionBtn="Primary Action"
  />
</LayoutAction>
```

### Height Management System

```tsx
// With fixed height and scroll
<LayoutAction fixedHeight="card-md">
  <ActionCard title="Card with Fixed Height">
    <LongContent />
  </ActionCard>
</LayoutAction>

// Content with scroll area
<ScrollArea height="view-md">
  <LongListComponent />
</ScrollArea>
```

## Component API Reference

### LayoutHero

Full-width container for prominent content.

**Props:**
- `children`: React.ReactNode
- `fixedHeight`: 'auto' | 'card-xs' | 'card-sm' | 'card-md' | 'card-lg' | 'card-xl' | 'view-sm' | 'view-md' | 'view-lg' | 'view-xl'
- `className`: string (optional additional classes)

### LayoutInfoCards

Grid layout for small information cards.

**Props:**
- `children`: React.ReactNode
- `columns`: 2 | 3 | 4
- `gap`: 'small' | 'medium' | 'large'
- `className`: string (optional additional classes)

### LayoutTwoColumn

Two-column layout with customizable width ratios.

**Props:**
- `children`: React.ReactNode (should be two Column components)
- `ratio`: '1:1' | '3:2' | '2:1' | '7:5'
- `gap`: 'small' | 'medium' | 'large'
- `className`: string (optional additional classes)

### LayoutMainWithSidebar

Asymmetrical layout with main content and sidebar.

**Props:**
- `children`: React.ReactNode (should be MainColumn and SidebarColumn)
- `ratio`: '7:5' | '3:1' | '2:1'
- `reverseOnMobile`: boolean
- `className`: string (optional additional classes)

### LayoutAction

Full-width container for action cards.

**Props:**
- `children`: React.ReactNode
- `fixedHeight`: 'auto' | 'card-xs' | 'card-sm' | 'card-md' | 'card-lg' | 'card-xl' | 'view-sm' | 'view-md' | 'view-lg' | 'view-xl'
- `className`: string (optional additional classes)

### ScrollArea

Reusable component for content with constrained height and scrolling.

**Props:**
- `children`: React.ReactNode
- `height`: 'auto' | 'card-xs' | 'card-sm' | 'card-md' | 'card-lg' | 'card-xl' | 'view-sm' | 'view-md' | 'view-lg' | 'view-xl'
- `className`: string (optional additional classes)

## Height Tokens

Standard heights for components with fixed height:

```js
const heights = {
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
}
```

## Example: Implementing a Page

Here's an example of how to compose a complete page using these layout components:

```tsx
<PageLayout>
  {/* Hero section */}
  <LayoutHero>
    <HeroCard 
      title="Treasury Safe Overview" 
      description="Manage treasury settings and token allocations"
    />
  </LayoutHero>
  
  {/* Stats row */}
  <LayoutInfoCards columns={3}>
    <InfoCard title="RMOT-SNG" value="250,000" subtext="Token Balance" />
    <InfoCard title="ETH" value="5.4" subtext="Token Balance" />
    <InfoCard title="USDC" value="10,000" subtext="Token Balance" />
  </LayoutInfoCards>
  
  {/* Main content area */}
  <LayoutTwoColumn ratio="7:5">
    <Column>
      <ContentCard title="Safe Configuration">
        <SafeConfigTabs />
      </ContentCard>
    </Column>
    <Column>
      <ContentCard title="Activity Feed">
        <ScrollArea height="card-md">
          <ActivityList />
        </ScrollArea>
      </ContentCard>
    </Column>
  </LayoutTwoColumn>
  
  {/* Action area */}
  <LayoutAction>
    <ActionCard 
      title="Create New Proposal"
      actionBtn="Start New Proposal" 
    />
  </LayoutAction>
</PageLayout>
```

## Responsive Behavior

All layout components are designed to be responsive by default:

- **LayoutHero**: Maintains full width, adjusts padding on mobile
- **LayoutInfoCards**: Stacks cards vertically on mobile, grid on larger screens
- **LayoutTwoColumn**: Stacks columns vertically on mobile
- **LayoutMainWithSidebar**: Stacks main and sidebar vertically on mobile
- **LayoutAction**: Maintains full width, adjusts padding on mobile

## Best Practices

1. **Content Hierarchy**: Place the most important information in Layout A or at the top of Layout D's main column
2. **Button Discipline**: Follow the button placement rule strictly
3. **Responsive Testing**: Always test layouts across all breakpoints
4. **Height Constraints**: Use appropriate height tokens for content areas to maintain consistency
5. **Overflow Management**: Always handle potential content overflow with ScrollArea

## Implementation Roadmap

1. Create base layout components in `src/components/layouts/`
2. Implement height management system and ScrollArea component
3. Update existing pages to use the new layout system
4. Document usage examples in Storybook or similar documentation tool
5. Create component templates for common page patterns
