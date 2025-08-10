"use client";

import { useSession, signOut } from "next-auth/react";
import { useEffect, useRef } from "react";

export function useSessionValidation() {
  const { data: session } = useSession();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastValidationRef = useRef<number>(0);
  
  useEffect(() => {
    // Validate session with backend every 5 minutes
    const validateSession = async () => {
      if (!session?.user?.id) return;
      
      try {
        const response = await fetch("/api/validate-backend-session", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ userId: session.user.id }),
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
        // On network errors, we might want to be more lenient
        // and not immediately log out the user
      }
    };

    if (session?.user?.id) {
      // Validate immediately if it's been more than 5 minutes since last check
      const now = Date.now();
      if (now - lastValidationRef.current > 5 * 60 * 1000) {
        validateSession();
        lastValidationRef.current = now;
      }
      
      // Set up periodic validation every 5 minutes
      intervalRef.current = setInterval(() => {
        validateSession();
        lastValidationRef.current = Date.now();
      }, 5 * 60 * 1000);
      
      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [session?.user?.id]);

  return {};
}
