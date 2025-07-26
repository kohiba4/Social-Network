export { default } from "next-auth/middleware";

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/dashboard",
    "/groups/:path*",
    "/messages/:path*",
    "/notifications/:path*",
    "/profile/:path*",
    "/users/:path*",
    "/api/messages/:path*",
    "/api/notifications/:path*",
    "/api/posts/:path*",
    "/api/user/:path*",
    "/api/groups/:path*",
    "/api/posts/likes/:path*",
    "/api/posts/comments/:path*",
  ],
};
