import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Camera, X } from "lucide-react";
import { z } from "zod";

interface ProfileData {
  firstName: string;
  lastName: string;
  about: string;
  username: string;
  email: string;
  pfp: string;
  cover: string;
  isPrivate: boolean;
}

interface EditProfilePopupProps {
  profileData: ProfileData;
  onClose: () => void;
  isUploading: boolean;
  // handleAvatarSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleProfileUpdate: (
    formData: EditProfileData & { avatarFile?: File }
  ) => void;
  isPrivate: boolean;
  setIsPrivate?: React.Dispatch<React.SetStateAction<boolean>>;
}

// Zod schema for profile editing
const EditProfileSchema = z.object({
  firstName: z
    .string()
    .min(1, "First name is required")
    .max(30, "First name must be 30 characters or less")
    .trim()
    .refine(
      (val) => val.length > 0,
      "First name cannot be empty or spaces only"
    )
    .refine((val) => !/\d/.test(val), "First name cannot contain numbers"),

  lastName: z
    .string()
    .min(1, "Last name is required")
    .max(30, "Last name must be 30 characters or less")
    .trim()
    .refine((val) => val.length > 0, "Last name cannot be empty or spaces only")
    .refine((val) => !/\d/.test(val), "Last name cannot contain numbers"),

  username: z
    .string()
    .max(30, "Username must be 30 characters or less")
    .refine((val) => !val.includes(" "), "Username cannot contain spaces")
    .refine(
      (val) => val === "" || val.length >= 3,
      "Username must be at least 3 characters if provided"
    )
    .optional()
    .or(z.literal("")),

  about: z
    .string()
    .max(500, "Bio must be 500 characters or less")
    .optional()
    .or(z.literal("")),
});

type EditProfileData = z.infer<typeof EditProfileSchema>;

