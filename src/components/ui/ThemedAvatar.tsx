import React from "react";

const gradients = {
  wallet: "bg-gradient-to-tr from-[#B98D4B] via-[#DCAE62] to-[#E6CCB2] dark:from-[#8A6B39] dark:via-[#B98D4B] dark:to-[#DCAE62]",
  contract: "bg-gradient-to-tr from-[#D4A373] via-[#E6CCB2] to-[#F4E8DD] dark:from-[#A47B59] dark:via-[#D4A373] dark:to-[#E6CCB2]",
  user: "bg-gradient-to-tr from-[#C8A887] via-[#E6D5C4] to-[#F4E8DD] dark:from-[#967A5F] dark:via-[#C8A887] dark:to-[#E6D5C4]",
  default: "bg-gradient-to-tr from-[#E6D5C4] via-[#F4E8DD] to-[#FFFFFF] dark:from-[#8A6B39] dark:via-[#B98D4B] dark:to-[#DCAE62]",
};

export function ThemedAvatar({ variant = "default", icon, size = 80, className = "" }) {
  return (
    <div
      className={`flex items-center justify-center rounded-full shadow-md transition-all duration-300 ${gradients[variant]} ${className}`}
      style={{ width: size, height: size }}
    >
      {icon}
    </div>
  );
} 