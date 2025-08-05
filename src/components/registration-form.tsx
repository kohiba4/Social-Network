"use client";

import { useState } from "react";
import type React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import {
  EyeIcon,
  EyeSlashIcon,
  EnvelopeIcon,
  LockClosedIcon,
  CameraIcon,
  CheckIcon,
} from "@heroicons/react/24/outline";

interface RegistrationFormProps {
  setError: (message: string) => void;
  setIsLoading: (loading: boolean) => void;
  isLoading: boolean;
  error: string;
}

export default function RegistrationForm({
  setError,
  setIsLoading,
  isLoading,
  error,
}: RegistrationFormProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [emailReg, setEmailReg] = useState("");
  const [passwordReg, setPasswordReg] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [dobMonth, setDobMonth] = useState("");
  const [dobDay, setDobDay] = useState("");
  const [dobYear, setDobYear] = useState("");
  const [username, setUsername] = useState("");
  const [about, setAbout] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [profilePreview, setProfilePreview] = useState<string | null>(null);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      const previewUrl = URL.createObjectURL(file);
      setProfilePreview(previewUrl);
    }
  };

  const getPasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;
    if (/[0-9]/.test(password)) strength += 25;
    if (/[^A-Za-z0-9]/.test(password)) strength += 25;
    return strength;
  };

  const getPasswordStrengthText = (strength: number) => {
    if (strength < 25) return "Weak";
    if (strength < 50) return "Fair";
    if (strength < 75) return "Good";
    return "Strong";
  };

  const getPasswordStrengthColor = (strength: number) => {
    if (strength < 25) return "bg-red-500";
    if (strength < 50) return "bg-yellow-500";
    if (strength < 75) return "bg-blue-500";
    return "bg-green-500";
  };

  const passwordStrength = getPasswordStrength(passwordReg);

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    if (
      !firstName ||
      !lastName ||
      !dobMonth ||
      !dobDay ||
      !dobYear ||
      !emailReg ||
      !passwordReg ||
      !confirmPassword
    ) {
      setError("All required fields must be filled");
      setIsLoading(false);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailReg)) {
      setError("Please enter a valid email address");
      setIsLoading(false);
      return;
    }

    if (passwordReg !== confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    const dateOfBirth = `${dobYear}-${dobMonth.padStart(2, "0")}-${dobDay.padStart(2, "0")}`;

    const formData = new FormData();
    formData.append(
      "username",
      username || `${firstName.toLowerCase()}${lastName.toLowerCase()}`,
    );
    formData.append("firstName", firstName);
    formData.append("lastName", lastName);
    formData.append("gender", "");
    formData.append("dob", dateOfBirth);
    formData.append("about", about);
    formData.append("email", emailReg);
    formData.append("password", passwordReg);

    if (selectedFile) {
      formData.append("profileImage", selectedFile);
    }

    try {
      const res = await fetch("http://localhost:8080/api/register", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const loginRes = await signIn("credentials", {
          email: emailReg,
          password: passwordReg,
          redirect: false,
        });

        if (loginRes?.ok) {
          router.push("/dashboard");
        } else {
          setError(
            "Registration successful, but login failed. Please try logging in manually.",
          );
        }
      } else {
        const data = await res.json();
        setError(data.message || "Registration failed");
      }
    } catch {
      setError("Failed to connect to the server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 100 }, (_, i) => currentYear - 18 - i);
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
  ];
  const days = Array.from({ length: 31 }, (_, i) => i + 1);

  return (
    <div className="w-full max-w-md mx-auto px-4 sm:px-6 lg:px-8">
      {" "}
      {/* Added mx-auto and responsive padding */}
      <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8">
        {" "}
        {/* Adjusted padding */}
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 sm:mb-8 text-center">
          Create Account
        </h2>{" "}
        {/* Adjusted text size and added text-center */}
        <form onSubmit={handleRegister} className="space-y-4 sm:space-y-6">
          {" "}
          {/* Adjusted space-y */}
          <div className="flex justify-center mb-4 sm:mb-6">
            {" "}
            {/* Adjusted margin-bottom */}
            <div className="relative">
              <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gray-500 rounded-full flex items-center justify-center overflow-hidden border-3 sm:border-4 border-blue-100">
                {" "}
                {/* Adjusted size and border */}
                {profilePreview ? (
                  <Image
                    src={profilePreview || "/placeholder.svg"}
                    alt="Profile preview"
                    fill
                    className="object-cover rounded-full"
                  />
                ) : (
                  <CameraIcon className="w-7 h-7 sm:w-8 sm:h-8 text-gray-100\" />
                )}
              </div>
              <label className="absolute bottom-0 right-0 bg-blue-600 rounded-full p-1.5 sm:p-2 cursor-pointer hover:bg-blue-700">
                <CameraIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-black">
            {" "}
            {/* Changed to grid-cols-1 for mobile, sm:grid-cols-2 for larger, adjusted gap */}
            <input
              type="text"
              placeholder="First Name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="block w-full px-3 py-2 sm:py-3 border border-gray-300 placeholder-gray-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base" // Adjusted padding and text size
              required
            />
            <input
              type="text"
              placeholder="Last Name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="block w-full px-3 py-2 sm:py-3 border border-gray-300 rounded-lg placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base" // Adjusted padding and text size
              required
            />
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <EnvelopeIcon className="h-5 w-5" />
            </div>
            <input
              type="email"
              placeholder="Enter your email"
              value={emailReg}
              onChange={(e) => setEmailReg(e.target.value)}
              className="text-black block w-full pl-10 pr-10 py-2 sm:py-3 border border-gray-300 rounded-lg placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base" // Adjusted padding and text size
              required
            />
            {emailReg && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailReg) && (
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                <CheckIcon className="h-5 w-5 text-green-500" />
              </div>
            )}
          </div>
          <div className="relative text-black">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <LockClosedIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type={showRegPassword ? "text" : "password"}
              placeholder="Create a password"
              value={passwordReg}
              onChange={(e) => setPasswordReg(e.target.value)}
              className="block w-full pl-10 pr-10 py-2 sm:py-3 border border-gray-300 rounded-lg placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base" // Adjusted padding and text size
              required
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              onClick={() => setShowRegPassword(!showRegPassword)}
            >
              {showRegPassword ? (
                <EyeSlashIcon className="h-5 w-5 text-gray-400 hover:text-gray-600" />
              ) : (
                <EyeIcon className="h-5 w-5 text-gray-400 hover:text-gray-600" />
              )}
            </button>
          </div>
          <div className="relative text-black">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <LockClosedIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="block w-full pl-10 pr-10 py-2 sm:py-3 border border-gray-300 rounded-lg placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base" // Adjusted padding and text size
              required
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? (
                <EyeSlashIcon className="h-5 w-5 text-gray-400 hover:text-gray-600" />
              ) : (
                <EyeIcon className="h-5 w-5 text-gray-400 hover:text-gray-600" />
              )}
            </button>
          </div>
          {passwordReg && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs sm:text-sm">
                {" "}
                {/* Adjusted text size */}
                <span className="text-gray-600">Password strength:</span>
                <span
                  className={`font-medium ${
                    passwordStrength >= 75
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
                {" "}
                {/* Adjusted height */}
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
            <label className="block text-sm font-medium text-gray-700">
              Date of Birth
            </label>
            <div className="grid grid-cols-3 gap-2">
              <select
                value={dobMonth}
                onChange={(e) => setDobMonth(e.target.value)}
                className="block w-full px-3 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base" // Adjusted padding and text size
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
                className="block w-full px-3 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base" // Adjusted padding and text size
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
                className="block w-full px-3 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base" // Adjusted padding and text size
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
          <input
            type="text"
            placeholder="Choose a nickname"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="text-black block w-full px-3 py-2 sm:py-3 border border-gray-300 rounded-lg placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base" // Adjusted padding and text size
          />
          <textarea
            rows={3}
            placeholder="Tell us about yourself (optional)"
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            className="text-black block w-full px-3 py-2 sm:py-3 border border-gray-300 rounded-lg placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none text-sm sm:text-base" // Adjusted padding and text size
          />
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
            {isLoading ? "Creating Account..." : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
