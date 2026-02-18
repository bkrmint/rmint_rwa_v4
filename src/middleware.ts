import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Define public paths that don't require authentication
const publicPaths = [
  '/auth/chef/login',
  '/auth/chef/logout',
  '/auth/investor/login',
  '/auth/investor/logout',
  '/auth/admin/login',
  '/auth/admin/logout',
];

// Define protected paths that require specific roles
const protectedPaths = {
  chef: ['/chef'],
  investor: ['/investor'],
  admin: ['/admin'],
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  console.log("🔍 Middleware checking path:", pathname);

  // Check for role and session cookies
  const role = request.cookies.get('rmint-platform-role')?.value;
  const hasAlchemySession = request.cookies.has('alchemy-account-state');

  console.log("🔑 Auth state:", {
    role,
    hasAlchemySession,
    cookies: {
      role: request.cookies.get('rmint-platform-role')?.value,
      alchemyAccountState: request.cookies.has('alchemy-account-state') ? 'present' : 'missing',
    }
  });

  // Allow access to public paths
  if (publicPaths.some(path => pathname.startsWith(path))) {
    console.log("✅ Public path - allowing access");
    return NextResponse.next();
  }

  // Check if user is authenticated
  if (!hasAlchemySession || !role) {
    console.log("❌ No session or role - redirecting to login");
    
    // Determine the correct login path based on the URL path
    let loginRole = 'investor'; // Default to investor
    for (const [roleType, paths] of Object.entries(protectedPaths)) {
      if (paths.some(path => pathname.startsWith(path))) {
        loginRole = roleType;
        break;
      }
    }
    
    const loginPath = `/auth/${loginRole}/login`;
    console.log(`🔄 Redirecting to ${loginPath} based on path ${pathname}`);
    return NextResponse.redirect(new URL(loginPath, request.url));
  }

  // Check role-based access
  for (const [roleType, paths] of Object.entries(protectedPaths)) {
    if (paths.some(path => pathname.startsWith(path))) {
      if (role?.toLowerCase() !== roleType.toLowerCase()) {
        console.log(`❌ Invalid role ${role} for ${roleType} path`);
        return NextResponse.redirect(new URL(`/auth/${role?.toLowerCase()}/login`, request.url));
      }
      console.log(`✅ Role ${role} authorized for ${roleType} path`);
      break;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/chef/:path*',
    '/investor/:path*',
    '/admin/:path*',
    '/auth/:path*',
  ],
};
