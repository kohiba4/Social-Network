"use client";
import { useSession } from "next-auth/react";
import React, { useState, useEffect } from "react";
import Select from "react-select";
import { createPost, createGroupPost, fetchFollowers } from "@/lib/api";

interface PostFormProps {
  onPostCreated?: () => void;
  showPrivacy?: boolean; //Optional prop to remove privacy field
  groupId?: string; //Optional prop for groupid
}

export default function PostForm({
  onPostCreated,
  showPrivacy = true,
  groupId,
}: PostFormProps) {
  const [postText, setPostText] = useState("");
  const [privacy, setPrivacy] = useState("public");
  const [selectedFollowers, setSelectedFollowers] = useState<number[]>([]); //to store multiple values (the followers)
  const [followers, setFollowers] = useState<
    {
      id: number;
      follower_id: number;
      following_id: number;
      user: { id: number; username: string; profileImage?: string | undefined };
    }[]
  >([]);
  const [postPhoto, setPostPhoto] = useState<File | null>(null);
  const imageInputRef = React.useRef<HTMLInputElement | null>(null);
  const [showImageInput, setShowImageInput] = useState(false);
  const [error, setError] = useState("");
  // Check if dark mode is active
  const [isDarkMode, setIsDarkMode] = useState(false);
  // Add mounted state to prevent hydration issues
  const [isMounted, setIsMounted] = useState(false);

  // Character limit constants
  const CHARACTER_LIMIT = 500;
  
  // Get current character count
  const currentCharCount = postText.length;
  const isOverLimit = currentCharCount > CHARACTER_LIMIT;
  const charactersRemaining = CHARACTER_LIMIT - currentCharCount;

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;
    
    const checkDarkMode = () => {
      setIsDarkMode(document.documentElement.classList.contains("dark"));
    };
    checkDarkMode();
    // Listen for theme changes
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, [isMounted]);

  //debugging
  useEffect(() => {
    console.log("Selected followers:", selectedFollowers);
  }, [selectedFollowers]);

  const { data: session } = useSession();

  const privacyOptions = [
    { value: "public", label: "Public" },
    { value: "almost-private", label: "Almost-Private" },
    { value: "private", label: "Private" },
  ];

  const customStyles = {
    control: (baseStyles: Record<string, unknown>, state: { isFocused: boolean }) => ({
      ...baseStyles,
      backgroundColor: "transparent",
      borderColor: state.isFocused ? "#3b82f6" : "#d1d5db", // blue-500 : gray-300
      borderWidth: "1px",
      borderRadius: "0.75rem", // rounded-xl
      minHeight: "2.5rem", // h-10
      boxShadow: state.isFocused ? "0 0 0 2px rgba(59, 130, 246, 0.5)" : "none",
      "&:hover": {
        borderColor: state.isFocused ? "#3b82f6" : "#9ca3af", // blue-500 : gray-400
      },
    }),
    singleValue: (baseStyles: Record<string, unknown>) => ({
      ...baseStyles,
      color: "inherit",
    }),
    menu: (baseStyles: Record<string, unknown>) => ({
      ...baseStyles,
      backgroundColor: "white",
      border: "1px solid #e5e7eb", // gray-200
      borderRadius: "0.75rem",
      boxShadow:
        "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
      zIndex: 50,
    }),
    option: (baseStyles: Record<string, unknown>, state: { isFocused: boolean }) => ({
      ...baseStyles,
      backgroundColor: state.isFocused ? "#f3f4f6" : "transparent", // gray-100
      color: "#374151", // gray-700
      cursor: "pointer",
      padding: "0.5rem 0.75rem",
      "&:hover": {
        backgroundColor: "#f3f4f6", // gray-100
      },
    }),
    input: (baseStyles: Record<string, unknown>) => ({
      ...baseStyles,
      color: "inherit",
    }),
    placeholder: (baseStyles: Record<string, unknown>) => ({
      ...baseStyles,
      color: "#9ca3af", // gray-400
    }),
    multiValue: (baseStyles: Record<string, unknown>) => ({
      ...baseStyles,
      backgroundColor: "#e5e7eb", // gray-200
      borderRadius: "0.375rem",
    }),
    multiValueLabel: (baseStyles: Record<string, unknown>) => ({
      ...baseStyles,
      color: "#374151", // gray-700
    }),
    multiValueRemove: (baseStyles: Record<string, unknown>) => ({
      ...baseStyles,
      color: "#6b7280", // gray-500
      "&:hover": {
        backgroundColor: "#dc2626", // red-600
        color: "white",
      },
    }),
  };

  // Dark mode styles
  const darkCustomStyles = {
    control: (baseStyles: Record<string, unknown>, state: { isFocused: boolean }) => ({
      ...baseStyles,
      backgroundColor: "transparent",
      borderColor: state.isFocused ? "#3b82f6" : "#4b5563", // blue-500 : gray-600
      borderWidth: "1px",
      borderRadius: "0.75rem",
      minHeight: "2.5rem",
      boxShadow: state.isFocused ? "0 0 0 2px rgba(59, 130, 246, 0.5)" : "none",
      "&:hover": {
        borderColor: state.isFocused ? "#3b82f6" : "#6b7280", // blue-500 : gray-500
      },
    }),
    singleValue: (baseStyles: Record<string, unknown>) => ({
      ...baseStyles,
      color: "#f9fafb", // gray-50
    }),
    menu: (baseStyles: Record<string, unknown>) => ({
      ...baseStyles,
      backgroundColor: "#1f2937", // gray-800
      border: "1px solid #374151", // gray-700
      borderRadius: "0.75rem",
      boxShadow:
        "0 10px 15px -3px rgba(0, 0, 0, 0.3), 0 4px 6px -2px rgba(0, 0, 0, 0.2)",
      zIndex: 50,
    }),
    option: (baseStyles: Record<string, unknown>, state: { isFocused: boolean }) => ({
      ...baseStyles,
      backgroundColor: state.isFocused ? "#374151" : "transparent", // gray-700
      color: "#f9fafb", // gray-50
      cursor: "pointer",
      padding: "0.5rem 0.75rem",
      "&:hover": {
        backgroundColor: "#374151", // gray-700
      },
    }),
    input: (baseStyles: Record<string, unknown>) => ({
      ...baseStyles,
      color: "#f9fafb", // gray-50
    }),
    placeholder: (baseStyles: Record<string, unknown>) => ({
      ...baseStyles,
      color: "#9ca3af", // gray-400
    }),
    multiValue: (baseStyles: Record<string, unknown>) => ({
      ...baseStyles,
      backgroundColor: "#374151", // gray-700
      borderRadius: "0.375rem",
    }),
    multiValueLabel: (baseStyles: Record<string, unknown>) => ({
      ...baseStyles,
      color: "#f9fafb", // gray-50
    }),
    multiValueRemove: (baseStyles: Record<string, unknown>) => ({
      ...baseStyles,
      color: "#9ca3af", // gray-400
      "&:hover": {
        backgroundColor: "#dc2626", // red-600
        color: "white",
      },
    }),
  };

  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!postText.trim()) {
      setError("Post text cannot be empty");
      return;
    }
    if (isOverLimit) {
      setError(`Post exceeds character limit. Please reduce by ${currentCharCount - CHARACTER_LIMIT} characters.`);
      return;
    }
    if (!session?.user?.id) {
      setError("You must be logged in to create a post");
      return;
    }

    const formData = new FormData();
    formData.append("userId", session?.user?.id);
    formData.append("text", postText);
    formData.append("privacy", privacy);
    formData.append("followers", JSON.stringify(selectedFollowers));
    if (postPhoto) {
      formData.append("photo", postPhoto);
    }

    // Log the form data for debugging
    console.log("Form data being sent:", {
      userId: session?.user?.id,
      text: postText,
      privacy: privacy,
      photo: postPhoto ? postPhoto.name : null,
      followers: selectedFollowers,
    });

    try {
      await createPost(formData);
      // Reset form fields after successful post
      setPostText("");
      setPostPhoto(null);
      // Clear the file input visually
      if (imageInputRef.current) {
        imageInputRef.current.value = "";
      }
      // Refresh posts
      onPostCreated?.();
    } catch (error: unknown) {
      console.error("Error creating post:", error);
      setError(error instanceof Error ? error.message : "Failed to create post. Please try again.");
    }
  };

  const handleGroupPostSubmit = async (e: React.FormEvent, groupId: string) => {
    e.preventDefault();
    setError("");
    if (!postText.trim()) {
      setError("Post text cannot be empty");
      return;
    }
    if (isOverLimit) {
      setError(`Post exceeds character limit. Please reduce by ${currentCharCount - CHARACTER_LIMIT} characters.`);
      return;
    }
    if (!session?.user?.id) {
      setError("You must be logged in to create a post");
      return;
    }

    const formData = new FormData();
    formData.append("userId", session?.user?.id);
    formData.append("groupId", groupId);
    formData.append("text", postText);
    if (postPhoto) {
      formData.append("photo", postPhoto);
    }

    console.log("Group Form data being sent:", {
      userId: session?.user?.id,
      groupId: groupId,
      text: postText,
      photo: postPhoto ? postPhoto.name : null,
    });

    try {
      await createGroupPost(formData);
      setPostText("");
      setPostPhoto(null);
      onPostCreated?.();
    } catch (error: unknown) {
      console.error("Error creating group post:", error);
      setError(
        error instanceof Error ? error.message : "Failed to create group post. Please try again."
      );
    }
  };

  useEffect(() => {
    const fetchUserFollowers = async () => {
      try {
        const userId = session?.user?.id;
        if (!userId) return;
        const data = await fetchFollowers(userId);
        setFollowers(data);
      } catch (err) {
        console.error("Failed to fetch followers", err);
      }
    };
    if (privacy === "private") {
      fetchUserFollowers();
    }
  }, [privacy, session]);

  const followerOptions = (followers ?? []).map((f) => ({
    value: f?.follower_id,
    label: f?.user?.username ?? "Unknown",
  }));

  // Don't render Select components until mounted to prevent hydration issues
  if (!isMounted) {
    return (
      <div className="flex flex-col items-center justify-center p-2 sm:p-4 w-full">
        <div className="w-full min-w-[200px] max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl xl:max-w-2xl mx-auto">
          <form className="flex flex-col gap-3 sm:gap-4 w-full bg-white dark:bg-gray-900 p-3 sm:p-4 md:p-6 rounded-xl shadow-md border border-gray-200 dark:border-gray-700">
            <textarea
              id="addPost-text"
              placeholder="What's on your mind?"
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              rows={3}
              className="border border-gray-300 dark:border-gray-600 p-2 sm:p-3 rounded-xl w-full bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none text-sm sm:text-base"
            />
            <div className="flex gap-2 sm:gap-4 flex-wrap">
              <button
                type="button"
                className="px-3 py-2 text-xs sm:text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                Add Media
              </button>
            </div>
            <button
              type="submit"
              className="bg-blue-500 hover:bg-blue-600 text-white p-2 sm:p-3 rounded-xl w-full transition-colors font-medium text-sm sm:text-base"
            >
              Post
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center p-2 sm:p-4 w-full">
      {/* Container with responsive width starting at 200px */}
      <div className="w-full min-w-[200px] max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl xl:max-w-2xl mx-auto">
        <form
          onSubmit={
            showPrivacy
              ? handlePostSubmit
              : (e) => handleGroupPostSubmit(e, groupId || "")
          }
          className="flex flex-col gap-3 sm:gap-4 w-full bg-white dark:bg-gray-900 p-3 sm:p-4 md:p-6 rounded-xl shadow-md border border-gray-200 dark:border-gray-700"
        >
          <div className="relative">
            <textarea
              id="addPost-text"
              placeholder="What's on your mind?"
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              maxLength={CHARACTER_LIMIT}
              rows={3}
              className={`border p-2 sm:p-3 rounded-xl w-full bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 resize-none text-sm sm:text-base ${
                isOverLimit 
                  ? 'border-red-500 dark:border-red-500 focus:ring-red-400' 
                  : 'border-gray-300 dark:border-gray-600 focus:ring-blue-400'
              }`}
            />
            
            {/* Character Count Indicator */}
            <div className="flex justify-between items-center mt-2 text-xs sm:text-sm">
              <div className={`font-medium ${
                isOverLimit 
                  ? 'text-red-500' 
                  : charactersRemaining <= 50 
                    ? 'text-yellow-500' 
                    : 'text-gray-500 dark:text-gray-400'
              }`}>
                {currentCharCount > 0 && (
                  <>
                    {currentCharCount} / {CHARACTER_LIMIT} characters
                    {charactersRemaining < 0 && (
                      <span className="ml-2 font-semibold">
                        ({Math.abs(charactersRemaining)} over limit)
                      </span>
                    )}
                  </>
                )}
              </div>
              
              {/* Progress Bar */}
              {currentCharCount > 0 && (
                <div className="flex-1 max-w-32 ml-4">
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                    <div 
                      className={`h-1.5 rounded-full transition-all duration-200 ${
                        isOverLimit 
                          ? 'bg-red-500' 
                          : charactersRemaining <= 50 
                            ? 'bg-yellow-500' 
                            : 'bg-blue-500'
                      }`}
                      style={{ 
                        width: `${Math.min((currentCharCount / CHARACTER_LIMIT) * 100, 100)}%` 
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
          
          <div className="flex gap-2 sm:gap-4 flex-wrap">
            <button
              type="button"
              onClick={() => {
                if (showImageInput) {
                  setPostPhoto(null);
                  if (imageInputRef.current) {
                    imageInputRef.current.value = "";
                  }
                }
                setShowImageInput(!showImageInput);
              }}
              className="px-3 py-2 text-xs sm:text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              {showImageInput ? "Remove Media" : "Add Media"}
            </button>
          </div>
          {showImageInput && (
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  setPostPhoto(e.target.files[0]);
                }
              }}
              className="border border-gray-300 dark:border-gray-600 p-2 rounded-xl w-full bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
            />
          )}
          {showPrivacy && (
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 sm:p-4 border border-gray-200 dark:border-gray-600">
              <label className="block mb-3 text-gray-700 dark:text-gray-300 text-sm sm:text-base font-medium">
                Post Privacy
              </label>
              <div className="bg-white dark:bg-gray-700 rounded-xl border border-gray-300 dark:border-gray-600">
                <Select
                  instanceId="privacy-select"
                  className="basic-single text-sm"
                  classNamePrefix="select"
                  options={privacyOptions}
                  name="privacy"
                  onChange={(option) => setPrivacy(option?.value || "public")}
                  value={privacyOptions.find(
                    (option) => option.value === privacy
                  )}
                  styles={isDarkMode ? darkCustomStyles : customStyles}
                  isSearchable={false}
                />
              </div>
              {privacy === "private" && (
                <div className="mt-4">
                  <label className="block mb-3 text-gray-700 dark:text-gray-300 text-sm sm:text-base font-medium">
                    Choose Followers
                  </label>
                  <div className="bg-white dark:bg-gray-700 rounded-xl border border-gray-300 dark:border-gray-600">
                    <Select
                      instanceId="followers-select"
                      isMulti
                      name="followers"
                      options={followerOptions}
                      className="basic-multi-select text-sm"
                      classNamePrefix="select"
                      onChange={(selectedOptions) =>
                        setSelectedFollowers(
                          selectedOptions.map((opt) => opt.value)
                        )
                      }
                      value={followerOptions.filter((opt) =>
                        selectedFollowers.includes(opt.value)
                      )}
                      styles={isDarkMode ? darkCustomStyles : customStyles}
                      isSearchable={false}
                      placeholder="Select followers..."
                    />
                  </div>
                </div>
              )}
            </div>
          )}
          {error && (
            <p className="text-red-500 text-sm bg-red-50 dark:bg-red-900/20 p-2 rounded-lg border border-red-200 dark:border-red-800">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={isOverLimit}
            className={`p-2 sm:p-3 rounded-xl w-full transition-colors font-medium text-sm sm:text-base ${
              isOverLimit
                ? 'bg-gray-400 cursor-not-allowed text-gray-200'
                : 'bg-blue-500 hover:bg-blue-600 text-white'
            }`}
          >
            Post
          </button>
        </form>
      </div>
    </div>
  );
}