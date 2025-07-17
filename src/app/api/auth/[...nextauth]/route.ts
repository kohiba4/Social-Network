import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

const handler = NextAuth({
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        // This runs when user signs in. Add custom fields to token
        token.id = user.user.id;
        token.name = user.user.username;
        token.email = user.user.email;
        token.firstName = user.user.firstName;
        token.lastName = user.user.lastName;
        token.pfp = user.user.pfp || null; // Handle profile picture
      }
      return token;
    },
    async session({ session, token }) {
      // Add custom fields to session
      if (session.user) {
        session.user.id = token.id;
        session.user.pfp = (token.pfp as string) || null; // Handle profile picture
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
      async authorize(credentials, req) {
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

        // if (!res.ok) {
        //   throw new Error("Invalid credentials");
        // }

        const user = await res.json();
        if (user) {
          console.log("User Info:", user);
          //how we access the user id, user.user because the user object is nested first user is the user 
          // const and 2nd user is the user object from the api response
          console.log("User Info:", user.user.id);
          return user;
        } else {
          return null;
        }
      },
    }),
  ],

  session: {
    strategy: "jwt",
  },

  pages: {
    signIn: "login", //login page
  },
});

export { handler as GET, handler as POST };
