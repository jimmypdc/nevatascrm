import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

// Routes that require authentication
const protectedRoutes = [
  "/dashboard",
  "/contacts",
  "/companies", 
  "/deals",
  "/activities",
  "/calendar",
  "/settings",
  "/ai",
];

// Routes that require admin role
const adminRoutes = [
  "/settings/users",
  "/settings/api-keys",
  "/settings/webhooks",
];

// Routes that should redirect authenticated users away
const authRoutes = [
  "/signin",
  "/signup",
  "/auth/signin",
  "/auth/signup",
];

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  
  // Get session
  const session = await auth();
  
  // Check if route requires authentication
  const isProtectedRoute = protectedRoutes.some(route => 
    pathname.startsWith(route)
  );
  
  // Check if route requires admin access
  const isAdminRoute = adminRoutes.some(route => 
    pathname.startsWith(route)
  );
  
  // Check if this is an auth route
  const isAuthRoute = authRoutes.some(route => 
    pathname.startsWith(route)
  );
  
  // Redirect authenticated users away from auth pages
  if (isAuthRoute && session) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  
  // Redirect unauthenticated users to sign-in
  if (isProtectedRoute && !session) {
    const signInUrl = new URL("/signin", request.url);
    signInUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(signInUrl);
  }
  
  // Check admin permissions
  if (isAdminRoute && session) {
    const userRole = (session.user as any)?.role;
    if (userRole !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }
  
  // Continue to the requested page
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public (public files)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|public).*)",
  ],
};