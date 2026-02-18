'use client';

import { createContext, useContext, ReactNode } from 'react';
import { usePathname } from 'next/navigation';

// Define the breadcrumb map interface
interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsMap {
  [path: string]: BreadcrumbItem[];
}

// Define the context
interface BreadcrumbContextType {
  breadcrumbs: BreadcrumbItem[];
}

const BreadcrumbContext = createContext<BreadcrumbContextType | undefined>(undefined);

// Create breadcrumb mapping
const breadcrumbsMap: BreadcrumbsMap = {
  // Base routes
  '/': [{ label: 'Home' }],
  
  // Features
  '/payment': [
    { label: 'Home', href: '/' },
    { label: 'Payment' }
  ],
  '/dashboard': [
    { label: 'Home', href: '/' },
    { label: 'Dashboard' }
  ],

  // Admin routes
  '/admin': [
    { label: 'Home', href: '/' },
    { label: 'Admin' }
  ],
  '/admin/restaurants': [
    { label: 'Home', href: '/' },
    { label: 'Admin', href: '/admin' },
    { label: 'Restaurants' }
  ],
  '/admin/restaurants/onboard': [
    { label: 'Home', href: '/' },
    { label: 'Admin', href: '/admin' },
    { label: 'Restaurants', href: '/admin/restaurants' },
    { label: 'Onboard New' }
  ],
  '/admin/investors': [
    { label: 'Home', href: '/' },
    { label: 'Admin', href: '/admin' },
    { label: 'Investors' }
  ],
  '/admin/kyc-review': [
    { label: 'Home', href: '/' },
    { label: 'Admin', href: '/admin' },
    { label: 'KYC Review' }
  ],

  // Investor routes
  '/investor': [
    { label: 'Dashboard' }
  ],
  '/investor/dashboard': [
    { label: 'Dashboard', href: '/investor' }
  ],
  '/investor/browse': [
    { label: 'Dashboard', href: '/investor' },
    { label: 'Browse Opportunities' }
  ],
  '/investor/portfolio': [
    { label: 'Dashboard', href: '/investor' },
    { label: 'Portfolio' }
  ],
  '/investor/profile': [
    { label: 'Dashboard', href: '/investor' },
    { label: 'My Profile' }
  ],
  '/investor/profile/kyc': [
    { label: 'Dashboard', href: '/investor' },
    { label: 'My Profile', href: '/investor/profile' },
    { label: 'KYC Verification' }
  ],
  '/investor/profile/bank-accounts': [
    { label: 'Dashboard', href: '/investor' },
    { label: 'My Profile', href: '/investor/profile' },
    { label: 'Bank Accounts' }
  ],
  '/investor/profile/wallet': [
    { label: 'Dashboard', href: '/investor' },
    { label: 'My Profile', href: '/investor/profile' },
    { label: 'Wallet' }
  ],
  '/investor/profile/user': [
    { label: 'Dashboard', href: '/investor' },
    { label: 'My Profile', href: '/investor/profile' },
    { label: 'User Profile' }
  ],
  
  // Chef routes
  '/chef/dashboard': [
    { label: 'Home', href: '/' },
    { label: 'Chef', href: '/chef' },
    { label: 'Dashboard' }
  ],
  '/chef/report-financials': [
    { label: 'Home', href: '/' },
    { label: 'Chef', href: '/chef' },
    { label: 'Report Financials' }
  ],
  
  // AI routes
  '/ai/dashboard': [
    { label: 'Home', href: '/' },
    { label: 'AI Engine', href: '/ai' },
    { label: 'Dashboard' }
  ],
  
  // Compliance routes
  '/compliance/dashboard': [
    { label: 'Home', href: '/' },
    { label: 'Compliance', href: '/compliance' },
    { label: 'Dashboard' }
  ],
  
  // Legal routes
  '/legal/dashboard': [
    { label: 'Home', href: '/' },
    { label: 'Legal', href: '/legal' },
    { label: 'Dashboard' }
  ],
  
  // Auditor routes
  '/auditor/dashboard': [
    { label: 'Home', href: '/' },
    { label: 'Auditor', href: '/auditor' },
    { label: 'Dashboard' }
  ]
};

export function BreadcrumbProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  
  // Find the closest matching path
  const getClosestPath = (path: string): string => {
    // Check if path exists in map
    if (breadcrumbsMap[path]) {
      return path;
    }
    
    // Try to find the closest parent path
    const pathSegments = path.split('/').filter(Boolean);
    
    while (pathSegments.length > 0) {
      pathSegments.pop();
      const parentPath = `/${pathSegments.join('/')}`;
      
      if (breadcrumbsMap[parentPath]) {
        return parentPath;
      }
    }
    
    // Default to home if no match found
    return '/';
  };
  
  const closestPath = getClosestPath(pathname);
  const breadcrumbs = breadcrumbsMap[closestPath] || [{ label: 'Home' }];
  
  return (
    <BreadcrumbContext.Provider value={{ breadcrumbs }}>
      {children}
    </BreadcrumbContext.Provider>
  );
}

export function useBreadcrumb() {
  const context = useContext(BreadcrumbContext);
  
  if (context === undefined) {
    throw new Error('useBreadcrumb must be used within a BreadcrumbProvider');
  }
  
  return context;
}
