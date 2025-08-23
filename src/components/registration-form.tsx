"use client"

import { useState, useEffect, useRef } from "react"
import type React from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { signIn } from "next-auth/react"
import { EyeIcon, EyeSlashIcon, EnvelopeIcon, LockClosedIcon, CameraIcon } from "@heroicons/react/24/outline"
import { RegFormSchemaWithStrongPassword, getPasswordStrength, ProfileImageSchema } from "@/lib/rules"
import { z } from "zod"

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
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [hasFileSelected, setHasFileSelected] = useState(false)
  const [imageError, setImageError] = useState("")
  const router = useRouter()

  // Character limits (matching Zod schema)
  const FIRST_NAME_LIMIT = 30
  const LAST_NAME_LIMIT = 30
  const USERNAME_LIMIT = 30
  const ABOUT_LIMIT = 500
  const PASSWORD_LIMIT = 128

  // Character counts
  const firstNameCharCount = firstName.length
  const lastNameCharCount = lastName.length
  const usernameCharCount = username.length
  const aboutCharCount = about.length

  const isFirstNameOverLimit = firstNameCharCount > FIRST_NAME_LIMIT
  const isLastNameOverLimit = lastNameCharCount > LAST_NAME_LIMIT
  const isUsernameOverLimit = usernameCharCount > USERNAME_LIMIT
  const isAboutOverLimit = aboutCharCount > ABOUT_LIMIT

  const firstNameCharsRemaining = FIRST_NAME_LIMIT - firstNameCharCount
  const lastNameCharsRemaining = LAST_NAME_LIMIT - lastNameCharCount
  const usernameCharsRemaining = USERNAME_LIMIT - usernameCharCount
  const aboutCharsRemaining = ABOUT_LIMIT - aboutCharCount

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setHasFileSelected(true)

      // Validate the image file using ProfileImageSchema
      try {
        ProfileImageSchema.parse(file)
        setSelectedFile(file)
        setImageError("")

        // Clean up previous preview URL to prevent memory leaks
        if (profilePreview) {
          URL.revokeObjectURL(profilePreview)
        }

        const previewUrl = URL.createObjectURL(file)
        setProfilePreview(previewUrl)
      } catch (error) {
        if (error instanceof z.ZodError) {
          const errorMessage = error.issues[0]?.message || "Invalid file"
          setImageError(errorMessage)

          // Clear the valid file state but keep tracking that a file was selected
          setSelectedFile(null)
          if (profilePreview) {
            URL.revokeObjectURL(profilePreview)
          }
          setProfilePreview(null)
        }
      }
    } else {
      // Handle case where file selection is cancelled
      setHasFileSelected(false)
      setSelectedFile(null)
      if (profilePreview) {
        URL.revokeObjectURL(profilePreview)
      }
      setProfilePreview(null)
      setImageError("")
    }
  }

  const fileInputRef = useRef<HTMLInputElement>(null)

  // Add this function to handle removing the image
  const handleRemoveImage = () => {
    setSelectedFile(null)
    setHasFileSelected(false)
    if (profilePreview) {
      URL.revokeObjectURL(profilePreview)
    }
    setProfilePreview(null)
    setImageError("")

    // Clear the file input
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }


  useEffect(() => {
    return () => {
      // Cleanup preview URL on unmount to prevent memory leaks
      if (profilePreview) {
        URL.revokeObjectURL(profilePreview)
      }
    }
  }, [profilePreview])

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

  // Helper function to get field-specific error
  const getFieldError = (fieldName: string) => {
    return fieldErrors[fieldName] || ""
  }

  // Helper function to check if field has error
  const hasFieldError = (fieldName: string) => {
    return !!fieldErrors[fieldName]
  }

  // Helper function to clear field-specific error when user starts typing
  const clearFieldError = (fieldName: string) => {
    if (fieldErrors[fieldName]) {
      setFieldErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[fieldName]
        return newErrors
      })
    }
  }

  // Real-time validation function
  const validateField = (fieldName: string, value: string, allData?: Partial<Record<string, string>>) => {
    try {
      // Create a partial validation object
      const dataToValidate = {
        firstName,
        lastName,
        emailReg,
        passwordReg,
        confirmPassword,
        dobMonth,
        dobDay,
        dobYear,
        username: username || "",
        about: about || "",
        ...allData,
        [fieldName]: value,
      }

      // Validate the entire form to catch cross-field validations
      RegFormSchemaWithStrongPassword.parse(dataToValidate)

      // If validation passes, clear the error for this field
      clearFieldError(fieldName)
    } catch (error) {
      if (error instanceof z.ZodError) {
        // Find error for this specific field
        const fieldError = error.issues.find(issue =>
          issue.path.includes(fieldName)
        )

        if (fieldError) {
          setFieldErrors(prev => ({
            ...prev,
            [fieldName]: fieldError.message
          }))
        } else {
          // If no error for this field, clear it
          clearFieldError(fieldName)
        }
      }
    }
  }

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
    setFieldErrors({})
    setImageError("")
    setIsLoading(true)

    // Prepare form data for validation
    const formData = {
      firstName,
      lastName,
      emailReg,
      passwordReg,
      confirmPassword,
      dobMonth,
      dobDay,
      dobYear,
      username: username || "",
      about: about || "",
    }

    try {
      // Validate form data with Zod schema
      const validatedData = RegFormSchemaWithStrongPassword.parse(formData)

      // Validate image file separately if present
      if (selectedFile) {
        try {
          ProfileImageSchema.parse(selectedFile)
        } catch (error) {
          if (error instanceof z.ZodError) {
            setImageError(error.issues[0]?.message || "Invalid image file")
            setIsLoading(false)
            return
          }
        }
      }

      // If validation passes, proceed with registration
      const dateOfBirth = `${validatedData.dobYear}-${validatedData.dobMonth.padStart(2, "0")}-${validatedData.dobDay.padStart(2, "0")}`

      const registrationFormData = new FormData()
      registrationFormData.append("username", validatedData.username || "")
      registrationFormData.append("firstName", validatedData.firstName)
      registrationFormData.append("lastName", validatedData.lastName)
      registrationFormData.append("gender", "")
      registrationFormData.append("dob", dateOfBirth)
      registrationFormData.append("about", validatedData.about || "")
      registrationFormData.append("email", validatedData.emailReg)
      registrationFormData.append("password", validatedData.passwordReg)

      if (selectedFile) {
        registrationFormData.append("profileImage", selectedFile)
      }

      const res = await fetch("http://localhost:8080/api/register", {
        method: "POST",
        body: registrationFormData,
      })

      if (res.ok) {
        const loginRes = await signIn("credentials", {
          email: validatedData.emailReg,
          password: validatedData.passwordReg,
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
    } catch (error) {
      if (error instanceof z.ZodError) {
        // Handle validation errors
        const errors: Record<string, string> = {}
        error.issues.forEach((issue) => {
          if (issue.path.length > 0) {
            errors[issue.path[0] as string] = issue.message
          }
        })
        setFieldErrors(errors)

        // Set the first error as the main error message
        const firstError = error.issues[0]
        if (firstError) {
          setError(firstError.message)
        }
      } else {
        setError("Failed to connect to the server. Please try again.")
      }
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

  // Simplified input handlers that only prevent overLimit and do real-time validation
  const handleFirstNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    if (value.length <= FIRST_NAME_LIMIT) {
      setFirstName(value)
      validateField("firstName", value)
    }
  }

  const handleLastNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    if (value.length <= LAST_NAME_LIMIT) {
      setLastName(value)
      validateField("lastName", value)
    }
  }

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    if (value.length <= 50) {
      setEmailReg(value)
      validateField("emailReg", value)
    }
  }

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    if (value.length <= PASSWORD_LIMIT) {
      setPasswordReg(value)
      // Validate both password and confirm password since they're related
      validateField("passwordReg", value, { confirmPassword })
      if (confirmPassword) {
        validateField("confirmPassword", confirmPassword, { passwordReg: value })
      }
    }
  }

  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    if (value.length <= PASSWORD_LIMIT) {
      setConfirmPassword(value)
      validateField("confirmPassword", value, { passwordReg })
    }
  }

  // Check if passwords match
  const passwordsMatch = passwordReg === confirmPassword && passwordReg.length > 0 && confirmPassword.length > 0

  // Check if form is valid for submission
  const isFormValid = Object.keys(fieldErrors).length === 0 && passwordsMatch && !imageError

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    if (value.length <= USERNAME_LIMIT) {
      setUsername(value)
      validateField("username", value)
    }
  }

  const handleAboutChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value
    if (value.length <= ABOUT_LIMIT) {
      setAbout(value)
      validateField("about", value)
    }
  }

  const handleDobChange = (field: string, value: string) => {
    if (field === "dobMonth") {
      setDobMonth(value)
      validateField("dobMonth", value, { dobDay, dobYear })
    } else if (field === "dobDay") {
      setDobDay(value)
      validateField("dobDay", value, { dobMonth, dobYear })
    } else if (field === "dobYear") {
      setDobYear(value)
      validateField("dobYear", value, { dobMonth, dobDay })
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-2 sm:px-4 lg:px-6">
      <div className="bg-white rounded-2xl shadow-xl p-3 sm:p-4 md:p-6">
        <div className="text-center mb-3 sm:mb-4">
          <h2 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 mb-1">Create Account</h2>
          <p className="text-xs sm:text-sm text-gray-600">Join our community today</p>
        </div>
        <form onSubmit={handleRegister} className="space-y-3 sm:space-y-4">
          {/* Profile Image - Smaller and to the side */}
          <div className="flex justify-center mb-2 sm:mb-3">
            <div className="relative">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-500 rounded-full flex items-center justify-center overflow-hidden border-2 border-blue-100">
                {profilePreview ? (
                  <Image
                    src={profilePreview}
                    alt="Profile preview"
                    fill
                    className="object-cover rounded-full"
                  />
                ) : (
                  <CameraIcon className="w-6 h-6 sm:w-8 sm:h-8 text-gray-100" />
                )}
              </div>

              {/* Upload button */}
              <label className="absolute bottom-0 right-0 bg-blue-600 rounded-full p-1 sm:p-1.5 cursor-pointer hover:bg-blue-700 transition-colors">
                <CameraIcon className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  ref={fileInputRef}
                />
              </label>

              {/* Remove button - show when there's a file selected (valid or invalid) */}
              {hasFileSelected && (
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="absolute top-0 right-0 bg-red-500 rounded-full p-1 hover:bg-red-600 transition-colors"
                  title="Remove image"
                >
                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {imageError && (
            <div className="flex justify-center mb-2">
              <p className="text-red-500 text-xs text-center max-w-xs">{imageError}</p>
            </div>
          )}

          <div className="text-center mb-3">
            <p className="text-xs text-gray-500">
              Max 5MB • JPEG, PNG, GIF, WEBP, SVG
            </p>
            {hasFileSelected && (
              <button
                type="button"
                onClick={handleRemoveImage}
                className="text-xs text-red-500 hover:text-red-700 mt-1 underline"
              >
                Clear selection
              </button>
            )}
          </div>

          {/* Two-column layout for better space usage */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
            {/* Left Column */}
            <div className="space-y-3">
              {/* Name Fields */}
              <div className="grid grid-cols-2 gap-2 sm:gap-3 text-black">
                <div>
                  <input
                    type="text"
                    placeholder="First Name"
                    value={firstName}
                    onChange={handleFirstNameChange}
                    className={`block w-full px-2 py-2 sm:px-3 sm:py-2.5 border rounded-lg placeholder-gray-500 focus:outline-none focus:ring-2 focus:border-blue-500 text-sm transition-colors ${hasFieldError("firstName")
                      ? "border-red-500 focus:ring-red-400"
                      : "border-gray-300 focus:ring-blue-500"
                      }`}
                    required
                  />
                  {hasFieldError("firstName") && (
                    <p className="text-red-500 text-xs mt-1">{getFieldError("firstName")}</p>
                  )}
                  {renderCharacterIndicator(
                    firstNameCharCount,
                    FIRST_NAME_LIMIT,
                    isFirstNameOverLimit,
                    firstNameCharsRemaining,
                    false,
                  )}
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Last Name"
                    value={lastName}
                    onChange={handleLastNameChange}
                    className={`block w-full px-2 py-2 sm:px-3 sm:py-2.5 border rounded-lg placeholder-gray-500 focus:outline-none focus:ring-2 focus:border-blue-500 text-sm transition-colors ${hasFieldError("lastName")
                      ? "border-red-500 focus:ring-red-400"
                      : "border-gray-300 focus:ring-blue-500"
                      }`}
                    required
                  />
                  {hasFieldError("lastName") && (
                    <p className="text-red-500 text-xs mt-1">{getFieldError("lastName")}</p>
                  )}
                  {renderCharacterIndicator(
                    lastNameCharCount,
                    LAST_NAME_LIMIT,
                    isLastNameOverLimit,
                    lastNameCharsRemaining,
                    false,
                  )}
                </div>
              </div>

              {/* Email */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-2 sm:pl-3 flex items-center pointer-events-none z-10">
                  <EnvelopeIcon className="h-4 w-4 text-gray-400 flex-shrink-0" />
                </div>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={emailReg}
                  onChange={handleEmailChange}
                  className={`text-black block w-full pl-8 sm:pl-10 pr-10 py-2 sm:py-2.5 border rounded-lg placeholder-gray-500 focus:outline-none focus:ring-2 focus:border-blue-500 text-sm transition-colors ${hasFieldError("emailReg") ? "border-red-500 focus:ring-red-400" : "border-gray-300 focus:ring-blue-500"}`}
                  required
                />
                {hasFieldError("emailReg") && <p className="text-red-500 text-xs mt-1">{getFieldError("emailReg")}</p>}
              </div>

              {/* Password */}
              <div className="relative text-black">
                <div className="absolute inset-y-0 left-0 pl-2 sm:pl-3 flex items-center pointer-events-none z-10">
                  <LockClosedIcon className="h-4 w-4 text-gray-400 flex-shrink-0" />
                </div>
                <input
                  type={showRegPassword ? "text" : "password"}
                  placeholder="Create a password"
                  value={passwordReg}
                  onChange={handlePasswordChange}
                  className={`block w-full pl-8 sm:pl-10 pr-10 py-2 sm:py-2.5 border rounded-lg placeholder-gray-500 focus:outline-none focus:ring-2 text-sm transition-colors ${hasFieldError("passwordReg")
                    ? "border-red-500 focus:ring-red-400 focus:border-red-500"
                    : "border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                    }`}
                  required
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-2 sm:pr-3 flex items-center z-10"
                  onClick={() => setShowRegPassword(!showRegPassword)}
                >
                  {showRegPassword ? (
                    <EyeSlashIcon className="h-4 w-4 text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0" />
                  ) : (
                    <EyeIcon className="h-4 w-4 text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0" />
                  )}
                </button>
                {hasFieldError("passwordReg") && (
                  <p className="text-red-500 text-xs mt-1">{getFieldError("passwordReg")}</p>
                )}
              </div>

              {/* Confirm Password */}
              <div className="relative text-black">
                <div className="absolute inset-y-0 left-0 pl-2 sm:pl-3 flex items-center pointer-events-none z-10">
                  <LockClosedIcon className="h-4 w-4 text-gray-400 flex-shrink-0" />
                </div>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={handleConfirmPasswordChange}
                  className={`block w-full pl-8 sm:pl-10 pr-10 py-2 sm:py-2.5 border rounded-lg placeholder-gray-500 focus:outline-none focus:ring-2 text-sm transition-colors ${hasFieldError("confirmPassword") || (confirmPassword.length > 0 && passwordReg.length > 0 && !passwordsMatch)
                    ? "border-red-500 focus:ring-red-400"
                    : "border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                    }`}
                  required
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-2 sm:pr-3 flex items-center z-10"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeSlashIcon className="h-4 w-4 text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0" />
                  ) : (
                    <EyeIcon className="h-4 w-4 text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0" />
                  )}
                </button>
                {hasFieldError("confirmPassword") && (
                  <p className="text-red-500 text-xs mt-1">{getFieldError("confirmPassword")}</p>
                )}
                {/* Show password mismatch warning */}
                {confirmPassword.length > 0 && passwordReg.length > 0 && !passwordsMatch && !hasFieldError("confirmPassword") && (
                  <p className="text-red-500 text-xs mt-1">Passwords do not match</p>
                )}
              </div>

              {/* Password Strength */}
              {passwordReg && (
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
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
                  <div className="w-full bg-gray-200 rounded-full h-1">
                    <div
                      className={`h-1 rounded-full transition-all duration-300 ${getPasswordStrengthColor(
                        passwordStrength,
                      )}`}
                      style={{ width: `${passwordStrength}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column */}
            <div className="space-y-3">
              {/* Date of Birth */}
              <div className="space-y-1 text-black">
                <label className="block text-xs font-medium text-gray-700">Date of Birth</label>
                <div className="grid grid-cols-3 gap-1 sm:gap-2">
                  <select
                    value={dobMonth}
                    onChange={(e) => handleDobChange("dobMonth", e.target.value)}
                    className={`block w-full px-1 sm:px-2 py-2 sm:py-2.5 border rounded-lg focus:outline-none focus:ring-2 text-xs sm:text-sm transition-colors ${hasFieldError("dobMonth") ? "border-red-500 focus:ring-red-400" : "border-gray-300 focus:ring-blue-500 focus:border-blue-500"}`}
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
                    onChange={(e) => handleDobChange("dobDay", e.target.value)}
                    className={`block w-full px-1 sm:px-2 py-2 sm:py-2.5 border rounded-lg focus:outline-none focus:ring-2 text-xs sm:text-sm transition-colors ${hasFieldError("dobDay") ? "border-red-500 focus:ring-red-400" : "border-gray-300 focus:ring-blue-500 focus:border-blue-500"}`}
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
                    onChange={(e) => handleDobChange("dobYear", e.target.value)}
                    className={`block w-full px-1 sm:px-2 py-2 sm:py-2.5 border rounded-lg focus:outline-none focus:ring-2 text-xs sm:text-sm transition-colors ${hasFieldError("dobYear") ? "border-red-500 focus:ring-red-400" : "border-gray-300 focus:ring-blue-500 focus:border-blue-500"}`}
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
                {(hasFieldError("dobMonth") || hasFieldError("dobDay") || hasFieldError("dobYear")) && (
                  <p className="text-red-500 text-xs mt-1">
                    {getFieldError("dobMonth") || getFieldError("dobDay") || getFieldError("dobYear")}
                  </p>
                )}
              </div>

              {/* Username */}
              <div>
                <input
                  type="text"
                  placeholder="Choose a nickname (optional)"
                  value={username}
                  onChange={handleUsernameChange}
                  className={`text-black block w-full px-2 sm:px-3 py-2 sm:py-2.5 border rounded-lg placeholder-gray-500 focus:outline-none focus:ring-2 text-sm transition-colors ${hasFieldError("username")
                    ? "border-red-500 focus:ring-red-400 focus:border-red-500"
                    : "border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                    }`}
                />
                {hasFieldError("username") && <p className="text-red-500 text-xs mt-1">{getFieldError("username")}</p>}
                {renderCharacterIndicator(
                  usernameCharCount,
                  USERNAME_LIMIT,
                  isUsernameOverLimit,
                  usernameCharsRemaining,
                  false,
                )}
              </div>

              {/* About - Smaller */}
              <div>
                <textarea
                  rows={2}
                  placeholder="Tell us about yourself (optional)"
                  value={about}
                  onChange={handleAboutChange}
                  className={`text-black block w-full px-2 sm:px-3 py-2 sm:py-2.5 border rounded-lg placeholder-gray-500 focus:outline-none focus:ring-2 resize-none text-sm transition-colors ${hasFieldError("about")
                    ? "border-red-500 focus:ring-red-400 focus:border-red-500"
                    : "border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                    }`}
                />
                {hasFieldError("about") && <p className="text-red-500 text-xs mt-1">{getFieldError("about")}</p>}
                {renderCharacterIndicator(aboutCharCount, ABOUT_LIMIT, isAboutOverLimit, aboutCharsRemaining, false)}
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-2 sm:p-3">
              <p className="text-xs sm:text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Buttons - More compact */}
          <div className="space-y-2">
            <button
              type="submit"
              disabled={isLoading || !isFormValid}
              className={`w-full py-2.5 sm:py-3 px-4 rounded-lg font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition duration-200 text-sm ${isLoading || !isFormValid
                ? "bg-gray-400 cursor-not-allowed text-gray-200"
                : "bg-blue-600 text-white hover:bg-blue-700 transform hover:scale-[1.02]"
                }`}
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Creating Account...
                </div>
              ) : (
                "Create Account"
              )}
            </button>

            {/* Divider */}
            <div className="relative my-3">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">or</span>
              </div>
            </div>

            {/* Switch to Login Button */}
            <div className="text-center">
              <p className="text-xs text-gray-600 mb-2">Already have an account?</p>
              <button
                type="button"
                onClick={onSwitchToLogin}
                className="w-full py-2.5 sm:py-3 px-4 border-2 border-blue-600 text-blue-600 rounded-lg font-medium hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 text-sm transform hover:scale-[1.02]"
              >
                Sign In to Existing Account
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}