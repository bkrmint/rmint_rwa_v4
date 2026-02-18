import * as React from "react"
import { cn } from "@/lib/utils"

const iconVariants = {
  wallet: {
    base: "bg-primary text-primary-foreground hover:bg-primary/90",
    outline: "border-2 border-primary text-primary hover:bg-primary/10",
    ghost: "hover:bg-primary/10 text-primary",
    shard: "relative overflow-hidden bg-background before:absolute before:inset-0 before:bg-gradient-to-tr before:from-primary/20 before:to-primary/40 text-primary"
  },
  contract: {
    base: "bg-accent text-accent-foreground hover:bg-accent/90",
    outline: "border-2 border-accent text-accent hover:bg-accent/10",
    ghost: "hover:bg-accent/10 text-accent",
    shard: "relative overflow-hidden bg-background before:absolute before:inset-0 before:bg-gradient-to-tr before:from-accent/20 before:to-accent/40 text-accent"
  },
  user: {
    base: "bg-secondary text-secondary-foreground hover:bg-secondary/90",
    outline: "border-2 border-secondary text-secondary hover:bg-secondary/10",
    ghost: "hover:bg-secondary/10 text-secondary",
    shard: "relative overflow-hidden bg-background before:absolute before:inset-0 before:bg-gradient-to-tr before:from-secondary/20 before:to-secondary/40 text-secondary"
  },
  default: {
    base: "bg-muted text-muted-foreground hover:bg-muted/90",
    outline: "border-2 border-muted-foreground text-muted-foreground hover:bg-muted/10",
    ghost: "hover:bg-muted/10 text-muted-foreground",
    shard: "relative overflow-hidden bg-background before:absolute before:inset-0 before:bg-gradient-to-tr before:from-muted/20 before:to-muted/40 text-muted-foreground"
  }
}

export interface IconProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: keyof typeof iconVariants
  style?: keyof typeof iconVariants.default
  size?: "sm" | "md" | "lg" | "xl"
  children?: React.ReactNode
}

const sizeClasses = {
  sm: "w-8 h-8",
  md: "w-10 h-10",
  lg: "w-12 h-12",
  xl: "w-16 h-16"
}

export function Icon({
  className,
  variant = "default",
  style = "base",
  size = "md",
  children,
  ...props
}: IconProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-full transition-all duration-200",
        sizeClasses[size],
        iconVariants[variant][style],
        className
      )}
      {...props}
    >
      <div className="relative z-10">
        {children}
      </div>
    </div>
  )
}

// Example usage:
// function RIcon({ color = "currentColor", className = "" }) {
//   return (
//     <svg 
//       viewBox="0 0 40 40" 
//       className={cn("w-5 h-5", className)}
//       fill="none"
//     >
//       <text 
//         x="50%" 
//         y="55%" 
//         textAnchor="middle" 
//         fill={color} 
//         fontSize="22" 
//         fontWeight="bold" 
//         fontFamily="sans-serif" 
//         dominantBaseline="middle"
//       >
//         R
//       </text>
//     </svg>
//   )
// } 