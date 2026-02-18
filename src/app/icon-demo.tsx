"use client"

import { Icon } from "@/components/ui/Icon"

function RIcon({ color = "currentColor", className = "" }) {
  return (
    <svg 
      viewBox="0 0 40 40" 
      className={cn("w-5 h-5", className)}
      fill="none"
    >
      <text 
        x="50%" 
        y="55%" 
        textAnchor="middle" 
        fill={color} 
        fontSize="22" 
        fontWeight="bold" 
        fontFamily="sans-serif" 
        dominantBaseline="middle"
      >
        R
      </text>
    </svg>
  )
}

const variants = ["wallet", "contract", "user", "default"] as const
const styles = ["base", "outline", "ghost", "shard"] as const
const sizes = ["sm", "md", "lg", "xl"] as const

export default function IconDemo() {
  return (
    <div className="p-8 bg-background min-h-screen">
      <h1 className="text-2xl font-bold mb-8">Icon Component Demo</h1>
      
      {/* Variants & Styles Grid */}
      <div className="mb-12">
        <h2 className="text-xl font-semibold mb-4">Variants & Styles</h2>
        <div className="grid gap-8">
          {variants.map(variant => (
            <div key={variant} className="space-y-4">
              <h3 className="text-lg font-medium capitalize">{variant}</h3>
              <div className="flex gap-4">
                {styles.map(style => (
                  <div key={style} className="text-center">
                    <Icon variant={variant} style={style}>
                      <RIcon />
                    </Icon>
                    <span className="text-sm text-muted-foreground mt-2 block">
                      {style}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sizes Demo */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Sizes</h2>
        <div className="flex gap-4 items-end">
          {sizes.map(size => (
            <div key={size} className="text-center">
              <Icon variant="wallet" size={size}>
                <RIcon />
              </Icon>
              <span className="text-sm text-muted-foreground mt-2 block">
                {size}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
} 