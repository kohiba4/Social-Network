"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Profile from "@/components/ProfileComponent";
import EditProfilePopup from "@/components/EditProfilePopup";
import { UserCircleIcon, PencilIcon, PhotoIcon } from '@heroicons/react/24/outline';
import Image from "next/image";
import { ProfileData, Post } from "@/lib/api";
import {
  Heart,
  MessageCircle,
  // Share,
  Eye,
  TrendingUp,
  Settings,
  Camera,
  // CameraIcon,
  X,
  Edit,
  BarChart,
} from "lucide-react";

// interface ProfileData {
//   id: number;
//   firstName: string;
//   lastName: string;
//   email: string;
//   username: string;
//   about: string;
//   pfp: string;
//   cover: string;
//   isPrivate: boolean;
// }

// interface PostData {
//   id: number;
//   image: string;
//   caption: string;
//   likes: number;
//   comments: number;
// }

export default function Page() {
  const { data: session } = useSession();
  const router = useRouter();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [activeTab, setActiveTab] = useState("posts");
  const [posts] = useState<Post[]>([]);
  const [isPrivate, setIsPrivate] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(true);
  // const [isPublic, setIsPublic] = useState(true);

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
      router.push("/");
      return;
    }

    if (!session.user?.id) {
      console.error(" No user ID in session:", session);
      return;
    }

    // Fetch full profile data from backend
    const fetchProfile = async () => {
      setIsLoading(true);
      try {
        console.log(" fetching profile for user:", session.user?.id);

        const url = `http://localhost:8080/api/profile/${session.user?.id}?userId=${session.user?.id}`;
        console.log("📡 Request URL:", url);

        const response = await fetch(url, {
          credentials: "include",
          headers: {
            "X-User-ID": session.user?.id || "",
          },
        });

        console.log("📡 Response status:", response.status);
        console.log("📡 Response ok:", response.ok);

        if (response.ok) {
          const data = await response.json();

          console.log("✅ Profile data received:", data);
          console.log("🔒 Privacy setting from database:", data.is_private);
          setProfileData(data);
          setIsPrivate(data.is_private);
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
          console.log("❌ ⭐ Failed to fetch profile data:", {
            status: response.status,
            statusText: response.statusText,
            error: errorText,
          });
        }
      } catch (error) {
        console.error("💥 Network error fetching profile:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [session, router]);

  if (isLoading || isPrivate === null) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  const sanitizeUsername = (username: string) => {
    // Remove all whitespace
    return username.replace(/\s/g, "");
  };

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
          },
        }
      );
      console.log("Content-Type:", response.headers.get("Content-Type"));
      console.log("Response status:", response.status);

      if (response.ok) {
        const result = await response.json();
        console.log("Upload successful:", result);

        // Handle both avatar and cover updates
        if (type === "avatar" && result.pfp) {
          setProfileData((prev) =>
            prev ? { ...prev, pfp: result.pfp } : null
          );
        } else if (type === "cover" && result.cover) {
          setProfileData((prev) =>
            prev ? { ...prev, cover: result.cover } : null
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
        alert(`Failed to upload ${type} image: ${errorText}`);
      }
    } catch (error) {
      console.error(`Error uploading ${type} image:`, error);
      alert(`Network error while uploading ${type} image. Please try again.`);
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const handleProfileUpdate = async () => {
    if (!session) return;

    try {
      console.log("🔄 Updating profile with data:", editFormData);

      const formData = new FormData();
      formData.append("firstName", editFormData.firstName || "");
      formData.append("lastName", editFormData.lastName || "");
      formData.append("about", editFormData.about || "");
      formData.append("username", editFormData.username || "");
      formData.append("isPrivate", isPrivate ? "true" : "false"); // Use the state variable

      const response = await fetch(
        `http://localhost:8080/api/profile/edit?userId=${session.user?.id}`,
        {
          method: "PUT",
          headers: {
            "X-User-ID": session.user?.id || "",
          },
          credentials: "include",
          body: formData,
        }
      );

      if (response.ok) {
        const updatedData = await response.json();
        console.log("✅ Profile updated successfully:", updatedData);
        setProfileData(updatedData);
        setShowEditPopup(false);
        alert("Profile updated successfully!");
      } else {
        const errorText = await response.text();
        console.error("❌ Failed to update profile:", {
          status: response.status,
          statusText: response.statusText,
          error: errorText,
        });
        alert(`Failed to update profile: ${errorText}`);
      }
    } catch (error) {
      console.error("💥 Network error updating profile:", error);
      alert("Network error updating profile. Please try again.");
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
  const userCover = profileData?.cover || "";
  const userAbout = profileData?.about || "";
  const userUsername =
    profileData?.username || session.user?.username || "username";

  // Get initials for fallback
  const getInitials = (name: string) => {
    if (!name) return "";
    return name
      .split(" ")
      .map((n) => n.charAt(0).toUpperCase())
      .join(" ")
      .slice(0, 2);
  };


  const handleVisibilityToggle = async () => {
    if (!session) return;

    try {
      const newPrivateStatus = !isPrivate;

      const formData = new FormData();
      formData.append("firstName", profileData?.firstName || "");
      formData.append("lastName", profileData?.lastName || "");
      formData.append("about", profileData?.about || "");
      formData.append("username", profileData?.username || "");
      formData.append("isPrivate", newPrivateStatus ? "true" : "false");

      const response = await fetch(
        `http://localhost:8080/api/profile/edit?userId=${session.user?.id}`,
        {
          method: "PUT",
          headers: {
            "X-User-ID": session.user?.id || "",
          },
          credentials: "include",
          body: formData,
        }
      );

      if (response.ok) {
        const updatedData = await response.json();
        setProfileData(updatedData);
        setIsPrivate(newPrivateStatus);
        console.log(
          `✅ Profile visibility changed to: ${
            newPrivateStatus ? "Private" : "Public"
          }`
        );
      } else {
        console.error("❌ Failed to update profile visibility");
      }
    } catch (error) {
      console.error("💥 Error toggling profile visibility:", error);
    }
  };
  
 if (!profileData) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-gray-500">Profile data not found.</div>
      </div>
    );
  }
    return (
  <>
  <Profile
    profile={profileData}
    isOwnProfile={true}
    isUploading={isUploading}
    onUploadImage={handleImageUpload}
      onEditProfile={() => setShowEditPopup(true)}  // <-- Pass handler here
    onPrivacyToggle={handleVisibilityToggle}
    isPrivate={isPrivate}
  />
    {showEditPopup && (
      <EditProfilePopup
        profileData={profileData}
        onClose={() => setShowEditPopup(false)}
        isUploading={isUploading}
        handleImageUpload={handleImageUpload}
        handleProfileUpdate={handleProfileUpdate}
        isPrivate={isPrivate}
        setIsPrivate={setIsPrivate}
      />
    )}
    </>
  );
}
