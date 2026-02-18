"use client";

import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";

const avatarStyles = {
  base: "flex items-center justify-center rounded-full mb-2 transition-all duration-200",
  filled: "w-20 h-20",
  icon: "w-10 h-10",
  label: "mt-2 text-sm font-medium text-center",
  section: "flex flex-col items-center mb-12"
};

// Optimized diagonal gradients that blend with theme
const gradients = {
  wallet: {
    light: "bg-gradient-to-tr from-[#B98D4B] via-[#DCAE62] to-[#E6CCB2] hover:from-[#DCAE62] hover:to-[#E6CCB2] transition-all duration-300",
    dark: "bg-gradient-to-tr from-[#8A6B39] via-[#B98D4B] to-[#DCAE62] hover:from-[#B98D4B] hover:to-[#DCAE62] transition-all duration-300"
  },
  contract: {
    light: "bg-gradient-to-tr from-[#D4A373] via-[#E6CCB2] to-[#F4E8DD] hover:from-[#E6CCB2] hover:to-[#F4E8DD] transition-all duration-300",
    dark: "bg-gradient-to-tr from-[#A47B59] via-[#D4A373] to-[#E6CCB2] hover:from-[#D4A373] hover:to-[#E6CCB2] transition-all duration-300"
  },
  user: {
    light: "bg-gradient-to-tr from-[#C8A887] via-[#E6D5C4] to-[#F4E8DD] hover:from-[#E6D5C4] hover:to-[#F4E8DD] transition-all duration-300",
    dark: "bg-gradient-to-tr from-[#967A5F] via-[#C8A887] to-[#E6D5C4] hover:from-[#C8A887] hover:to-[#E6D5C4] transition-all duration-300"
  },
  default: {
    light: "bg-gradient-to-tr from-[#E6D5C4] via-[#F4E8DD] to-[#FFFFFF] hover:from-[#F4E8DD] hover:to-[#FFFFFF] transition-all duration-300",
    dark: "bg-gradient-to-tr from-[#8A6B39] via-[#B98D4B] to-[#DCAE62] hover:from-[#B98D4B] hover:to-[#DCAE62] transition-all duration-300"
  }
};

function RIcon({ color = "currentColor", size = "normal", className = "" }) {
  return (
    <svg 
      viewBox="0 0 40 40" 
      className={cn(size === "small" ? "w-5 h-5" : avatarStyles.icon, className)}
      fill="none"
    >
      <text 
        x="50%" 
        y="55%" 
        textAnchor="middle" 
        fill={color} 
        fontSize={size === "small" ? "18" : "22"} 
        fontWeight="bold" 
        fontFamily="sans-serif" 
        dominantBaseline="middle"
      >
        R
      </text>
    </svg>
  );
}

const variants = ["wallet", "contract", "user", "default"] as const;
const styles = ["base", "outline", "ghost", "shard"] as const;
const sizes = ["sm", "md", "lg", "xl"] as const;

export default function RootPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[var(--background)] p-8">
      {/* Gradient Avatars Section */}
      <div className={avatarStyles.section}>
        <h2 className="text-xl font-bold mb-6">Gradient Avatars</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Wallet */}
          <div className="flex flex-col items-center">
            <div
              className={`${avatarStyles.base} ${avatarStyles.filled} ${gradients.wallet.light} dark:${gradients.wallet.dark} shadow-md hover:shadow-lg`}
              style={{ color: "white" }}
            >
              <RIcon color="white" />
            </div>
            <span className={avatarStyles.label}>Wallet</span>
          </div>
          {/* Contract */}
          <div className="flex flex-col items-center">
            <div
              className={`${avatarStyles.base} ${avatarStyles.filled} ${gradients.contract.light} dark:${gradients.contract.dark} shadow-md hover:shadow-lg`}
              style={{ color: "white" }}
            >
              <RIcon color="white" />
            </div>
            <span className={avatarStyles.label}>Contract</span>
          </div>
          {/* User */}
          <div className="flex flex-col items-center">
            <div
              className={`${avatarStyles.base} ${avatarStyles.filled} ${gradients.user.light} dark:${gradients.user.dark} shadow-md hover:shadow-lg`}
              style={{ color: "var(--primary)" }}
            >
              <RIcon color="var(--primary)" />
            </div>
            <span className={avatarStyles.label}>User</span>
          </div>
          {/* Default */}
          <div className="flex flex-col items-center">
            <div
              className={`${avatarStyles.base} ${avatarStyles.filled} ${gradients.default.light} dark:${gradients.default.dark} shadow-md hover:shadow-lg`}
              style={{ color: "var(--primary)" }}
            >
              <RIcon color="var(--primary)" />
            </div>
            <span className={avatarStyles.label}>Default</span>
          </div>
        </div>
      </div>

      {/* Shadcn Style Icons Section */}
      <div className="w-full max-w-4xl mx-auto">
        <h2 className="text-xl font-bold mb-6">Shadcn Style Icons</h2>
        
        {/* Variants & Styles Grid */}
        <div className="mb-12">
          <h3 className="text-lg font-semibold mb-4">Variants & Styles</h3>
          <div className="grid gap-8">
            {variants.map(variant => (
              <div key={variant} className="space-y-4">
                <h4 className="text-base font-medium capitalize">{variant}</h4>
                <div className="flex gap-4">
                  {styles.map(style => (
                    <div key={style} className="text-center">
                      <Icon variant={variant} style={style}>
                        <RIcon size="small" />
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
          <h3 className="text-lg font-semibold mb-4">Sizes</h3>
          <div className="flex gap-4 items-end">
            {sizes.map(size => (
              <div key={size} className="text-center">
                <Icon variant="wallet" size={size}>
                  <RIcon size="small" />
                </Icon>
                <span className="text-sm text-muted-foreground mt-2 block">
                  {size}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}