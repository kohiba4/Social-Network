"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Hook to automatically redirect to login page if session is invalid
 * Use this in protected pages/components
 */
export function useAuthGuard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return; // Still loading
    
    if (status === "unauthenticated" || !session?.user?.id) {
      router.push("api/auth/login");
    }
  }, [session, status, router]);

  return {
    isAuthenticated: status === "authenticated" && !!session?.user?.id,
    isLoading: status === "loading",
    user: session?.user,
  };
}

/**
 * Hook to check session validity with backend
 * Returns a function you can call to manually validate
 */
export function useSessionValidation() {
  const validateSession = async (): Promise<boolean> => {
    try {
      const response = await fetch("http://localhost:8080/api/validate-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      });
      
      if (!response.ok) {
        return false;
      }
      
      const data = await response.json();
      return data.valid === true;
    } catch (error) {
      console.error("Session validation error:", error);
      return false;
    }
  };

  return { validateSession };
}
