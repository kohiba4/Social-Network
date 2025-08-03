// import { withAuth } from "next-auth/middleware"

export { default } from "next-auth/middleware";

// export const config = { matcher: ["/dashboard"] }
// export default withAuth(
//   // `withAuth` augments your `Request` with the user's token.
//   function middleware(req) {
//     console.log("Middleware running for:", req.nextUrl.pathname)
//     console.log("Token:", req.nextauth.token)
//   },
//   {
//     callbacks: {
//       authorized: ({ token, req }) => {
//         console.log("Authorization check for:", req.nextUrl.pathname)
//         console.log("Token exists:", !!token)

//         // Return true if user has a valid token, false otherwise
//         return !!token
//       },
//     },
//     pages: {
//       signIn: "/api/auth/login", // Redirect here if unauthorized
//     },
//   },
// )

// export const config = {
//   matcher: [
//     "/dashboard/:path*",
//     "dashoboard/",
//     "/groups/:path*",
//     "/messages/:path*",
//     "/notifications/:path*",
//     "/profile/:path*",
//     "/users/:path*",
//     // "/api/messages/:path*",
//     // "/api/notifications/:path*",
//     // "/api/posts/:path*",
//     // "/api/user/:path*",
//     // "/api/groups/:path*",
//   ],
// }
