import "next-auth";
import { JWT } from "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id?: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }

  interface User {
    user: {
      id: string;
      username: string;
      email: string;
      firstName: string;
      lastName: string;
      pfp?: string;
      avatar?: string;
    };
    message: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    image?: string;
  }
}
