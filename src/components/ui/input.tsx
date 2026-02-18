'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    const [isFilled, setIsFilled] = React.useState(false);
    
    // Assign ref and check initial value
    const handleRef = (el: HTMLInputElement) => {
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
      
      // Initial check for value
      if (el?.value) setIsFilled(true);
    };
    
    // Handle input changes to track filled state
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setIsFilled(!!e.target.value);
      if (props.onChange) props.onChange(e);
    };
    
    return (
      <input
        type={type}
        className={cn(
          "flex h-9 w-full rounded-md border border-input px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          isFilled ? "bg-primary/10 font-medium" : "bg-transparent",
          className
        )}
        ref={handleRef}
        onChange={handleChange}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';

export { Input };
