import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Authentication | RMINT",
  description: "Secure authentication portal for RMINT platform",
};

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      {children}
    </div>
  );
}
