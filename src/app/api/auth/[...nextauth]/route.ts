import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { LoginCredentials } from "@/types/user";

const handler = NextAuth({
  secret: process.env.NEXTAUTH_SECRET,

  session: {
    strategy: "jwt",
    maxAge: 3 * 60 * 60,
  },

  jwt: {
    maxAge: 3 * 60 * 60,
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.name = user.username;
        token.email = user.email;
        token.firstName = user.firstName;
        token.lastName = user.lastName;
        token.pfp = user.pfp;
        token.sessionToken = user.sessionToken;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token) {
        try {          
          const res = await fetch("http://localhost:8080/api/session/validate", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              userId: parseInt(token.id as string),
              sessionToken: token.sessionToken,
            }),
          });
          //check if response is successful before parsing JSON
          if (!res.ok) {
            const errorText = await res.text();
            console.error("Session validation failed with status:", res.status, "body:", errorText);
            throw new Error(`Session validation failed: ${res.status}`);
          }

          const data = await res.json();
          
          if (!data.valid) {
            throw new Error("Session invalid");
          }
          
          session.user.id = token.id as string;
          session.user.pfp = (token.pfp as string) || null;
          session.user.name = token.name as string;
          session.user.email = token.email as string;
          session.user.sessionToken = token.sessionToken as string;
        } catch (error) {
          console.error("Session validation failed:", error);
          // Throw error to invalidate session and force re-authentication
          throw new Error("Session validation failed");
        }
      }
      console.log("Session Info:", session);
      return session;
    },
  },

  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        console.log("Login attempt:", { email: credentials?.email });
        const { email, password } = credentials as LoginCredentials;

        try {
          const res = await fetch("http://localhost:8080/api/login", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email,
              password,
            }),
          });

          const data = await res.json();
          console.log("Backend response data:", data);

          if (res.ok && data?.user?.id) {
            return {
              id: data.user.id.toString(),
              email: data.user.email,
              name: data.user.username,
              username: data.user.username,
              firstName: data.user.firstName,
              lastName: data.user.lastName,
              pfp: data.user.pfp,
              user: data.user,
              message: data.message || "Login successful",
              sessionToken: data.sessionToken,   // NEW
              expiresAt: data.expiresAt,         // optional
            };
          } else {
            console.error("Invalid login response:", data);
            return null;
          }
        } catch (error) {
          console.error("Network error:", error);
          return null;
        }
      },
    }),
  ],

  pages: {
    signIn: "/api/auth/login",
  },

  debug: process.env.NODE_ENV === "development",
});

export { handler as GET, handler as POST };
