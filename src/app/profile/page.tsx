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
  // return (
  //   <div className="min-h-screen bg-gray-50">
  //     <div className="max-w-screen mx-auto">
  //       {/* Cover Image */}
  //       <div className="relative h-64 w-full">
  //         <div className="w-full h-full">
  //           <div className="absolute inset-0">
  //             {userCover ? (
  //               <Image
  //                 src={`http://localhost:8080/${userCover}`}
  //                 alt={`${userName}'s cover`}
  //                 width={128}
  //                 height={128}
  //                 className="w-full h-full object-cover"
  //               />
  //             ) : (
  //               <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-2xl">
  //                 {getInitials(userName)}
  //               </div>
  //             )}
  //           </div>
  //         </div>
  //       </div>

  //       {/* Profile Section */}
  //       <div className="relative px-6 pb-6">
  //         {/* Profile Photo */}
  //         <div className="absolute -top-16 left-6">
  //           <div className="w-32 h-32 border-4 border-white rounded-full overflow-hidden bg-white">
  //             {userImage ? (
  //               <Image
  //                 src={`http://localhost:8080/${userImage}`}
  //                 alt={`${userName}'s profile`}
  //                 width={128}
  //                 height={128}
  //                 className="w-full h-full object-cover"
  //               />
  //             ) : (
  //               <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-2xl">
  //                 {getInitials(userName)}
  //               </div>
  //             )}
  //           </div>
  //         </div>

  //         {/* Edit Profile Button */}
  //         <div className="flex justify-end pt-4">
  //           <button
  //             onClick={() => setShowEditPopup(true)}
  //             className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
  //           >
  //             Edit Profile
  //           </button>
  //         </div>

  //         {/* User Info */}
  //         <div className="mt-4 ml-36">
  //           <h1 className="text-3xl font-bold text-gray-900">
  //             {userName || "Loading..."}
  //           </h1>
  //           <p className="text-gray-600 mt-1">@{userUsername}</p>
  //           <p className="mt-3 text-gray-800">{userAbout || ""}</p>

  //           {/* Social Stats */}
  //           <div className="flex gap-6 mt-4 text-black">
  //             <div className="text-center">
  //               <div className="font-bold text-lg">0</div>
  //               <div className="text-black text-sm">Followers</div>
  //             </div>
  //             <div className="text-center">
  //               <div className="font-bold text-lg">0</div>
  //               <div className="text-black text-sm">Following</div>
  //             </div>
  //             <div className="text-center">
  //               <div className="font-bold text-lg">{posts.length}</div>
  //               <div className="text-black text-sm">Posts</div>
  //             </div>
  //           </div>
  //         </div>
  //       </div>

  //       {/* Main Content Area */}
  //       <div className="flex gap-6 px-6">
  //         {/* Left Content */}
  //         <div className="flex-1">
  //           <div className="w-full">
  //             <div className="grid w-full grid-cols-3 bg-gray-100 rounded-lg p-1">
  //               {["posts", "photos", "groups"].map((tab) => (
  //                 <button
  //                   key={tab}
  //                   onClick={() => setActiveTab(tab)}
  //                   className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
  //                     activeTab === tab
  //                       ? "bg-white text-gray-900 shadow-sm"
  //                       : "text-gray-600 hover:text-gray-900"
  //                   }`}
  //                 >
  //                   {tab.charAt(0).toUpperCase() + tab.slice(1)}
  //                 </button>
  //               ))}
  //             </div>

  //             <div className="mt-6">
  //               {activeTab === "posts" && (
  //                 <div className="grid grid-cols-3 gap-4">
  //                   {posts.length > 0 ? (
  //                     posts.map((post) => (
  //                       <div
  //                         key={post.id}
  //                         className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
  //                       >
  //                         <div className="relative aspect-square bg-gray-200">
  //                           <div className="absolute inset-0 flex items-center justify-center text-gray-500">
  //                             <Heart className="w-16 h-16" />
  //                           </div>
  //                         </div>
  //                         <div className="p-4">
  //                           <p className="text-sm text-gray-700 mb-3 line-clamp-2">
  //                             {post.caption}
  //                           </p>
  //                           <div className="flex items-center justify-between text-gray-500">
  //                             <div className="flex items-center gap-1">
  //                               <Heart className="w-4 h-4" />
  //                               <span className="text-xs">{post.likes}</span>
  //                             </div>
  //                             <div className="flex items-center gap-1">
  //                               <MessageCircle className="w-4 h-4" />
  //                               <span className="text-xs">{post.comments}</span>
  //                             </div>
  //                           </div>
  //                         </div>
  //                       </div>
  //                     ))
  //                   ) : (
  //                     <div className="col-span-3 text-center text-gray-500 py-8">
  //                       No posts available
  //                     </div>
  //                   )}
  //                 </div>
  //               )}

  //               {activeTab === "photos" && (
  //                 <div className="grid grid-cols-4 gap-2">
  //                   <div className="col-span-4 text-center text-gray-500 py-8">
  //                     No photos available
  //                   </div>
  //                 </div>
  //               )}

  //               {activeTab === "groups" && (
  //                 <div className="bg-white rounded-lg border border-gray-200">
  //                   <div className="p-6">
  //                     <h3 className="font-semibold mb-4">Groups</h3>
  //                     <p className="text-gray-700">No groups to display.</p>
  //                   </div>
  //                 </div>
  //               )}
  //             </div>
  //           </div>
  //         </div>

  //         {/* Right Sidebar */}
  //         <div className="w-80 space-y-6 text-black">
  //           {/* Privacy Settings */}
  //           <div className="bg-white rounded-lg border border-gray-200">
  //             <div className="p-6">
  //               <h3 className="font-semibold mb-4 flex items-center gap-2">
  //                 <Settings className="w-4 h-4" />
  //                 Privacy Settings
  //               </h3>
  //               <div className="mt-4 p-4 bg-gray-100 rounded-lg">
  //                 <div className="flex items-center justify-between">
  //                   <div>
  //                     <h3 className="font-semibold text-gray-900">
  //                       Profile Visibility
  //                     </h3>
  //                     <p className="text-sm text-gray-600">
  //                       {isPrivate
  //                         ? "Your profile is private"
  //                         : "Your profile is public"}
  //                     </p>
  //                   </div>
  //                   <button
  //                     onClick={() => handleVisibilityToggle()}
  //                     className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
  //                       isPrivate ? "bg-red-600" : "bg-green-600"
  //                     }`}
  //                   >
  //                     <span
  //                       className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
  //                         isPrivate ? "translate-x-6" : "translate-x-1"
  //                       }`}
  //                     />
  //                   </button>
  //                 </div>
  //               </div>
  //             </div>
  //           </div>

  //           {/* Profile Stats */}
  //           <div className="bg-white rounded-lg border border-gray-200">
  //             <div className="p-6">
  //               <h3 className="font-semibold mb-4">Profile Stats</h3>
  //               <div className="space-y-4">
  //                 <div className="flex items-center justify-between">
  //                   <div className="flex items-center gap-2">
  //                     <Eye className="w-4 h-4 text-blue-600" />
  //                     <span className="text-sm">Profile Views</span>
  //                   </div>
  //                   <span className="bg-gray-100 text-gray-800 text-xs font-medium px-2.5 py-0.5 rounded">
  //                     0
  //                   </span>
  //                 </div>
  //                 <div className="flex items-center justify-between">
  //                   <div className="flex items-center gap-2">
  //                     <TrendingUp className="w-4 h-4 text-green-600" />
  //                     <span className="text-sm">Post Engagement</span>
  //                   </div>
  //                   <span className="bg-gray-100 text-gray-800 text-xs font-medium px-2.5 py-0.5 rounded">
  //                     0
  //                   </span>
  //                 </div>
  //               </div>
  //             </div>
  //           </div>
  //         </div>
  //       </div>
  //     </div>

  //     {/* Edit Profile Popup */}
  //     {showEditPopup && (
  //       <div className="fixed inset-0 flex items-center justify-center z-50 p-4 bg-opacity-10 backdrop-blur-sm">
  //         <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
  //           <div className="flex h-[80vh]">
  //             {/* Sidebar */}
  //             <div className="w-64 bg-gray-50 border-r border-gray-200">
  //               <div className="p-6 border-b border-gray-200">
  //                 <div className="flex items-center justify-between">
  //                   <h2 className="text-xl font-semibold text-gray-900">
  //                     Settings
  //                   </h2>
  //                   <button
  //                     onClick={() => setShowEditPopup(false)}
  //                     className="text-gray-400 hover:text-gray-600"
  //                   >
  //                     <X className="w-6 h-6" />
  //                   </button>
  //                 </div>
  //               </div>
  //               <nav className="p-4 space-y-2">
  //                 <button
  //                   onClick={() => setEditActiveTab("edit")}
  //                   className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
  //                     editActiveTab === "edit"
  //                       ? "bg-blue-500 text-white"
  //                       : "text-gray-700 hover:bg-gray-200"
  //                   }`}
  //                 >
  //                   <div className="flex items-center space-x-3">
  //                     <Edit className="w-5 h-5" />
  //                     <span>Edit Profile</span>
  //                   </div>
  //                 </button>
  //                 <button
  //                   onClick={() => setEditActiveTab("insights")}
  //                   className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
  //                     editActiveTab === "insights"
  //                       ? "bg-blue-500 text-white"
  //                       : "text-gray-700 hover:bg-gray-200"
  //                   }`}
  //                 >
  //                   <div className="flex items-center space-x-3 text-black">
  //                     <BarChart className="w-5 h-5" />
  //                     <span>Insights</span>
  //                   </div>
  //                 </button>
  //               </nav>
  //             </div>

  //             {/* Main Content */}
  //             <div className="flex-1 overflow-y-auto">
  //               <div className="p-6">
  //                 {editActiveTab === "edit" && (
  //                   <div className="space-y-6">
  //                     {/* Profile Image Upload */}
  //                     <div className="bg-white rounded-lg p-6 shadow-sm border">
  //                       <h3 className="text-lg font-semibold text-gray-900 mb-4">
  //                         Profile Picture
  //                       </h3>
  //                       <div className="flex items-center space-x-6">
  //                         <div className="relative">
  //                           {userImage ? (
  //                             <Image
  //                               src={`http://localhost:8080/${userImage}`}
  //                               alt="Profile"
  //                               width={80}
  //                               height={80}
  //                               className="w-20 h-20 rounded-full object-cover"
  //                             />
  //                           ) : (
  //                             <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-xl">
  //                               {getInitials(userName)}
  //                             </div>
  //                           )}
  //                         </div>
  //                         <div>
  //                           <label className="inline-flex items-center px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg cursor-pointer transition-colors">
  //                             <Camera className="w-4 h-4 mr-2" />
  //                             Change Photo
  //                             <input
  //                               type="file"
  //                               accept="image/*"
  //                               onChange={(e) => handleImageUpload(e, "avatar")}
  //                               disabled={isUploading}
  //                               className="hidden"
  //                             />
  //                           </label>
  //                           {isUploading && (
  //                             <p className="text-sm text-gray-500 mt-2">
  //                               Uploading...
  //                             </p>
  //                           )}
  //                         </div>
  //                       </div>
  //                     </div>

  //                     {/* Cover Image Upload */}
  //                     <div className="bg-white rounded-lg p-6 shadow-sm border">
  //                       <h3 className="text-lg font-semibold text-gray-900 mb-4">
  //                         Cover Image
  //                       </h3>
  //                       <div className="space-y-4">
  //                         <div className="h-32 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-lg relative overflow-hidden">
  //                           {userCover ? (
  //                             <Image
  //                               src={`http://localhost:8080/${userCover}`}
  //                               alt="Current cover"
  //                               fill
  //                               className="object-cover"
  //                             />
  //                           ) : (
  //                             <>
  //                               <div className="absolute inset-0 bg-black opacity-30"></div>
  //                               <div className="absolute inset-0 flex items-center justify-center">
  //                                 <span className="text-white font-medium">
  //                                   No Cover Image
  //                                 </span>
  //                               </div>
  //                             </>
  //                           )}
  //                         </div>
  //                         <label className="inline-flex items-center px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg cursor-pointer transition-colors">
  //                           <Camera className="w-4 h-4 mr-2" />
  //                           Change Cover
  //                           <input
  //                             type="file"
  //                             accept="image/*"
  //                             onChange={(e) => handleImageUpload(e, "cover")}
  //                             disabled={isUploading}
  //                             className="hidden"
  //                           />
  //                         </label>
  //                       </div>
  //                     </div>

  //                     {/* Profile Information */}
  //                     <div className="bg-white rounded-lg p-6 shadow-sm border">
  //                       <h3 className="text-lg text-black font-semibold mb-4">
  //                         Profile Information
  //                       </h3>
  //                       <div className="space-y-4 text-black">
  //                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
  //                           <div>
  //                             <label className="block text-sm font-medium text-gray-700 mb-2">
  //                               First Name
  //                             </label>
  //                             <input
  //                               type="text"
  //                               value={editFormData.firstName}
  //                               onChange={(e) =>
  //                                 setEditFormData({
  //                                   ...editFormData,
  //                                   firstName: e.target.value,
  //                                 })
  //                               }
  //                               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
  //                             />
  //                           </div>
  //                           <div>
  //                             <label className="block text-sm font-medium text-gray-700 mb-2">
  //                               Last Name
  //                             </label>
  //                             <input
  //                               type="text"
  //                               value={editFormData.lastName}
  //                               onChange={(e) =>
  //                                 setEditFormData({
  //                                   ...editFormData,
  //                                   lastName: e.target.value,
  //                                 })
  //                               }
  //                               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
  //                             />
  //                           </div>
  //                         </div>
  //                         <div>
  //                           <label className="block text-sm font-medium text-gray-700 mb-2">
  //                             Username
  //                           </label>
  //                           <input
  //                             type="text"
  //                             value={editFormData.username}
  //                             onChange={(e) => {
  //                               const sanitizedUsername = sanitizeUsername(
  //                                 e.target.value
  //                               );
  //                               setEditFormData({
  //                                 ...editFormData,
  //                                 username: sanitizedUsername,
  //                               });
  //                             }}
  //                             onBlur={(e) => {
  //                               // Additional validation on blur
  //                               const value = e.target.value;
  //                               if (value.includes(" ")) {
  //                                 alert("Username cannot contain spaces");
  //                                 e.target.focus();
  //                               }
  //                             }}
  //                             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
  //                             placeholder="Enter username (no spaces)"
  //                           />
  //                           <p className="text-xs text-gray-500 mt-1">
  //                             Username cannot contain spaces
  //                           </p>
  //                         </div>
  //                         <div>
  //                           <label className="block text-sm font-medium text-gray-700 mb-2">
  //                             Bio
  //                           </label>
  //                           <textarea
  //                             value={editFormData.about}
  //                             onChange={(e) =>
  //                               setEditFormData({
  //                                 ...editFormData,
  //                                 about: e.target.value,
  //                               })
  //                             }
  //                             rows={4}
  //                             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
  //                             placeholder="Tell us about yourself..."
  //                           />
  //                         </div>
  //                       </div>
  //                     </div>

  //                     <div className="mb-4">
  //                       <label className="flex items-center justify-between">
  //                         <span className="text-sm font-medium text-gray-700">
  //                           Private Profile
  //                         </span>
  //                         <button
  //                           type="button"
  //                           onClick={() => setIsPrivate(!isPrivate)}
  //                           className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
  //                             isPrivate ? "bg-red-600" : "bg-green-600"
  //                           }`}
  //                         >
  //                           <span
  //                             className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
  //                               isPrivate ? "translate-x-6" : "translate-x-1"
  //                             }`}
  //                           />
  //                         </button>
  //                       </label>
  //                       <p className="text-xs text-gray-500 mt-1">
  //                         {isPrivate
  //                           ? "Only followers can see your profile"
  //                           : "Everyone can see your profile"}
  //                       </p>
  //                     </div>

  //                     {/* Save Button */}
  //                     <div className="flex justify-end space-x-3">
  //                       <button
  //                         onClick={() => setShowEditPopup(false)}
  //                         className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
  //                       >
  //                         Cancel
  //                       </button>
  //                       <button
  //                         onClick={handleProfileUpdate}
  //                         className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
  //                       >
  //                         Save Changes
  //                       </button>
  //                     </div>
  //                   </div>
  //                 )}

  //                 {editActiveTab === "insights" && (
  //                   <div className="space-y-6">
  //                     <div className="bg-white rounded-lg p-6 shadow-sm border">
  //                       <h3 className="text-lg font-semibold text-gray-900 mb-4">
  //                         Profile Analytics
  //                       </h3>
  //                       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
  //                         <div className="text-center p-4 bg-blue-50 rounded-lg">
  //                           <div className="text-2xl font-bold text-blue-600">
  //                             0
  //                           </div>
  //                           <div className="text-sm text-gray-600">
  //                             Profile Views
  //                           </div>
  //                         </div>
  //                         <div className="text-center p-4 bg-green-50 rounded-lg">
  //                           <div className="text-2xl font-bold text-green-600">
  //                             {posts.length}
  //                           </div>
  //                           <div className="text-sm text-gray-600">
  //                             Total Posts
  //                           </div>
  //                         </div>
  //                         <div className="text-center p-4 bg-purple-50 rounded-lg">
  //                           <div className="text-2xl font-bold text-purple-600">
  //                             0
  //                           </div>
  //                           <div className="text-sm text-gray-600">
  //                             Followers
  //                           </div>
  //                         </div>
  //                       </div>
  //                     </div>

  //                     <div className="bg-white rounded-lg p-6 shadow-sm border">
  //                       <h3 className="text-lg font-semibold text-gray-900 mb-4">
  //                         Account Information
  //                       </h3>
  //                       <div className="space-y-3 text-sm font-bold">
  //                         <div className="flex justify-between text-black font-bold">
  //                           <span className="text-gray-600">Email:</span>
  //                           <span className="font-medium">{userEmail}</span>
  //                         </div>
  //                         <div className="flex justify-between text-black font-bold">
  //                           <span className="text-black">Account Type:</span>
  //                           <span className="font-medium">Standard</span>
  //                         </div>
  //                       </div>
  //                     </div>
  //                   </div>
  //                 )}
  //               </div>
  //             </div>
  //           </div>
  //         </div>
  //       </div>
  //     )}
  //   </div>
  // );

//   <Profile
//   profile={profileData}
//   isOwnProfile={true}
//   isUploading={isUploading}
//   onUploadImage={handleImageUpload}
//   onEditProfile={() => setShowEditPopup(true)}
//   onPrivacyToggle={handleVisibilityToggle}
// />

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
