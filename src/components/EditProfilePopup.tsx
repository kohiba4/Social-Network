import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Camera, Edit, BarChart, X } from "lucide-react";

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
  handleImageUpload: (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "avatar" | "cover",
  ) => void;
  handleProfileUpdate: () => void;
  isPrivate: boolean;
  setIsPrivate?: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function EditProfilePopup({
  profileData,
  onClose,
  isUploading,
  handleImageUpload,
  handleProfileUpdate,
  isPrivate,
  setIsPrivate,
}: EditProfilePopupProps) {
  // Tabs for edit / insights
  const [editActiveTab, setEditActiveTab] = useState<"edit" | "insights">(
    "edit",
  );

  // Form state initialized from profileData
  const [editFormData, setEditFormData] = useState({
    firstName: profileData.firstName || "",
    lastName: profileData.lastName || "",
    about: profileData.about || "",
    username: profileData.username || "",
  });

  // const [isPrivate, setIsPrivate] = useState(profileData.isPrivate || false);

  // To sync props changes if profileData changes (optional)
  useEffect(() => {
    setEditFormData({
      firstName: profileData.firstName || "",
      lastName: profileData.lastName || "",
      about: profileData.about || "",
      username: profileData.username || "",
    });
    setIsPrivate?.(profileData.isPrivate || false);
  }, [profileData]);

  const userName = `${editFormData.firstName} ${editFormData.lastName}`;

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((n) => n.charAt(0).toUpperCase())
      .join("")
      .slice(0, 2);

  // You can add sanitizeUsername here if needed for username input

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4 bg-opacity-10 backdrop-blur-sm">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        <div className="flex h-[80vh]">
          {/* Sidebar */}
          <div className="w-64 bg-gray-50 border-r border-gray-200">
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
              <button
                onClick={() => setEditActiveTab("insights")}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  editActiveTab === "insights"
                    ? "bg-blue-500 text-white"
                    : "text-gray-700 hover:bg-gray-200"
                }`}
              >
                <div className="flex items-center space-x-3 text-black">
                  <BarChart className="w-5 h-5" />
                  <span>Insights</span>
                </div>
              </button>
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1 overflow-y-auto">
            <div className="p-6">
              {editActiveTab === "edit" && (
                <div className="space-y-6">
                  {/* Profile Image Upload */}
                  <div className="bg-white rounded-lg p-6 shadow-sm border">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Profile Picture
                    </h3>
                    <div className="flex items-center space-x-6">
                      <div className="relative">
                        {profileData.pfp ? (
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
                          Change Photo
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(e, "avatar")}
                            disabled={isUploading}
                            className="hidden"
                          />
                        </label>
                        {isUploading && (
                          <p className="text-sm text-gray-500 mt-2">
                            Uploading...
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Cover Image Upload */}
                  <div className="bg-white rounded-lg p-6 shadow-sm border">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Cover Image
                    </h3>
                    <div className="space-y-4">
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
                          onChange={(e) => handleImageUpload(e, "cover")}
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
                            onChange={(e) =>
                              setEditFormData({
                                ...editFormData,
                                firstName: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Last Name
                          </label>
                          <input
                            type="text"
                            value={editFormData.lastName}
                            onChange={(e) =>
                              setEditFormData({
                                ...editFormData,
                                lastName: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Username
                        </label>
                        <input
                          type="text"
                          value={editFormData.username}
                          onChange={(e) => {
                            // Example sanitizeUsername function, implement as needed
                            const sanitizedUsername = e.target.value.replace(
                              /\s/g,
                              "",
                            );
                            setEditFormData({
                              ...editFormData,
                              username: sanitizedUsername,
                            });
                          }}
                          onBlur={(e) => {
                            const value = e.target.value;
                            if (value.includes(" ")) {
                              alert("Username cannot contain spaces");
                              e.target.focus();
                            }
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Enter username (no spaces)"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Username cannot contain spaces
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Bio
                        </label>
                        <textarea
                          value={editFormData.about}
                          onChange={(e) =>
                            setEditFormData({
                              ...editFormData,
                              about: e.target.value,
                            })
                          }
                          rows={4}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Tell us about yourself..."
                        />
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
                        onClick={() => setIsPrivate(!isPrivate)}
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
                      onClick={handleProfileUpdate}
                      className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                    >
                      Save Changes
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
