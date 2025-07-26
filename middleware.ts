import { withAuth } from "next-auth/middleware"

export default withAuth(
  // `withAuth` augments your `Request` with the user's token.
  function middleware(req) {
    console.log("Middleware running for:", req.nextUrl.pathname)
    console.log("Token:", req.nextauth.token)
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        console.log("Authorization check for:", req.nextUrl.pathname)
        console.log("Token exists:", !!token)

        // Return true if user has a valid token, false otherwise
        return !!token
      },
    },
  },
)

export const config = {
  matcher: [
    // Protect these routes
    "/dashboard/:path*",
    "/groups/:path*",
    "/messages/:path*",
    "/notifications/:path*",
    "/profile/:path*",
    "/users/:path*",
    // Don't protect API routes that need to be accessible
    // Remove these from matcher as they should be handled by your backend
    // "/api/messages/:path*",
    // "/api/notifications/:path*",
    // "/api/posts/:path*",
    // "/api/user/:path*",
    // "/api/groups/:path*",
  ],
}
