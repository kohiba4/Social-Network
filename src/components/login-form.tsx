"use client"

import { useState } from "react"
import type React from "react"
import { useRouter } from "next/navigation"
import { signIn, getSession } from "next-auth/react"
import { EyeIcon, EyeSlashIcon, EnvelopeIcon, LockClosedIcon } from "@heroicons/react/24/outline"

interface LoginFormProps {
  setError: (message: string) => void
  setIsLoading: (loading: boolean) => void
  isLoading: boolean
  error: string
}

export default function LoginForm({ setError, setIsLoading, isLoading, error }: LoginFormProps) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      console.log("Attempting login with:", { email })

      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      })

      console.log("SignIn result:", res)

      if (res?.ok && !res?.error) {
        const session = await getSession()
        console.log("Session after login:", session)

        if (session) {
          router.push("/dashboard")
          router.refresh()
        } else {
          setError("Session creation failed. Please try again.")
        }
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
    <div className="w-full max-w-md mx-auto px-4 sm:px-6 lg:px-8">
      {" "}
      {/* Added mx-auto and responsive padding */}
      <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8">
        {" "}
        {/* Adjusted padding */}
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 sm:mb-8 text-center">Welcome Back</h2>{" "}
        {/* Adjusted text size and added text-center */}
        <form onSubmit={handleLogin} className="space-y-4 sm:space-y-6 text-black">
          {" "}
          {/* Adjusted space-y */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <EnvelopeIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 sm:py-3 border border-gray-300 rounded-lg placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base" // Adjusted padding and text size
              required
            />
          </div>
          <div className="relative text-black">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <LockClosedIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="block w-full pl-10 pr-10 py-2 sm:py-3 border border-gray-300 rounded-lg placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base" // Adjusted padding and text size
              required
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeSlashIcon className="h-5 w-5 text-gray-400 hover:text-gray-600" />
              ) : (
                <EyeIcon className="h-5 w-5 text-gray-400 hover:text-gray-600" />
              )}
            </button>
          </div>
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 text-white py-2 sm:py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-base sm:text-lg" // Adjusted padding and text size
          >
            {isLoading ? "Signing in..." : "Log In"}
          </button>
        </form>
      </div>
    </div>
  )
}
