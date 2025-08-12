"use client"

import { useState } from "react"
import type React from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { signIn } from "next-auth/react"
import { EyeIcon, EyeSlashIcon, EnvelopeIcon, LockClosedIcon, CameraIcon, CheckIcon } from "@heroicons/react/24/outline"

interface RegistrationFormProps {
  setError: (message: string) => void
  setIsLoading: (loading: boolean) => void
  isLoading: boolean
  error: string
  onSwitchToLogin?: () => void
}

export default function RegistrationForm({
  setError,
  setIsLoading,
  isLoading,
  error,
  onSwitchToLogin,
}: RegistrationFormProps) {
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [emailReg, setEmailReg] = useState("")
  const [passwordReg, setPasswordReg] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [dobMonth, setDobMonth] = useState("")
  const [dobDay, setDobDay] = useState("")
  const [dobYear, setDobYear] = useState("")
  const [username, setUsername] = useState("")
  const [about, setAbout] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [profilePreview, setProfilePreview] = useState<string | null>(null)
  const [showRegPassword, setShowRegPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const router = useRouter()

  // Character limits
  const FIRST_NAME_LIMIT = 30
  const LAST_NAME_LIMIT = 30
  const USERNAME_LIMIT = 30
  const ABOUT_LIMIT = 500
  const PASSWORD_LIMIT = 128

  // Character counts and validation
  const firstNameCharCount = firstName.length
  const lastNameCharCount = lastName.length
  const usernameCharCount = username.length
  const aboutCharCount = about.length
  const passwordCharCount = passwordReg.length

  // Check if fields are effectively empty (only whitespace)
  const isFirstNameEmpty = firstName.trim().length === 0
  const isLastNameEmpty = lastName.trim().length === 0
  
  // Check if names contain numbers
  const hasFirstNameNumbers = /\d/.test(firstName)
  const hasLastNameNumbers = /\d/.test(lastName)

  const isFirstNameOverLimit = firstNameCharCount > FIRST_NAME_LIMIT
  const isLastNameOverLimit = lastNameCharCount > LAST_NAME_LIMIT
  const isUsernameOverLimit = usernameCharCount > USERNAME_LIMIT
  const isAboutOverLimit = aboutCharCount > ABOUT_LIMIT
  const isPasswordOverLimit = passwordCharCount > PASSWORD_LIMIT

  const firstNameCharsRemaining = FIRST_NAME_LIMIT - firstNameCharCount
  const lastNameCharsRemaining = LAST_NAME_LIMIT - lastNameCharCount
  const usernameCharsRemaining = USERNAME_LIMIT - usernameCharCount
  const aboutCharsRemaining = ABOUT_LIMIT - aboutCharCount
  const passwordCharsRemaining = PASSWORD_LIMIT - passwordCharCount

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setSelectedFile(file)
      const previewUrl = URL.createObjectURL(file)
      setProfilePreview(previewUrl)
    }
  }

  const getPasswordStrength = (password: string) => {
    let strength = 0
    if (password.length >= 8) strength += 25
    if (/[A-Z]/.test(password)) strength += 25
    if (/[0-9]/.test(password)) strength += 25
    if (/[^A-Za-z0-9]/.test(password)) strength += 25
    return strength
  }

  const getPasswordStrengthText = (strength: number) => {
    if (strength < 25) return "Weak"
    if (strength < 50) return "Fair"
    if (strength < 75) return "Good"
    return "Strong"
  }

  const getPasswordStrengthColor = (strength: number) => {
    if (strength < 25) return "bg-red-500"
    if (strength < 50) return "bg-yellow-500"
    if (strength < 75) return "bg-blue-500"
    return "bg-green-500"
  }

  const passwordStrength = getPasswordStrength(passwordReg)

  const renderCharacterIndicator = (
    currentCount: number,
    limit: number,
    isOverLimit: boolean,
    charsRemaining: number,
    showProgressBar = true,
  ) => {
    if (currentCount === 0) return null

    return (
      <div className="flex justify-between items-center mt-1 text-xs sm:text-sm">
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

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    // Trim whitespace and check for empty fields
    const trimmedFirstName = firstName.trim()
    const trimmedLastName = lastName.trim()

    if (!trimmedFirstName || !trimmedLastName) {
      if (!trimmedFirstName && !trimmedLastName) {
        setError("First name and last name are required")
      } else if (!trimmedFirstName) {
        setError("First name is required")
      } else if (!trimmedLastName) {
        setError("Last name is required")
      }
      setIsLoading(false)
      return
    }

    // Check if names contain numbers
    if (hasFirstNameNumbers || hasLastNameNumbers) {
      if (hasFirstNameNumbers && hasLastNameNumbers) {
        setError("First name and last name cannot contain numbers")
      } else if (hasFirstNameNumbers) {
        setError("First name cannot contain numbers")
      } else if (hasLastNameNumbers) {
        setError("Last name cannot contain numbers")
      }
      setIsLoading(false)
      return
    }

    if (!dobMonth || !dobDay || !dobYear || !emailReg || !passwordReg || !confirmPassword) {
      setError("All required fields must be filled")
      setIsLoading(false)
      return
    }

    // Check for character limit violations
    if (isFirstNameOverLimit) {
      setError(`First name exceeds character limit. Please reduce by ${Math.abs(firstNameCharsRemaining)} characters.`)
      setIsLoading(false)
      return
    }

    if (isLastNameOverLimit) {
      setError(`Last name exceeds character limit. Please reduce by ${Math.abs(lastNameCharsRemaining)} characters.`)
      setIsLoading(false)
      return
    }

    if (isUsernameOverLimit) {
      setError(`Username exceeds character limit. Please reduce by ${Math.abs(usernameCharsRemaining)} characters.`)
      setIsLoading(false)
      return
    }

    if (isAboutOverLimit) {
      setError(`About section exceeds character limit. Please reduce by ${Math.abs(aboutCharsRemaining)} characters.`)
      setIsLoading(false)
      return
    }

    if (isPasswordOverLimit) {
      setError(`Password exceeds character limit. Please reduce by ${Math.abs(passwordCharsRemaining)} characters.`)
      setIsLoading(false)
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(emailReg)) {
      setError("Please enter a valid email address")
      setIsLoading(false)
      return
    }

    if (passwordReg !== confirmPassword) {
      setError("Passwords do not match")
      setIsLoading(false)
      return
    }

    const dateOfBirth = `${dobYear}-${dobMonth.padStart(2, "0")}-${dobDay.padStart(2, "0")}`

    const formData = new FormData()
    formData.append("username", username || `${trimmedFirstName.toLowerCase()}${trimmedLastName.toLowerCase()}`)
    formData.append("firstName", trimmedFirstName)
    formData.append("lastName", trimmedLastName)
    formData.append("gender", "")
    formData.append("dob", dateOfBirth)
    formData.append("about", about)
    formData.append("email", emailReg)
    formData.append("password", passwordReg)

    if (selectedFile) {
      formData.append("profileImage", selectedFile)
    }

    try {
      const res = await fetch("http://localhost:8080/api/register", {
        method: "POST",
        body: formData,
      })

      if (res.ok) {
        const loginRes = await signIn("credentials", {
          email: emailReg,
          password: passwordReg,
          redirect: false,
        })

        if (loginRes?.ok) {
          router.push("/dashboard")
        } else {
          setError("Registration successful, but login failed. Please try logging in manually.")
        }
      } else {
        const data = await res.json()
        setError(data.message || "Registration failed")
      }
    } catch {
      setError("Failed to connect to the server. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 100 }, (_, i) => currentYear - 18 - i)
  const months = [
    { value: "1", label: "January" },
    { value: "2", label: "February" },
    { value: "3", label: "March" },
    { value: "4", label: "April" },
    { value: "5", label: "May" },
    { value: "6", label: "June" },
    { value: "7", label: "July" },
    { value: "8", label: "August" },
    { value: "9", label: "September" },
    { value: "10", label: "October" },
    { value: "11", label: "November" },
    { value: "12", label: "December" },
  ]
  const days = Array.from({ length: 31 }, (_, i) => i + 1)

  return (
    <div className="w-full max-w-xs sm:max-w-md lg:max-w-lg xl:max-w-xl 2xl:max-w-2xl mx-auto px-2 sm:px-4 lg:px-6">
      <div className="bg-white rounded-2xl shadow-xl p-4 sm:p-6 md:p-8 lg:p-10">
        <div className="text-center mb-4 sm:mb-6 lg:mb-8">
          <h2 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-gray-900 mb-2">Create Account</h2>
          <p className="text-xs sm:text-sm md:text-base text-gray-600">Join our community today</p>
        </div>
        <form onSubmit={handleRegister} className="space-y-4 sm:space-y-5 lg:space-y-6">
          <div className="flex justify-center mb-4 sm:mb-6">
            <div className="relative">
              <div className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 bg-gray-500 rounded-full flex items-center justify-center overflow-hidden border-2 sm:border-3 lg:border-4 border-blue-100">
                {profilePreview ? (
                  <Image
                    src={profilePreview || "/placeholder.svg"}
                    alt="Profile preview"
                    fill
                    className="object-cover rounded-full"
                  />
                ) : (
                  <CameraIcon className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-gray-100" />
                )}
              </div>
              <label className="absolute bottom-0 right-0 bg-blue-600 rounded-full p-1.5 sm:p-2 lg:p-2.5 cursor-pointer hover:bg-blue-700 transition-colors">
                <CameraIcon className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 text-white" />
                <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 lg:gap-5 text-black">
            <div>
              <input
                type="text"
                placeholder="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                maxLength={30}
                className={`block w-full px-3 py-3 sm:py-3.5 lg:py-4 border rounded-lg placeholder-gray-500 focus:outline-none focus:ring-2 focus:border-blue-500 text-sm sm:text-base lg:text-lg transition-colors ${isFirstNameOverLimit || (firstName && isFirstNameEmpty) || hasFirstNameNumbers ? "border-red-500 focus:ring-red-400" : "border-gray-300 focus:ring-blue-500"
                  }`}
                required
              />
              {renderCharacterIndicator(
                firstNameCharCount,
                FIRST_NAME_LIMIT,
                isFirstNameOverLimit,
                firstNameCharsRemaining,
              )}
              {firstName && isFirstNameEmpty && (
                <p className="text-red-500 text-xs mt-1">First name cannot be empty or contain only spaces</p>
              )}
              {hasFirstNameNumbers && (
                <p className="text-red-500 text-xs mt-1">First name cannot contain numbers</p>
              )}
            </div>
            <div>
              <input
                type="text"
                placeholder="Last Name"
                value={lastName}
                maxLength={30}
                onChange={(e) => setLastName(e.target.value)}
                className={`block w-full px-3 py-3 sm:py-3.5 lg:py-4 border rounded-lg placeholder-gray-500 focus:outline-none focus:ring-2 focus:border-blue-500 text-sm sm:text-base lg:text-lg transition-colors ${isLastNameOverLimit || (lastName && isLastNameEmpty) || hasLastNameNumbers ? "border-red-500 focus:ring-red-400" : "border-gray-300 focus:ring-blue-500"
                  }`}
                required
              />
              {renderCharacterIndicator(
                lastNameCharCount,
                LAST_NAME_LIMIT,
                isLastNameOverLimit,
                lastNameCharsRemaining,
              )}
              {lastName && isLastNameEmpty && (
                <p className="text-red-500 text-xs mt-1">Last name cannot be empty or contain only spaces</p>
              )}
              {hasLastNameNumbers && (
                <p className="text-red-500 text-xs mt-1">Last name cannot contain numbers</p>
              )}
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <EnvelopeIcon className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 text-gray-400" />
            </div>
            <input
              type="email"
              placeholder="Enter your email"
              value={emailReg}
              onChange={(e) => setEmailReg(e.target.value)}
              maxLength={50}
              className="text-black block w-full pl-10 sm:pl-11 lg:pl-12 pr-12 sm:pr-13 lg:pr-14 py-3 sm:py-3.5 lg:py-4 border border-gray-300 rounded-lg placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base lg:text-lg transition-colors"
              required
            />
            {emailReg && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailReg) && (
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                <CheckIcon className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 text-green-500" />
              </div>
            )}
          </div>

          <div className="relative text-black">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <LockClosedIcon className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 text-gray-400" />
            </div>
            <input
              type={showRegPassword ? "text" : "password"}
              placeholder="Create a password"
              value={passwordReg}
              maxLength={128}
              onChange={(e) => setPasswordReg(e.target.value)}
              className={`block w-full pl-10 sm:pl-11 lg:pl-12 pr-12 sm:pr-13 lg:pr-14 py-3 sm:py-3.5 lg:py-4 border rounded-lg placeholder-gray-500 focus:outline-none focus:ring-2 text-sm sm:text-base lg:text-lg transition-colors ${isPasswordOverLimit
                  ? "border-red-500 focus:ring-red-400 focus:border-red-500"
                  : "border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                }`}
              required
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              onClick={() => setShowRegPassword(!showRegPassword)}
            >
              {showRegPassword ? (
                <EyeSlashIcon className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 text-gray-400 hover:text-gray-600 transition-colors" />
              ) : (
                <EyeIcon className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 text-gray-400 hover:text-gray-600 transition-colors" />
              )}
            </button>
            {renderCharacterIndicator(
              passwordCharCount,
              PASSWORD_LIMIT,
              isPasswordOverLimit,
              passwordCharsRemaining,
              false,
            )}
          </div>

          <div className="relative text-black">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <LockClosedIcon className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 text-gray-400" />
            </div>
            <input
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm Password"
              value={confirmPassword}
              maxLength={128}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="block w-full pl-10 sm:pl-11 lg:pl-12 pr-12 sm:pr-13 lg:pr-14 py-3 sm:py-3.5 lg:py-4 border border-gray-300 rounded-lg placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base lg:text-lg transition-colors"
              required
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? (
                <EyeSlashIcon className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 text-gray-400 hover:text-gray-600 transition-colors" />
              ) : (
                <EyeIcon className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 text-gray-400 hover:text-gray-600 transition-colors" />
              )}
            </button>
          </div>

          {passwordReg && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs sm:text-sm lg:text-base">
                <span className="text-gray-600">Password strength:</span>
                <span
                  className={`font-medium ${passwordStrength >= 75
                      ? "text-green-600"
                      : passwordStrength >= 50
                        ? "text-blue-600"
                        : passwordStrength >= 25
                          ? "text-yellow-600"
                          : "text-red-600"
                    }`}
                >
                  {getPasswordStrengthText(passwordStrength)}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1.5 sm:h-2">
                <div
                  className={`h-1.5 sm:h-2 rounded-full transition-all duration-300 ${getPasswordStrengthColor(
                    passwordStrength,
                  )}`}
                  style={{ width: `${passwordStrength}%` }}
                ></div>
              </div>
            </div>
          )}

          <div className="space-y-2 text-black">
            <label className="block text-xs sm:text-sm lg:text-base font-medium text-gray-700">Date of Birth</label>
            <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:gap-4">
              <select
                value={dobMonth}
                onChange={(e) => setDobMonth(e.target.value)}
                className="block w-full px-2 sm:px-3 py-3 sm:py-3.5 lg:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base lg:text-lg transition-colors"
                required
              >
                <option value="">Month</option>
                {months.map((month) => (
                  <option key={month.value} value={month.value}>
                    {month.label}
                  </option>
                ))}
              </select>
              <select
                value={dobDay}
                onChange={(e) => setDobDay(e.target.value)}
                className="block w-full px-2 sm:px-3 py-3 sm:py-3.5 lg:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base lg:text-lg transition-colors"
                required
              >
                <option value="">Day</option>
                {days.map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
              <select
                value={dobYear}
                onChange={(e) => setDobYear(e.target.value)}
                className="block w-full px-2 sm:px-3 py-3 sm:py-3.5 lg:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base lg:text-lg transition-colors"
                required
              >
                <option value="">Year</option>
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <input
              type="text"
              placeholder="Choose a nickname (optional)"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              maxLength={30}
              className={`text-black block w-full px-3 py-3 sm:py-3.5 lg:py-4 border rounded-lg placeholder-gray-500 focus:outline-none focus:ring-2 text-sm sm:text-base lg:text-lg transition-colors ${isUsernameOverLimit
                  ? "border-red-500 focus:ring-red-400 focus:border-red-500"
                  : "border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                }`}
            />
            {renderCharacterIndicator(usernameCharCount, USERNAME_LIMIT, isUsernameOverLimit, usernameCharsRemaining)}
          </div>

          <div>
            <textarea
              rows={3}
              placeholder="Tell us about yourself (optional)"
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              maxLength={500}
              className={`text-black block w-full px-3 py-3 sm:py-3.5 lg:py-4 border rounded-lg placeholder-gray-500 focus:outline-none focus:ring-2 resize-none text-sm sm:text-base lg:text-lg transition-colors ${isAboutOverLimit
                  ? "border-red-500 focus:ring-red-400 focus:border-red-500"
                  : "border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                }`}
            />
            {renderCharacterIndicator(aboutCharCount, ABOUT_LIMIT, isAboutOverLimit, aboutCharsRemaining)}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 sm:p-4">
              <p className="text-sm sm:text-base text-red-600">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={
              isLoading ||
              isFirstNameEmpty ||
              isLastNameEmpty ||
              hasFirstNameNumbers ||
              hasLastNameNumbers ||
              isFirstNameOverLimit ||
              isLastNameOverLimit ||
              isUsernameOverLimit ||
              isAboutOverLimit ||
              isPasswordOverLimit
            }
            className={`w-full py-3 sm:py-3.5 lg:py-4 px-4 rounded-lg font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition duration-200 text-sm sm:text-base lg:text-lg ${isLoading ||
                isFirstNameEmpty ||
                isLastNameEmpty ||
                hasFirstNameNumbers ||
                hasLastNameNumbers ||
                isFirstNameOverLimit ||
                isLastNameOverLimit ||
                isUsernameOverLimit ||
                isAboutOverLimit ||
                isPasswordOverLimit
                ? "bg-gray-400 cursor-not-allowed text-gray-200"
                : "bg-blue-600 text-white hover:bg-blue-700 transform hover:scale-[1.02]"
              }`}
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-b-2 border-white mr-2"></div>
                Creating Account...
              </div>
            ) : (
              "Create Account"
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

          {/* Switch to Login Button */}
          <div className="text-center space-y-3">
            <p className="text-xs sm:text-sm md:text-base text-gray-600">Already have an account?</p>
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="w-full py-3 sm:py-3.5 lg:py-4 px-4 border-2 border-blue-600 text-blue-600 rounded-lg font-medium hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 text-sm sm:text-base lg:text-lg transform hover:scale-[1.02]"
            >
              Sign In to Existing Account
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
