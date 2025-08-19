import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface User {
    id: string;
    email: string;
    username: string;
    firstName: string;
    lastName: string;
    pfp?: string;
    sessionToken?: string | null;
  }

  interface Session {
    user: {
      id?: string;
      name?: string | null;
      email?: string | null;
      pfp?: string | null;
      sessionToken?: string | null;
    };
  }

  interface User {
    user: {
      id: string;
      username: string;
      email: string;
      firstName: string;
      lastName: string;
      pfp?: string | null; // Optional profile picture field
    };
    message: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    image?: string;
  }
}
