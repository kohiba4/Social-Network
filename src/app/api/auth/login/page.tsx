"use client"

import { useState } from "react"
import HydrationSafe from "@/components/HydrationSafe"
import LoginForm from "@/components/login-form"
import RegistrationForm from "@/components/registration-form"

export default function LoginPage() {
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isLoginMode, setIsLoginMode] = useState(true)

  const switchToRegister = () => {
    setIsLoginMode(false)
    setError("")
  }

  const switchToLogin = () => {
    setIsLoginMode(true)
    setError("")
  }

  return (
    <HydrationSafe
      fallback={
        <div className="flex h-screen items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      }
    >
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center py-8 px-3 sm:px-4 lg:px-8">
        <div className="w-full max-w-xs sm:max-w-md lg:max-w-lg xl:max-w-xl 2xl:max-w-2xl space-y-6 sm:space-y-8">
          {/* Header */}
          <div className="text-center px-2">
            <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">Social Network</h1>
            <p className="text-xs sm:text-sm md:text-base text-gray-600">Connect with friends and share your moments</p>
          </div>

          <div className="flex bg-gray-100 p-1 rounded-xl shadow-inner mx-2 sm:mx-0">
            <button
              onClick={switchToLogin}
              className={`flex-1 py-3 sm:py-2.5 px-3 sm:px-4 text-sm sm:text-base font-medium rounded-lg transition-all duration-200 ${isLoginMode ? "bg-white text-blue-600 shadow-md" : "text-gray-500 hover:text-gray-700"
                }`}
            >
              Sign In
            </button>
            <button
              onClick={switchToRegister}
              className={`flex-1 py-3 sm:py-2.5 px-3 sm:px-4 text-sm sm:text-base font-medium rounded-lg transition-all duration-200 ${!isLoginMode ? "bg-white text-blue-600 shadow-md" : "text-gray-500 hover:text-gray-700"
                }`}
            >
              Sign Up
            </button>
          </div>

          {/* Form Container with Animation */}
          <div className="relative min-h-fit">
            {isLoginMode ? (
              <div className="transition-all duration-500 transform opacity-100 translate-x-0">
                <LoginForm
                  setError={setError}
                  setIsLoading={setIsLoading}
                  isLoading={isLoading}
                  error={error}
                  onSwitchToRegister={switchToRegister}
                />
              </div>
            ) : (
              <div className="transition-all duration-500 transform opacity-100 translate-x-0">
                <RegistrationForm
                  setError={setError}
                  setIsLoading={setIsLoading}
                  isLoading={isLoading}
                  error={error}
                  onSwitchToLogin={switchToLogin}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </HydrationSafe>
  )
}
