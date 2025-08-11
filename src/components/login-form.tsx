"use client"

import { useState } from "react"
import type React from "react"
import { signIn } from "next-auth/react"
import { EyeIcon, EyeSlashIcon, EnvelopeIcon, LockClosedIcon } from "@heroicons/react/24/outline"

interface LoginFormProps {
  setError: (message: string) => void
  setIsLoading: (loading: boolean) => void
  isLoading: boolean
  error: string
  onSwitchToRegister?: () => void
}

export default function LoginForm({ setError, setIsLoading, isLoading, error, onSwitchToRegister }: LoginFormProps) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)

  // Character limits
  const EMAIL_LIMIT = 50
  const PASSWORD_LIMIT = 128

  // Character counts and validation
  const emailCharCount = email.length
  const passwordCharCount = password.length

  const isEmailOverLimit = emailCharCount > EMAIL_LIMIT
  const isPasswordOverLimit = passwordCharCount > PASSWORD_LIMIT

  const emailCharsRemaining = EMAIL_LIMIT - emailCharCount
  const passwordCharsRemaining = PASSWORD_LIMIT - passwordCharCount

  const renderCharacterIndicator = (
    currentCount: number,
    limit: number,
    isOverLimit: boolean,
    charsRemaining: number,
    showProgressBar = true,
  ) => {
    if (currentCount === 0) return null

    return (
      <div className="flex justify-between items-center mt-1 text-xs">
        <div
          className={`font-medium ${isOverLimit ? "text-red-500" : charsRemaining <= 10 ? "text-yellow-500" : "text-gray-500"
            }`}
        >
          {currentCount} / {limit} characters
          {charsRemaining < 0 && <span className="ml-1 font-semibold">({Math.abs(charsRemaining)} over limit)</span>}
        </div>
        {showProgressBar && (
          <div className="flex-1 max-w-16 ml-2">
            <div className="w-full bg-gray-200 rounded-full h-1">
              <div
                className={`h-1 rounded-full transition-all duration-200 ${isOverLimit ? "bg-red-500" : charsRemaining <= 10 ? "bg-yellow-500" : "bg-blue-500"
                  }`}
                style={{
                  width: `${Math.min((currentCount / limit) * 100, 100)}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>
    )
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    // Check for character limit violations
    if (isEmailOverLimit) {
      setError(`Email exceeds character limit. Please reduce by ${Math.abs(emailCharsRemaining)} characters.`)
      setIsLoading(false)
      return
    }

    if (isPasswordOverLimit) {
      setError(`Password exceeds character limit. Please reduce by ${Math.abs(passwordCharsRemaining)} characters.`)
      setIsLoading(false)
      return
    }

    try {
      console.log("Attempting login with:", { email })

      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      })

      console.log("SignIn result:", res)

      if (res?.ok && !res?.error) {
        console.log("Login successful, redirecting to dashboard...")

        // Use window.location.href for a hard redirect to ensure proper page load
        window.location.href = "/dashboard"
      } else {
        setError(res?.error || "Invalid credentials. Please check your email and password.")
      }
    } catch (err) {
      console.error("Login error:", err)
      setError("An unexpected error occurred. Please try again later.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="w-full max-w-xs sm:max-w-md lg:max-w-lg xl:max-w-xl 2xl:max-w-2xl mx-auto px-2 sm:px-4 lg:px-6">
      <div className="bg-white rounded-2xl shadow-xl p-4 sm:p-6 md:p-8 lg:p-10">
        <div className="text-center mb-4 sm:mb-6 lg:mb-8">
          <h2 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-gray-900 mb-2">Welcome Back</h2>
          <p className="text-xs sm:text-sm md:text-base text-gray-600">Sign in to your account</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4 sm:space-y-5 lg:space-y-6 text-black">
          <div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <EnvelopeIcon className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 text-gray-400" />
              </div>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={50}
                className={`block w-full pl-10 sm:pl-11 lg:pl-12 pr-3 py-3 sm:py-3.5 lg:py-4 border rounded-lg placeholder-gray-500 focus:outline-none focus:ring-2 text-sm sm:text-base lg:text-lg transition-colors ${isEmailOverLimit
                    ? "border-red-500 focus:ring-red-400 focus:border-red-500"
                    : "border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                  }`}
                required
              />
            </div>
          </div>

          <div>
            <div className="relative text-black">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <LockClosedIcon className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 text-gray-400" />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                maxLength={128}
                className={`block w-full pl-10 sm:pl-11 lg:pl-12 pr-12 sm:pr-13 lg:pr-14 py-3 sm:py-3.5 lg:py-4 border rounded-lg placeholder-gray-500 focus:outline-none focus:ring-2 text-sm sm:text-base lg:text-lg transition-colors ${isPasswordOverLimit
                    ? "border-red-500 focus:ring-red-400 focus:border-red-500"
                    : "border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                  }`}
                required
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeSlashIcon className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 text-gray-400 hover:text-gray-600 transition-colors" />
                ) : (
                  <EyeIcon className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 text-gray-400 hover:text-gray-600 transition-colors" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 sm:p-4">
              <p className="text-sm sm:text-base text-red-600">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || isEmailOverLimit || isPasswordOverLimit}
            className={`w-full py-3 sm:py-3.5 lg:py-4 px-4 rounded-lg font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition duration-200 text-sm sm:text-base lg:text-lg ${isLoading || isEmailOverLimit || isPasswordOverLimit
                ? "bg-gray-400 cursor-not-allowed text-gray-200"
                : "bg-blue-600 text-white hover:bg-blue-700 transform hover:scale-[1.02]"
              }`}
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-b-2 border-white mr-2"></div>
                Signing in...
              </div>
            ) : (
              "Sign In"
            )}
          </button>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">or</span>
            </div>
          </div>

          {/* Switch to Register Button */}
          <div className="text-center space-y-3">
            <p className="text-xs sm:text-sm md:text-base text-gray-600">Don&apos;t have an account?</p>
            <button
              type="button"
              onClick={onSwitchToRegister}
              className="w-full py-3 sm:py-3.5 lg:py-4 px-4 border-2 border-blue-600 text-blue-600 rounded-lg font-medium hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 text-sm sm:text-base lg:text-lg transform hover:scale-[1.02]"
            >
              Create New Account
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
