import React from 'react';
import { cn } from '@/lib/utils';

interface MobileAppFrameProps {
  children: React.ReactNode;
  className?: string;
}

export function MobileAppFrame({ children, className }: MobileAppFrameProps) {
  // Current time for the status bar
  const currentTime = "9:41"; // Static time shown in most phone mockups

  return (
    <div 
      className={cn(
        "relative mx-auto w-[393px] h-[700px] bg-background overflow-hidden flex-none rounded-[40px] shadow-2xl border-8 border-muted min-w-[393px] max-w-[393px] sm:h-[700px]", // Phone frame with 393px width and 8px borders
        className
      )}
    >
      {/* Phone notch & status bar */}
      <div className="absolute top-0 left-0 right-0 h-8 bg-background z-10 flex items-center justify-between border-b border-muted">
        <span className="text-foreground text-xs font-medium pl-3">{currentTime}</span>
        <div className="flex items-center gap-1.5 pr-3">
          <div className="w-4 h-4 flex items-center justify-center">
            <svg width="18" height="12" viewBox="0 0 18 12" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M1 3.5C1 2.11929 2.11929 1 3.5 1H4.5C5.88071 1 7 2.11929 7 3.5V8.5C7 9.88071 5.88071 11 4.5 11H3.5C2.11929 11 1 9.88071 1 8.5V3.5Z" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M11 3.5C11 2.11929 12.1193 1 13.5 1H14.5C15.8807 1 17 2.11929 17 3.5V8.5C17 9.88071 15.8807 11 14.5 11H13.5C12.1193 11 11 9.88071 11 8.5V3.5Z" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
          </div>
          <div className="w-4 h-4 flex items-center justify-center">
            <svg width="16" height="12" viewBox="0 0 16 12" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M1 1.5C1 1.22386 1.22386 1 1.5 1H14.5C14.7761 1 15 1.22386 15 1.5V9.5C15 9.77614 14.7761 10 14.5 10H8.5L5 12V10H1.5C1.22386 10 1 9.77614 1 9.5V1.5Z" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
          </div>
          <div className="w-6 h-3.5 bg-foreground rounded-sm relative flex items-center">
            <div className="absolute right-0.5 w-1.5 h-1.5 bg-black rounded-sm"></div>
          </div>
        </div>
      </div>
      
      {/* Phone content area - remove padding completely */}
      <div className="w-full h-full pt-8 bg-muted overflow-y-auto scrollbar-hide scroll-smooth overscroll-contain touch-pan-y">
        {/* Content container - full width with no horizontal margin */}
        <div className="w-full">
          {children}
        </div>
      </div>
    </div>
  );
}
