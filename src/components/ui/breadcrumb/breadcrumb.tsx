'use client';

import * as React from 'react';
import Link from 'next/link';
import { 
  Breadcrumb, 
  BreadcrumbItem, 
  BreadcrumbLink, 
  BreadcrumbList, 
  BreadcrumbPage, 
  BreadcrumbSeparator 
} from "@/components/ui/breadcrumb";
import { useBreadcrumb } from './breadcrumb-provider';

export function AppBreadcrumb() {
  const { breadcrumbs } = useBreadcrumb();
  
  if (breadcrumbs.length <= 1) {
    return null; // Don't show breadcrumbs if we're on the home page or have only one item
  }
  
  return (
    <Breadcrumb className="text-xs">
      <BreadcrumbList>
        {breadcrumbs.map((item, index) => {
          const isLastItem = index === breadcrumbs.length - 1;
          
          return (
            <React.Fragment key={index}>
              <BreadcrumbItem>
                {isLastItem ? (
                  <BreadcrumbPage className="font-medium text-foreground/90">{item.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink 
                    asChild 
                    className="text-muted-foreground/90 hover:text-primary transition-colors"
                  >
                    <Link href={item.href || '#'}>{item.label}</Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              
              {!isLastItem && <BreadcrumbSeparator className="mx-1" />}
            </React.Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