export default function EditProfilePopup({
  profileData,
  onClose,
  isUploading,
  // handleAvatarSelect,
  handleProfileUpdate,
  isPrivate,
  setIsPrivate,
}: EditProfilePopupProps) {
  // Tabs for edit / insights
  const [editActiveTab] = useState<"edit" | "insights">("edit");

  // Form state initialized from profileData
  const [editFormData, setEditFormData] = useState({
    firstName: profileData.firstName || "",
    lastName: profileData.lastName || "",
    about: profileData.about || "",
    username: profileData.username || "",
  });

  const [selectedAvatar, setSelectedAvatar] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [selectedCover, setSelectedCover] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);

  // Validation errors state
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Character counts
  const firstNameCharCount = editFormData.firstName.length;
  const lastNameCharCount = editFormData.lastName.length;
  const usernameCharCount = editFormData.username.length;
  const aboutCharCount = editFormData.about.length;

  // Character limits
  const FIRST_NAME_LIMIT = 30;
  const LAST_NAME_LIMIT = 30;
  const USERNAME_LIMIT = 30;
  const ABOUT_LIMIT = 500;

  // Helper functions for validation
  const getFieldError = (fieldName: string) => fieldErrors[fieldName] || "";
  const hasFieldError = (fieldName: string) => !!fieldErrors[fieldName];

  const clearFieldError = (fieldName: string) => {
    if (fieldErrors[fieldName]) {
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[fieldName];
        return newErrors;
      });
    }
  };

  const handleLocalAvatarSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedAvatar(file);
    const previewUrl = URL.createObjectURL(file);
    setAvatarPreview(previewUrl);

    // Clear the input
    e.target.value = "";
  };

  // const handleImageUpload = async (
  //   e: React.ChangeEvent<HTMLInputElement>,
  //   type: "cover"
  // ) => {
  //   const file = e.target.files?.[0];
  //   if (!file) return;

  //   // For cover uploads, you can either:
  //   // 1. Store it for later upload on save (recommended)
  //   setSelectedCover(file);
  //   const previewUrl = URL.createObjectURL(file);
  //   setCoverPreview(previewUrl);

  //   // Clear the input
  //   e.target.value = "";

  //   // 2. Or implement immediate upload if needed
  //   // But this would cause the same reload issue you had with avatar
  // };

  // Real-time validation function
  const validateField = (fieldName: string, value: string) => {
    try {
      const dataToValidate = {
        ...editFormData,
        [fieldName]: value,
      };

      EditProfileSchema.parse(dataToValidate);
      clearFieldError(fieldName);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldError = error.issues.find((issue) =>
          issue.path.includes(fieldName)
        );

        if (fieldError) {
          setFieldErrors((prev) => ({
            ...prev,
            [fieldName]: fieldError.message,
          }));
        } else {
          clearFieldError(fieldName);
        }
      }
    }
  };

  // Character indicator component
  const renderCharacterIndicator = (currentCount: number, limit: number) => {
    if (currentCount === 0) return null;

    const isOverLimit = currentCount > limit;
    const charsRemaining = limit - currentCount;

    return (
      <div className="flex justify-between items-center mt-1 text-xs">
        <div
          className={`font-medium ${
            isOverLimit
              ? "text-red-500"
              : charsRemaining <= 10
                ? "text-yellow-500"
                : "text-gray-500"
          }`}
        >
          {currentCount} / {limit} characters
          {charsRemaining < 0 && (
            <span className="ml-1 font-semibold">
              ({Math.abs(charsRemaining)} over limit)
            </span>
          )}
        </div>
        <div className="flex-1 max-w-16 ml-2">
          <div className="w-full bg-gray-200 rounded-full h-1">
            <div
              className={`h-1 rounded-full transition-all duration-200 ${
                isOverLimit
                  ? "bg-red-500"
                  : charsRemaining <= 10
                    ? "bg-yellow-500"
                    : "bg-blue-500"
              }`}
              style={{
                width: `${Math.min((currentCount / limit) * 100, 100)}%`,
              }}
            />
          </div>
        </div>
      </div>
    );
  };

  // Input change handlers with validation
  const handleFirstNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value.length <= FIRST_NAME_LIMIT) {
      setEditFormData({ ...editFormData, firstName: value });
      validateField("firstName", value);
    }
  };

  const handleLastNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value.length <= LAST_NAME_LIMIT) {
      setEditFormData({ ...editFormData, lastName: value });
      validateField("lastName", value);
    }
  };

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\s/g, ""); // Remove spaces automatically
    if (value.length <= USERNAME_LIMIT) {
      setEditFormData({ ...editFormData, username: value });
      validateField("username", value);
    }
  };

  const handleAboutChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    if (value.length <= ABOUT_LIMIT) {
      setEditFormData({ ...editFormData, about: value });
      validateField("about", value);
    }
  };

  // Check if form is valid for submission
  const isFormValid = () => {
    try {
      EditProfileSchema.parse(editFormData);
      return Object.keys(fieldErrors).length === 0;
    } catch {
      return false;
    }
  };

  // To sync props changes if profileData changes (optional)
  useEffect(() => {
    setEditFormData({
      firstName: profileData.firstName || "",
      lastName: profileData.lastName || "",
      about: profileData.about || "",
      username: profileData.username || "",
    });
    setIsPrivate?.(profileData.isPrivate || false);
    setFieldErrors({}); // Clear errors when data changes
  }, [profileData, setIsPrivate]);

  // Clean up preview URLs
  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
      if (coverPreview) URL.revokeObjectURL(coverPreview);
    };
  }, [avatarPreview, coverPreview]);

  const userName = `${editFormData.firstName} ${editFormData.lastName}`;

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((n) => n.charAt(0).toUpperCase())
      .join("")
      .slice(0, 2);

  // const handleSave = async () => {
  //   if (!isFormValid()) return;

  //   // Upload avatar if selected
  //   if (selectedAvatar) {
  //     const avatarEvent = { target: { files: [selectedAvatar] } } as any;
  //     await handleAvatarSelect(avatarEvent); // Use handleAvatarSelect since that's your prop name
  //   }

  //   // Then save form data
  //   handleProfileUpdate(editFormData);
  // };

  // In EditProfilePopup.tsx - Replace your handleSave function:

  const handleSave = async () => {
    if (!isFormValid()) return;

    try {
      // Only include avatarFile if a file is actually selected
      const formDataToSend = {
        ...editFormData,
        ...(selectedAvatar && { avatarFile: selectedAvatar }),
        ...(selectedCover && { coverFile: selectedCover }),
      };

      // Call the parent's update function
      await handleProfileUpdate(formDataToSend);

      // Close the popup on success
      onClose();
    } catch (error) {
      console.error("Error saving profile:", error);
      // You might want to show an error message to the user here
    }
  };

  return (
    <div className="fixed inset-0 flex items-end md:items-center justify-center z-[60] md:p-4 bg-black/40 backdrop-blur-md">
      {/* Mobile: Slide up from bottom, Desktop: Center modal */}
      <div className="bg-white w-full h-[90vh] rounded-t-2xl md:rounded-lg md:shadow-xl md:max-w-4xl md:h-[80vh] md:max-h-[90vh] overflow-hidden transform transition-transform duration-300 ease-out translate-y-0">
        <div className="flex flex-col md:flex-row h-full">
          <div className="md:hidden p-4 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Edit Profile
              </h2>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600"
                aria-label="Close edit profile popup"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>
          {/* Sidebar - Hidden on mobile, visible on desktop */}
          {/* <div className="hidden md:block w-64 bg-gray-50 border-r border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">
                  Settings
                </h2>
                <button
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600"
                  aria-label="Close edit profile popup"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            <nav className="p-4 space-y-2">
              <button
                onClick={() => setEditActiveTab("edit")}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  editActiveTab === "edit"
                    ? "bg-blue-500 text-white"
                    : "text-gray-700 hover:bg-gray-200"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Edit className="w-5 h-5" />
                  <span>Edit Profile</span>
                </div>
              </button>
            </nav>
          </div> */}

          {/* Main Content */}
          <div className="flex-1 overflow-y-auto">
            <div className="p-6 ">
              {editActiveTab === "edit" && (
                <div className="space-y-6">
                  {/* Profile Image Upload */}
                  <div className="bg-white rounded-lg p-6 shadow-sm border">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Profile Picture
                    </h3>
                    <div className="flex items-center space-x-6">
                      <div className="relative">
                        {avatarPreview ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={avatarPreview}
                            alt="Avatar preview"
                            className="w-20 h-20 rounded-full object-cover"
                          />
                        ) : profileData.pfp ? (
                          <Image
                            src={`http://localhost:8080/${profileData.pfp}`}
                            alt="Profile"
                            width={80}
                            height={80}
                            className="w-20 h-20 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-xl">
                            {getInitials(userName)}
                          </div>
                        )}
                      </div>
                      <div>
                        <label className="inline-flex items-center px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg cursor-pointer transition-colors">
                          <Camera className="w-4 h-4 mr-2" />
                          {selectedAvatar
                            ? "Change Selected Photo"
                            : "Change Photo"}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleLocalAvatarSelect}
                            disabled={isUploading}
                            className="hidden"
                          />
                        </label>
                        {/* {selectedAvatar && (
                          <p className="text-sm text-green-600 mt-2">
                            New photo selected: {selectedAvatar.name}
                          </p>
                        )} */}
                      </div>
                    </div>
                  </div>

                  {/* Cover Image Upload */}
                  <div className="bg-white rounded-lg p-6 shadow-sm border">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Cover Image
                    </h3>
                    {/* <div className="space-y-4">
                      <div className="h-32 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-lg relative overflow-hidden">
                        {profileData.cover ? (
                          <Image
                            src={`http://localhost:8080/${profileData.cover}`}
                            alt="Current cover"
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <>
                            <div className="absolute inset-0 bg-black opacity-30"></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="text-white font-medium">
                                No Cover Image
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                      <label className="inline-flex items-center px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg cursor-pointer transition-colors">
                        <Camera className="w-4 h-4 mr-2" />
                        Change Cover
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;

                            setSelectedCover(file);
                            const previewUrl = URL.createObjectURL(file);
                            setCoverPreview(previewUrl);
                            e.target.value = "";
                          }}
                          disabled={isUploading}
                          className="hidden"
                        />
                      </label>
                    </div> */}
                    <div className="space-y-4">
                      <div className="h-32 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-lg relative overflow-hidden">
                        {coverPreview ? (
                          <Image
                            src={coverPreview}
                            alt="Cover preview"
                            fill
                            className="object-cover"
                            style={{ objectFit: "cover" }}
                            sizes="100vw"
                            priority
                          />
                        ) : profileData.cover ? (
                          <Image
                            src={`http://localhost:8080/${profileData.cover}`}
                            alt="Current cover"
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <>
                            <div className="absolute inset-0 bg-black opacity-30"></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="text-white font-medium">
                                No Cover Image
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                      <label className="inline-flex items-center px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg cursor-pointer transition-colors">
                        <Camera className="w-4 h-4 mr-2" />
                        {selectedCover
                          ? "Change Selected Cover"
                          : "Change Cover"}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;

                            setSelectedCover(file);
                            const previewUrl = URL.createObjectURL(file);
                            setCoverPreview(previewUrl);
                            e.target.value = "";
                          }}
                          disabled={isUploading}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Profile Information */}
                  <div className="bg-white rounded-lg p-6 shadow-sm border">
                    <h3 className="text-lg text-black font-semibold mb-4">
                      Profile Information
                    </h3>
                    <div className="space-y-4 text-black">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            First Name
                          </label>
                          <input
                            type="text"
                            value={editFormData.firstName}
                            onChange={handleFirstNameChange}
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                              hasFieldError("firstName")
                                ? "border-red-500 focus:ring-red-400"
                                : "border-gray-300 focus:ring-blue-500"
                            }`}
                          />
                          {hasFieldError("firstName") && (
                            <p className="text-red-500 text-xs mt-1">
                              {getFieldError("firstName")}
                            </p>
                          )}
                          {renderCharacterIndicator(
                            firstNameCharCount,
                            FIRST_NAME_LIMIT
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Last Name
                          </label>
                          <input
                            type="text"
                            value={editFormData.lastName}
                            onChange={handleLastNameChange}
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                              hasFieldError("lastName")
                                ? "border-red-500 focus:ring-red-400"
                                : "border-gray-300 focus:ring-blue-500"
                            }`}
                          />
                          {hasFieldError("lastName") && (
                            <p className="text-red-500 text-xs mt-1">
                              {getFieldError("lastName")}
                            </p>
                          )}
                          {renderCharacterIndicator(
                            lastNameCharCount,
                            LAST_NAME_LIMIT
                          )}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Username
                        </label>
                        <input
                          type="text"
                          value={editFormData.username}
                          onChange={handleUsernameChange}
                          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                            hasFieldError("username")
                              ? "border-red-500 focus:ring-red-400"
                              : "border-gray-300 focus:ring-blue-500"
                          }`}
                          placeholder="Enter username (no spaces)"
                        />
                        {hasFieldError("username") && (
                          <p className="text-red-500 text-xs mt-1">
                            {getFieldError("username")}
                          </p>
                        )}
                        {!hasFieldError("username") && (
                          <p className="text-xs text-gray-500 mt-1">
                            Username cannot contain spaces and must be at least
                            3 characters
                          </p>
                        )}
                        {renderCharacterIndicator(
                          usernameCharCount,
                          USERNAME_LIMIT
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Bio
                        </label>
                        <textarea
                          value={editFormData.about}
                          onChange={handleAboutChange}
                          rows={4}
                          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 resize-none transition-colors ${
                            hasFieldError("about")
                              ? "border-red-500 focus:ring-red-400"
                              : "border-gray-300 focus:ring-blue-500"
                          }`}
                          placeholder="Tell us about yourself..."
                        />
                        {hasFieldError("about") && (
                          <p className="text-red-500 text-xs mt-1">
                            {getFieldError("about")}
                          </p>
                        )}
                        {renderCharacterIndicator(aboutCharCount, ABOUT_LIMIT)}
                      </div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">
                        Private Profile
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsPrivate!(!isPrivate)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          isPrivate ? "bg-red-600" : "bg-green-600"
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            isPrivate ? "translate-x-6" : "translate-x-1"
                          }`}
                        />
                      </button>
                    </label>
                    <p className="text-xs text-gray-500 mt-1">
                      {isPrivate
                        ? "Only followers can see your profile"
                        : "Everyone can see your profile"}
                    </p>
                  </div>

                  {/* Save Button */}
                  <div className="flex justify-end space-x-3">
                    <button
                      onClick={onClose}
                      className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={!isFormValid() || isUploading}
                      className={`px-6 py-2 rounded-lg transition-colors ${
                        isFormValid() && !isUploading
                          ? "bg-blue-500 hover:bg-blue-600 text-white"
                          : "bg-gray-400 cursor-not-allowed text-gray-200"
                      }`}
                    >
                      {isUploading ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
