import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

function getRoleFromToken(token: string) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(payload)).role;
  } catch (e) {
    return null;
  }
}

export function middleware(request: NextRequest) {
  // Check for our auth_token cookie
  const token = request.cookies.get('auth_token')?.value;
  const path = request.nextUrl.pathname;

  // Protect the following routes from unauthenticated access
  const protectedRoutes = ['/admin', '/dashboard', '/guide', '/convener', '/expert'];
  const isProtected = protectedRoutes.some(route => path.startsWith(route));

  if (isProtected) {
    if (!token) {
      // Redirect unauthenticated users to login
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', path);
      return NextResponse.redirect(loginUrl);
    }

    const role = getRoleFromToken(token);

    // Strict Role-Based Access Control
    // If a user tries to access a dashboard that doesn't belong to their role, throw a 404
    if (path.startsWith('/admin') && role !== 'ADMIN') return NextResponse.rewrite(new URL('/404', request.url));
    if (path.startsWith('/guide') && role !== 'GUIDE') return NextResponse.rewrite(new URL('/404', request.url));
    if (path.startsWith('/convener') && role !== 'CONVENER') return NextResponse.rewrite(new URL('/404', request.url));
    if (path.startsWith('/expert') && role !== 'EXPERT') return NextResponse.rewrite(new URL('/404', request.url));
    
    // Specifically protect the student dashboard
    if (path === '/dashboard' || path.startsWith('/dashboard/')) {
      if (role !== 'STUDENT') return NextResponse.rewrite(new URL('/404', request.url));
    }
  }

  // Auto-route the root path 
  if (path === '/') {
    if (!token) return NextResponse.redirect(new URL('/login', request.url));
    const role = getRoleFromToken(token);
    if (role === 'ADMIN') return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    if (role === 'STUDENT') return NextResponse.redirect(new URL('/dashboard', request.url));
    if (role === 'GUIDE') return NextResponse.redirect(new URL('/guide/dashboard', request.url));
    if (role === 'CONVENER') return NextResponse.redirect(new URL('/convener/dashboard', request.url));
    if (role === 'EXPERT') return NextResponse.redirect(new URL('/expert/dashboard', request.url));
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

// Configure which routes to run middleware on
export const config = {
  matcher: ['/', '/admin/:path*', '/dashboard/:path*', '/guide/:path*', '/convener/:path*', '/expert/:path*'],
};
