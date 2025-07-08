import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

const handler = NextAuth({
  secret: process.env.NEXTAUTH_SECRET,
  
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        // This runs when user signs in. Add custom fields to token
        token.id = user.user.id;
        token.name = user.user.username;
        token.email = user.user.email;
        token.firstName = user.user.firstName;
        token.lastName = user.user.lastName;
        token.image = user.user.pfp || undefined;
      }
      return token;
    },
    async session({ session, token }) {
      // Add custom fields to session
      if (session.user) {
        session.user.id = token.id;
        session.user.image = token.image;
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
        console.log("🔐 Login attempt:", { email: credentials?.email });
        
        try {
          const res = await fetch("http://localhost:8080/api/login", {
            method: "POST",
            headers: { 
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              email: credentials?.email,
              password: credentials?.password,
            }),
          });

          console.log("📡 Backend response status:", res.status);
          console.log("📡 Backend response ok:", res.ok);

          if (!res.ok) {
            const errorText = await res.text();
            console.error("❌ Backend error response:", errorText);
            return null;
          }

          const data = await res.json();
          console.log("✅ Backend response data:", data);
          
          // Check if we have valid user data structure
          if (data && data.user && data.user.id) {
            console.log("✅ Valid user found:", data.user);
            return data;
          } else {
            console.error("❌ Invalid response structure:", data);
            return null;
          }
        } catch (error) {
          console.error("💥 Network error:", error);
          return null;
        }
      },
    }),
  ],

  session: {
    strategy: "jwt",
  },

  pages: {
    signIn: "/api/auth/login", //login page
  },
});

export { handler as GET, handler as POST };
