"use client";
import React from 'react';
import { cn } from '@/lib/utils';
import { SmallText, TinyText } from '@/components/ui/typography';

interface DocumentProps {
  title: string;
  icon: 'whitepaper' | 'agreement' | 'legal';
}

interface DocumentsListProps {
  documents: DocumentProps[];
  className?: string;
}

export function DocumentsList({ documents = [
  { title: "Whitepaper", icon: "whitepaper" },
  { title: "Subscription Agreement", icon: "agreement" },
  { title: "Legal Documents", icon: "legal" },
], className }: DocumentsListProps) {
  // Function to render the appropriate icon based on the document type
  const renderIcon = (iconType: string) => {
    // Use a consistent primary color for all document icons
    const iconColor = "text-primary";

    // Base icon for all document types
    return (
      <div className={cn("w-6 h-6 flex items-center justify-center", iconColor)}>
        {iconType === 'whitepaper' && (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V8L14 2Z" fill="currentColor" fillOpacity="0.2"/>
            <path d="M14 2V8H20M16 13H8M16 17H8M10 9H8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
        {iconType === 'agreement' && (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V8L14 2Z" fill="currentColor" fillOpacity="0.2"/>
            <path d="M14 2V8H20M12 18H8M16 14H8M16 10H8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
        {iconType === 'legal' && (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V8L14 2Z" fill="currentColor" fillOpacity="0.2"/>
            <path d="M14 2V8H20M9 15L12 12M12 12L15 15M12 12V18M12 9H12.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </div>
    );
  };

  return (
    <div className={cn("rounded-b-lg overflow-hidden bg-background", className)}>
      {documents.map((doc, index) => (
        <div 
          key={index}
          className="mb-3 mx-3 last:mb-3"
        >
          <div className="flex items-center justify-between p-4 bg-card rounded-lg border border-border">
            <div className="flex items-center space-x-3">
              {renderIcon(doc.icon)}
              <SmallText>{doc.title}</SmallText>
            </div>
            <button className="w-6 h-6 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M15 3h6v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M10 14L21 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
