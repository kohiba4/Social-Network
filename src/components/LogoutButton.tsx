"use client";

import { signOut, useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";

interface LogoutButtonProps {
  className?: string;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  children?: React.ReactNode;
}

export function LogoutButton({ className, variant = "outline", children }: LogoutButtonProps) {
  const { data: session } = useSession();

  const handleLogout = async () => {
    try {
      // First, call the backend logout endpoint to clear the session cookie
      await fetch("http://localhost:8080/api/logout", {
        method: "POST",
        credentials: "include", // Include cookies
      });
    } catch (error) {
      console.error("Error logging out from backend:", error);
      // Continue with NextAuth logout even if backend logout fails
    } finally {
      // Then sign out from NextAuth
      await signOut({
        callbackUrl: "/",
        redirect: true,
      });
    }
  };

  if (!session?.user?.id) {
    return null; // Don't show logout button if user is not logged in
  }

  return (
    <Button onClick={handleLogout} variant={variant} className={className}>
      {children || "Logout"}
    </Button>
  );
}
