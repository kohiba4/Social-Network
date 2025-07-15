"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  UserCircleIcon,
  PencilIcon,
  PhotoIcon,
  HeartIcon,
  ChatBubbleLeftIcon,
  EyeIcon,
  MapPinIcon,
  PlayIcon,
  UserGroupIcon,
  XMarkIcon,
  ChartBarIcon,
  CameraIcon,
} from "@heroicons/react/24/outline";
import Image from "next/image";

interface ProfileData {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  about: string;
  pfp: string;
  cover: string;
  isPrivate: boolean;
  createdAt: string;
}

interface PostData {
  id: number;
  image: string;
  caption: string;
  likes: number;
  comments: number;
}

export default function Page() {
  const { data: session } = useSession();
  const router = useRouter();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [activeTab, setActiveTab] = useState("posts");
  const [posts] = useState<PostData[]>([]);
  // const [posts, setPosts] = useState<PostData[]>([]);

  // Popup and edit states
  const [showEditPopup, setShowEditPopup] = useState(false);
  const [editActiveTab, setEditActiveTab] = useState("edit");
  const [editFormData, setEditFormData] = useState({
    firstName: "",
    lastName: "",
    about: "",
    username: "",
  });

  useEffect(() => {
    if (!session) {
      router.push("/api/auth/login");
      return;
    }

    if (!session.user?.id) {
      console.error(" No user ID in session:", session);
      return;
    }

    // Fetch full profile data from backend
    const fetchProfile = async () => {
      try {
        console.log(" fetching profile for user:", session.user?.id);

        const url = `http://localhost:8080/api/profile/${session.user?.id}?userId=${session.user?.id}`;
        console.log("📡 Request URL:", url);

        const response = await fetch(url, {
          credentials: "include",
          headers: {
            "X-User-ID": session.user?.id || "",
            "Content-Type": "application/json",
          },
        });

        console.log("📡 Response status:", response.status);
        console.log("📡 Response ok:", response.ok);

        if (response.ok) {
          const data = await response.json();
          console.log("✅ Profile data received:", data);
          setProfileData(data);
          // Initialize edit form with current data
          setEditFormData({
            firstName: data.firstName || "",
            lastName: data.lastName || "",
            about: data.about || "",
            username: data.username || "",
          });
        } else {
          const errorText = await response.text();
          console.error("❌ Failed to fetch profile data:", {
            status: response.status,
            statusText: response.statusText,
            error: errorText,
          });
        }
      } catch (error) {
        console.error("💥 Network error fetching profile:", error);
      }
    };

    fetchProfile();
  }, [session, router]);

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    type: "avatar" | "cover" = "avatar"
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!session) {
      alert("You must be logged in to upload an image.");
      return;
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file.");
      return;
    }

    // Validate file size (e.g., max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert("File size must be less than 5MB.");
      return;
    }

    setIsUploading(true);
    const formData = new FormData();

    formData.append("firstName", profileData?.firstName || "");
    formData.append("lastName", profileData?.lastName || "");
    formData.append("about", profileData?.about || "");
    formData.append("username", profileData?.username || "");
    formData.append("isPrivate", profileData?.isPrivate ? "true" : "false");

    // Use the correct field name for the backend
    if (type === "avatar") {
      formData.append("avatar", file);
    } else {
      formData.append("cover", file);
    }

    console.log("Uploading file:", {
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      uploadType: type,
      firstName: profileData?.firstName,
      lastName: profileData?.lastName,
    });

    try {
      const response = await fetch(
        `http://localhost:8080/api/profile/edit?userId=${session.user?.id}`,
        {
          method: "PUT",
          body: formData,
          credentials: "include",
          headers: {
            "X-User-ID": session.user?.id || "",
            // Don't set Content-Type when using FormData - let the browser set it
          },
        }
      );
      console.log("Content-Type:", response.headers.get("Content-Type"));

      console.log("Response status:", response.status);

      if (response.ok) {
        const result = await response.json();
        console.log("Upload successful:", result);

        // Update the profile data with the new image
        if (type === "avatar" && result.pfp) {
          setProfileData((prev) =>
            prev ? { ...prev, pfp: result.pfp } : null
          );
        }

        // Refresh the page to show the new image
        window.location.reload();
      } else {
        const errorText = await response.text();
        console.error("Upload failed:", {
          status: response.status,
          statusText: response.statusText,
          error: errorText,
        });
        alert(
          `Failed to upload ${type} image: ${response.status} ${response.statusText}`
        );
      }
    } catch (error) {
      console.error(`Error uploading ${type} image:`, error);
      alert(`Network error while uploading ${type} image. Please try again.`);
    } finally {
      setIsUploading(false);
      // Reset the input value to allow re-uploading the same file
      event.target.value = "";
    }
  };

  const handleProfileUpdate = async () => {
    if (!session) return;

    try {
      const response = await fetch(
        `http://localhost:8080/api/profile/edit?userId=${session.user?.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "X-User-ID": session.user?.id || "",
          },
          credentials: "include",
          body: JSON.stringify(editFormData),
        }
      );

      if (response.ok) {
        const updatedData = await response.json();
        setProfileData(updatedData);
        setShowEditPopup(false);
        alert("Profile updated successfully!");
      } else {
        alert("Failed to update profile");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Error updating profile");
    }
  };

  if (!session) {
    return null;
  }

  // Get user data
  const userName =
    profileData?.firstName && profileData?.lastName
      ? `${profileData.firstName} ${profileData.lastName}`
      : session.user?.name || "";
  const userEmail = profileData?.email || session.user?.email || "";
  const userImage = profileData?.pfp || session.user?.image || "";
  const userAbout = profileData?.about || "";
  // const username = profileData?.username || "";
  const joinDate = profileData?.createdAt
    ? new Date(profileData.createdAt).toLocaleDateString()
    : "";

  // Get initials for fallback
  const getInitials = (name: string) => {
    if (!name) return "";
    return name
      .split(" ")
      .map((n) => n.charAt(0).toUpperCase())
      .join("")
      .slice(0, 2);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "posts":
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <div
                key={post.id}
                className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="relative h-48 bg-gray-200">
                  <div className="absolute inset-0 flex items-center justify-center text-gray-500">
                    <PhotoIcon className="w-16 h-16" />
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-gray-800 mb-2">{post.caption}</p>
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <span className="flex items-center space-x-1">
                      <HeartIcon className="w-4 h-4" />
                      <span>{post.likes}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <ChatBubbleLeftIcon className="w-4 h-4" />
                      <span>{post.comments}</span>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        );

      case "photos":
        return (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            <div className="text-center text-gray-500 py-8">
              No photos available
            </div>
          </div>
        );

      case "videos":
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="text-center text-gray-500 py-8">
              No videos available
            </div>
          </div>
        );

      case "groups":
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="text-center text-gray-500 py-8">
              No groups available
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const renderEditContent = () => {
    switch (editActiveTab) {
      case "edit":
        return (
          <div className="space-y-6">
            {/* Profile Image Upload */}
            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Profile Picture
              </h3>
              <div className="flex items-center space-x-6">
                <div className="relative">
                  {userImage ? (
                    <Image
                      src={`http://localhost:8080/${userImage}`}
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
                    <CameraIcon className="w-4 h-4 mr-2" />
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
                    <p className="text-sm text-gray-500 mt-2">Uploading...</p>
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
                  <div className="absolute inset-0 bg-black opacity-30"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-white font-medium">
                      Current Cover
                    </span>
                  </div>
                </div>
                <label className="inline-flex items-center px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg cursor-pointer transition-colors">
                  <CameraIcon className="w-4 h-4 mr-2" />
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
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Profile Information
              </h3>
              <div className="space-y-4">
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
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        username: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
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

            {/* Save Button */}
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowEditPopup(false)}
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
        );

      case "insights":
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Profile Analytics
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">0</div>
                  <div className="text-sm text-gray-600">Profile Views</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {posts.length}
                  </div>
                  <div className="text-sm text-gray-600">Total Posts</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">0</div>
                  <div className="text-sm text-gray-600">Followers</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Account Information
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Account Created:</span>
                  <span className="font-medium">{joinDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Email:</span>
                  <span className="font-medium">{userEmail}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Account Type:</span>
                  <span className="font-medium">Standard</span>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100">
      {/* Container 1: Cover Image */}
      <div className="relative w-full">
        <div className="h-48 sm:h-56 lg:h-72 xl:h-80 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 relative w-full">
          <div className="absolute inset-0 bg-black opacity-30"></div>
        </div>
      </div>

      {/* Container 2: Profile Information */}
      <div className="relative bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative -mt-16 pb-8">
            <div className="flex flex-col sm:flex-row sm:items-end sm:space-x-6">
              {/* User Image */}
              <div className="relative">
                {userImage ? (
                  <div className="relative">
                    <Image
                      src={`http://localhost:8080/${userImage}`}
                      alt={`${userName}'s profile`}
                      width={128}
                      height={128}
                      className="w-32 h-32 sm:w-36 sm:h-36 lg:w-40 lg:h-40 rounded-full object-cover border-4 border-white shadow-xl"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                        e.currentTarget.nextElementSibling?.classList.remove(
                          "hidden"
                        );
                      }}
                    />
                  </div>
                ) : (
                  <div className="w-32 h-32 sm:w-36 sm:h-36 lg:w-40 lg:h-40 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-3xl border-4 border-white shadow-xl">
                    {getInitials(userName) || (
                      <UserCircleIcon className="w-16 h-16" />
                    )}
                  </div>
                )}
              </div>

              {/* Profile Info */}
              <div className="mt-6 sm:mt-0 flex-1">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                  {/* User name and username */}
                  <div className="mb-4 sm:mb-0 ">
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-1">
                      {userName || "Loading..."}
                    </h1>
                    <div className="text-gray-600">
                      <span>@{profileData?.username || "username"}</span>
                    </div>
                  </div>

                  {/* Edit Profile Button */}
                  <div>
                    <button
                      onClick={() => setShowEditPopup(true)}
                      className="flex items-center space-x-2 text-black px-3 py-3 rounded-full font-semibold shadow hover:bg-gray-50 transition-colors"
                    >
                      <PencilIcon className="w-5 h-5" />
                      <span>Edit Profile</span>
                    </button>
                  </div>
                </div>

                {/* About section */}
                <div className="mt-4">
                  <p className="text-gray-600">{userAbout}</p>
                </div>

                {/* Join date and email Need to work the Joined part */}
                <div className="mt-4 space-y-1 text-sm text-gray-500">
                  <div className="flex items-center space-x-2">
                    <MapPinIcon className="w-4 h-4" />
                    <span>Joined {joinDate || "unknown date"}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <EyeIcon className="w-4 h-4" />
                    <span>{userEmail || "unknown email"}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Container 3: Tabs and Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab Navigation */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="flex space-x-8">
            {[
              { key: "posts", label: "Posts", icon: PhotoIcon },
              { key: "photos", label: "Photos", icon: PhotoIcon },
              { key: "videos", label: "Videos", icon: PlayIcon },
              { key: "groups", label: "Groups", icon: UserGroupIcon },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.key
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="min-h-96">{renderTabContent()}</div>
      </div>

      {/* Edit Profile Popup */}
      {showEditPopup && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50 p-4"
          style={{ backgroundColor: "#00000091" }}
        >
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
                      onClick={() => setShowEditPopup(false)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <XMarkIcon className="w-6 h-6" />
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
                      <PencilIcon className="w-5 h-5" />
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
                    <div className="flex items-center space-x-3">
                      <ChartBarIcon className="w-5 h-5" />
                      <span>Insights</span>
                    </div>
                  </button>
                </nav>
              </div>

              {/* Main Content */}
              <div className="flex-1 overflow-y-auto">
                <div className="p-6">{renderEditContent()}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
