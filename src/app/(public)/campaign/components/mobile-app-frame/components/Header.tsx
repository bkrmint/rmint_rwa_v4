import React from 'react';
import { cn } from '@/lib/utils';

interface HeaderProps {
  walletAddress: string;
  network: string;
  className?: string;
}

export function Header({ walletAddress, network, className }: HeaderProps) {
  return (
    <div className={cn("flex items-center justify-between pt-2 pb-4", className)}>
      <div className="flex items-center space-x-2">
        <div className="w-8 h-8 rounded-full bg-primary/80 overflow-hidden flex items-center justify-center border border-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 5C13.66 5 15 6.34 15 8C15 9.66 13.66 11 12 11C10.34 11 9 9.66 9 8C9 6.34 10.34 5 12 5ZM12 19.2C9.5 19.2 7.29 17.92 6 15.98C6.03 13.99 10 12.9 12 12.9C13.99 12.9 17.97 13.99 18 15.98C16.71 17.92 14.5 19.2 12 19.2Z" fill="currentColor"/>
          </svg>
        </div>
        <div className="flex items-center">
          <span className="text-primary-foreground text-[11px] font-mono">{walletAddress}</span>
          <button className="ml-1 text-primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 2H8C6.9 2 6 2.9 6 4V20C6 21.1 6.9 22 8 22H16C17.1 22 18 21.1 18 20V4C18 2.9 17.1 2 16 2ZM12 4C13.1 4 14 4.9 14 6C14 7.1 13.1 8 12 8C10.9 8 10 7.1 10 6C10 4.9 10.9 4 12 4ZM12 20C9.79 20 8 18.21 8 16C8 13.79 9.79 12 12 12C14.21 12 16 13.79 16 16C16 18.21 14.21 20 12 20Z" fill="currentColor"/>
            </svg>
          </button>
        </div>
      </div>
      
      <div className="flex items-center space-x-1 bg-secondary px-2 py-1 rounded-full">
        <div className="w-5 h-5 rounded-full bg-accent flex items-center justify-center">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 16L7 11H17L12 16Z" fill="white"/>
          </svg>
        </div>
        <span className="text-secondary-foreground text-[11px]">{network}</span>
      </div>
    </div>
  );
}
