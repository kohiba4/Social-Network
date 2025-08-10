import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    // If there's no token (session expired), redirect to login
    if (!req.nextauth.token) {
      return NextResponse.redirect(new URL("/", req.url));
    }
    
    return NextResponse.next();
  },
  {
    
    pages: {
      signIn: "api/auth/login", // Redirect to login page
    },
  }
);

// Specify which routes should be protected
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/profile/:path*", 
    "/groups/:path*",
    "/messages/:path*",
    "/notifications/:path*",
    "/users/:path*",
  ],
};
