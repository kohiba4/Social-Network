import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { LoginCredentials } from "@/types/user";

const handler = NextAuth({
  secret: process.env.NEXTAUTH_SECRET,

  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, 
  },

  jwt: {
    maxAge: 24 * 60 * 60, 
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
        token.backendSessionToken = user.backendSessionToken;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user && token) {
        session.user.id = token.id as string;
        session.user.pfp = (token.pfp as string) || null;
        session.user.name = token.name as string;
        session.user.email = token.email as string;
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

          if (res.ok && data && data.user && data.user.id) {
            console.log("Valid user found:", data.user);
            
            const setCookieHeader = res.headers.get('set-cookie');
            let backendSessionToken = null;
            if (setCookieHeader) {
              const sessionMatch = setCookieHeader.match(/session_id=([^;]+)/);
              if (sessionMatch) {
                backendSessionToken = sessionMatch[1];
              }
            }

            return {
              id: data.user.id.toString(),
              email: data.user.email,
              username: data.user.username,
              firstName: data.user.firstName,
              lastName: data.user.lastName,
              pfp: data.user.pfp,
              backendSessionToken: backendSessionToken || undefined,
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
