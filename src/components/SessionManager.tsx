"use client";

import { useSession, signOut } from "next-auth/react";
import { useEffect, useCallback } from "react";

export function SessionManager({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();

  const validateBackendSession = useCallback(async () => {
    if (!session?.user?.id) return;
    
    try {
      // Use the session_id cookie that's set by your backend
      const response = await fetch("http://localhost:8080/api/validate-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include", // Include cookies
      });
      
      if (!response.ok) {
        console.log("Backend session expired, logging out...");
        await signOut({
          callbackUrl: "/",
          redirect: true,
        });
      }
    } catch (error) {
      console.error("Session validation error:", error);
    }
  }, [session?.user?.id]);

  useEffect(() => {
    if (status === "authenticated" && session?.user?.id) {
      // Check session immediately on load
      validateBackendSession();
      
      // Set up periodic validation every 10 minutes
      const interval = setInterval(validateBackendSession, 10 * 60 * 1000);
      
      return () => clearInterval(interval);
    }
  }, [status, session?.user?.id, validateBackendSession]);

  return <>{children}</>;
}
