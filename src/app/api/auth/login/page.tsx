"use client";

import { useState } from "react";
import HydrationSafe from "@/components/HydrationSafe";
import LoginForm from "@/components/login-form";
import RegistrationForm from "@/components/registration-form";

export default function LoginPage() {
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  return (
    <HydrationSafe
      fallback={
        <div className="flex h-screen items-center justify-center">
          Loading...
        </div>
      }
    >
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
        {" "}
        {/* Added vertical padding */}
        <div className="flex min-h-[calc(100vh-4rem)] flex-col md:flex-row items-center justify-center gap-8 md:gap-12">
          {" "}
          {/* Adjusted gap */}
          {/* Left Panel - Sign In */}
          <div className="flex-1 flex items-center justify-center w-full">
            {" "}
            {/* Ensured full width on smaller screens */}
            <LoginForm
              setError={setError}
              setIsLoading={setIsLoading}
              isLoading={isLoading}
              error={error}
            />
          </div>
          {/* Right Panel - Sign Up */}
          <div className="flex-1 flex items-center justify-center w-full">
            {" "}
            {/* Ensured full width on smaller screens */}
            <RegistrationForm
              setError={setError}
              setIsLoading={setIsLoading}
              isLoading={isLoading}
              error={error}
            />
          </div>
        </div>
      </div>
    </HydrationSafe>
  );
}
