"use client";

import React from 'react';
import { Coins, Activity, UsersRound, Clock } from 'lucide-react';

// Import our layout components
import {
  LayoutHero,
  LayoutInfoCards,
  LayoutTwoColumn,
  Column,
  LayoutMainWithSidebar,
  MainColumn,
  SidebarColumn,
  LayoutAction,
  ScrollArea,
  FixedHeightContainer,
  FixedHeightGrid
} from '@/components/layouts';

// Import the card components for our layouts
import {
  HeroCard,
  InfoCard,
  ContentCard,
  ActionCard
} from '@/components/layouts/demo';

export default function LayoutTestPage() {
  // Mock data for the examples
  const mockLongContent = Array(20).fill(0).map((_, i) => (
    <div key={i} className="mb-3 p-2 border rounded">
      Item {i + 1}: Lorem ipsum dolor sit amet, consectetur adipiscing elit.
    </div>
  ));
  
  const handleAction = () => {
    alert('Action button clicked!');
  };

  // Create mock data of varying lengths to demonstrate fixed height behavior
  const smallContentList = Array(3).fill(0).map((_, i) => (
    <div key={i} className="mb-3 p-2 border rounded">
      Small item {i + 1}: Brief content.
    </div>
  ));
  
  const mediumContentList = Array(7).fill(0).map((_, i) => (
    <div key={i} className="mb-3 p-2 border rounded">
      Medium item {i + 1}: This has a bit more content to display.
    </div>
  ));
  
  return (
    <div className="container mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-6">RMINT Layout System Demo</h1>
      
      <section className="mb-10">
        <h2 className="text-xl font-semibold mb-4">Layout A: Full-Width Hero Card</h2>
        <LayoutHero>
          <HeroCard 
            title="Treasury Safe Overview" 
            description="Manage treasury settings and token allocations for Restaurant XYZ"
          >
            <div className="p-2 bg-primary/5 rounded">
              Safe Address: 0x1234...5678 • Network: Ethereum • Created: Jan 1, 2025
            </div>
          </HeroCard>
        </LayoutHero>
      </section>
      
      <section className="mb-10">
        <h2 className="text-xl font-semibold mb-4">Layout B: Row of Small Info Cards</h2>
        <LayoutInfoCards columns={4}>
          <InfoCard 
            title="RMOT-SNG" 
            value="250,000" 
            subtext="Token Balance"
            icon={<Coins size={20} />}
            highlight 
          />
          <InfoCard 
            title="Owners" 
            value="3/5" 
            subtext="Required Signers"
            icon={<UsersRound size={20} />}
          />
          <InfoCard 
            title="Transactions" 
            value="24" 
            subtext="Last 30 days"
            icon={<Activity size={20} />}
          />
          <InfoCard 
            title="Last Activity" 
            value="2 days ago" 
            subtext="Token Transfer"
            icon={<Clock size={20} />}
          />
        </LayoutInfoCards>
      </section>
      
      <section className="mb-10">
        <h2 className="text-xl font-semibold mb-4">Layout C: Two-Column Layout (Equal Width)</h2>
        <LayoutTwoColumn ratio="1:1">
          <Column>
            <ContentCard 
              title="Token Allocations" 
              description="Current token distribution"
            >
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Investor Pool</span>
                  <span>120,000 RMOT-SNG</span>
                </div>
                <div className="flex justify-between">
                  <span>Operations</span>
                  <span>80,000 RMOT-SNG</span>
                </div>
                <div className="flex justify-between">
                  <span>Treasury Reserve</span>
                  <span>50,000 RMOT-SNG</span>
                </div>
              </div>
            </ContentCard>
          </Column>
          <Column>
            <ContentCard 
              title="Recent Transactions" 
              description="Last 3 transactions"
              fixedContentHeight="card-sm"
            >
              {mockLongContent.slice(0, 10)}
            </ContentCard>
          </Column>
        </LayoutTwoColumn>
      </section>
      
      <section className="mb-10">
        <h2 className="text-xl font-semibold mb-4">Layout D: Main Column with Smaller Side Cards</h2>
        <LayoutMainWithSidebar ratio="7:5">
          <MainColumn>
            <ContentCard 
              title="Safe Configuration" 
              description="Settings and configuration for this safe"
              fixedContentHeight="card-md"
            >
              {mockLongContent}
            </ContentCard>
          </MainColumn>
          <SidebarColumn>
            <ActionCard 
              title="Add Owner" 
              description="Add a new owner to this safe"
              actionBtn="Add Owner"
              onAction={handleAction}
            >
              <p>Add a new owner to share control of this safe.</p>
            </ActionCard>
            <ActionCard 
              title="Change Threshold" 
              description="Change required confirmations"
              actionBtn="Change Threshold"
              onAction={handleAction}
            >
              <p>Modify the number of required confirmations.</p>
            </ActionCard>
          </SidebarColumn>
        </LayoutMainWithSidebar>
      </section>
      
      <section className="mb-10">
        <h2 className="text-xl font-semibold mb-4">Layout E: Full-Width Action Card</h2>
        <LayoutAction>
          <ActionCard 
            title="Create New Proposal" 
            description="Initiate a new action requiring signatures"
            actionBtn="Start New Proposal"
            onAction={handleAction}
          >
            <p className="mb-2">Create a new transaction proposal that will require approval from other owners.</p>
          </ActionCard>
        </LayoutAction>
      </section>
      
      <section className="mb-10">
        <h2 className="text-xl font-semibold mb-4">Height Management Demo</h2>
        <p className="mb-4">The card below has fixed height with scrolling content:</p>
        <div className="p-4 border rounded-lg">
          <h3 className="font-medium mb-2">Fixed Height Example (300px)</h3>
          <ScrollArea height="card-md" className="border rounded">
            {mockLongContent}
          </ScrollArea>
        </div>
      </section>
      
      <section className="mb-10">
        <h2 className="text-xl font-semibold mb-4">Fixed Height Container Demo</h2>
        <p className="mb-4">These containers maintain the same height regardless of content:</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <h3 className="font-medium mb-2">Short Content (Fixed 200px)</h3>
            <FixedHeightContainer height="card-sm" className="border rounded p-4">
              {smallContentList}
            </FixedHeightContainer>
          </div>
          <div>
            <h3 className="font-medium mb-2">Longer Content (Fixed 200px)</h3>
            <FixedHeightContainer height="card-sm" className="border rounded p-4">
              {mediumContentList}
            </FixedHeightContainer>
          </div>
        </div>
      </section>
      
      <section className="mb-10">
        <h2 className="text-xl font-semibold mb-4">Fixed Height Grid Demo</h2>
        <p className="mb-4">All cells in this grid have the same height, regardless of content amount:</p>
        
        <FixedHeightGrid columns={2} itemHeight="card-md" gap="large">
          <ContentCard title="Short Content Card">
            {smallContentList}
          </ContentCard>
          
          <ContentCard title="Medium Content Card">
            {mediumContentList}
          </ContentCard>
          
          <ContentCard title="Long Content Card">
            {mockLongContent}
          </ContentCard>
          
          <ContentCard title="Empty Card">
            <p>No content here.</p>
          </ContentCard>
        </FixedHeightGrid>
      </section>
    </div>
  );
}
