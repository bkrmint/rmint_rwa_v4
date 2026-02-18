'use client'

import React from 'react'
import {
  H1,
  H2,
  H3,
  H4,
  H5,
  SectionHeader,
  Lead,
  BodyText,
  SmallText,
  TinyText,
  LargeText,
  BlockQuote,
  List,
  InlineCode
} from '@/components/ui/typography'

export default function TypographyExample() {
  return (
    <div className="container mx-auto py-12 px-4 max-w-[1200px]">
      <H1 className="mb-6">Typography System</H1>
      <Lead className="mb-10">A consistent typography system following Tailwind CSS and shadcn/ui best practices.</Lead>
      
      <div className="mb-16">
        <SectionHeader 
          title="Heading Examples" 
          subtitle="All heading components with proper font sizes, weights, and tracking" 
        />
        
        <div className="space-y-6 border p-6 rounded-lg bg-card">
          <H1>Heading 1 - Page Title (text-4xl/5xl)</H1>
          <H2>Heading 2 - Section Title (text-3xl)</H2>
          <H3>Heading 3 - Card/Component Title (text-xl)</H3>
          <H4>Heading 4 - Sub-component Title (text-lg)</H4>
          <H5>Heading 5 - Small Title (text-base)</H5>
        </div>
      </div>
      
      <div className="mb-16">
        <SectionHeader 
          title="Text Sizes" 
          subtitle="Different text sizes for various content contexts" 
        />
        
        <div className="space-y-6 border p-6 rounded-lg bg-card">
          <LargeText>Large Text (text-lg) - Use for hero sections, intro paragraphs, or emphasized text. The quick brown fox jumps over the lazy dog.</LargeText>
          <BodyText>Body Text (text-base) - Standard paragraph text for most content. The quick brown fox jumps over the lazy dog.</BodyText>
          <SmallText>Small Text (text-sm) - Use for descriptions and secondary content. The quick brown fox jumps over the lazy dog.</SmallText>
          <TinyText>Tiny Text (text-xs) - Use for captions, footnotes, and metadata. The quick brown fox jumps over the lazy dog.</TinyText>
        </div>
      </div>
      
      <div className="mb-16">
        <SectionHeader 
          title="Section Layout Example" 
          subtitle="Proper heading hierarchy and spacing for section layouts" 
        />
        
        <div className="border p-6 rounded-lg bg-card">
          <H2 className="mb-3">Restaurant Investment</H2>
          <Lead className="mb-6">An opportunity to invest in a high-growth restaurant concept with consistent returns.</Lead>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div>
              <H3 className="mb-2">Value Proposition</H3>
              <BodyText className="mb-4">Our restaurant offers a unique investment opportunity with multiple revenue streams and a proven business model.</BodyText>
              <List>
                <li>Ownership stake in premium restaurant</li>
                <li>Quarterly dividend payments</li>
                <li>Exclusive perks for investors</li>
              </List>
            </div>
            
            <div>
              <H3 className="mb-2">Financial Projections</H3>
              <BodyText className="mb-2">Based on our historical performance and market analysis, we expect:</BodyText>
              <BlockQuote className="mb-4">
                We&apos;ve consistently delivered 15-20% ROI to our early investors across our restaurant portfolio.
              </BlockQuote>
              <SmallText>
                Financial projections are based on historical data and market conditions. Actual results may vary.
              </SmallText>
            </div>
          </div>
          
          <div>
            <H4 className="mb-2">Technical Integration</H4>
            <BodyText className="mb-3">
              Our platform uses <InlineCode>shadcn/ui</InlineCode> with custom typography components to ensure consistent styling.
            </BodyText>
            <TinyText>
              Implementation details are documented in our style guide.
            </TinyText>
          </div>
        </div>
      </div>
      
      <div>
        <SectionHeader 
          title="Restaurant Profile Layout Example" 
          subtitle="50/50 Split Layout Based on Memory Requirements" 
        />
        
        <div className="flex flex-col md:flex-row gap-8">
          <div className="w-full md:w-1/2">
            <div className="border p-6 rounded-lg bg-card h-full">
              <H3 className="mb-4">Restaurant Info</H3>
              <BodyText className="mb-4">
                Following our consistent 50/50 layout pattern that works with the 1200px fixed width container, as established for the campaign hero section.
              </BodyText>
              <SmallText>
                This layout specifically maintains a 50% split (rather than the 60/40 or 2/3 and 1/3 layouts) to ensure consistency across sections.
              </SmallText>
            </div>
          </div>
          <div className="w-full md:w-1/2">
            <div className="border p-6 rounded-lg bg-card h-full">
              <H3 className="mb-4">Mobile App Frame</H3>
              <BodyText className="mb-4">
                The right container is perfectly sized to accommodate a mobile app frame with width of 393px within the 50% container.
              </BodyText>
              <SmallText>
                This follows our established pattern of carefully planned container layouts for displaying the mobile app frame alongside content.
              </SmallText>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
