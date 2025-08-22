"use client";
import { useSession } from "next-auth/react";
import type React from "react";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import Profile from "@/components/ProfileComponent";
import EditProfilePopup from "@/components/EditProfilePopup";
import type { ProfileData } from "@/lib/api";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

type EditFormData = {
  firstName: string;
  lastName: string;
  username?: string;
  about?: string;
  avatarFile?: File;
  coverFile?: File;
};

export default function Page() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const userId = session?.user?.id;

  console.log("user session in profile page", userId);

  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [isPrivate, setIsPrivate] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [showEditPopup, setShowEditPopup] = useState(false);

  useEffect(() => {
    if (status === "loading") return; // Wait for session to load
    if (!session?.user?.id) {
      router.push("/");
      return;
    }

    const fetchProfile = async () => {
      setIsLoading(true);
      try {
        const url = `http://localhost:8080/api/profile/${session.user.id}?userId=${session.user.id}`;
        const response = await fetch(url, {
          credentials: "include",
          headers: {
            "X-User-ID": session.user.id ?? "",
          },
        });

        if (response.ok) {
          const data = await response.json();
          setProfileData(data);
          // Handle both snake_case and camelCase formats
          setIsPrivate(data.is_private || data.isPrivate || false);
        } else {
          console.error("Failed to fetch profile data:", await response.text());
        }
      } catch (error) {
        console.error("Network error fetching profile:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [session, status, router]);

  if (isLoading || !session) {
    return (
      <div className="flex flex-col h-screen">
        {/* Header */}
        <header className="sticky top-0 z-50 flex h-16 shrink-0 items-center gap-2 border-b bg-white dark:bg-gray-900 px-4 rounded-b-xl shadow">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbPage>Profile</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>

        <main className="flex-1 overflow-auto">
          <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading profile...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="flex flex-col h-screen">
        {/* Header */}
        <header className="sticky top-0 z-50 flex h-16 shrink-0 items-center gap-2 border-b bg-white dark:bg-gray-900 px-4 rounded-b-xl shadow">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbPage>Profile</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>

        <main className="flex-1 overflow-auto">
          <div className="flex items-center justify-center h-full">
            <div className="text-gray-500">Profile data not found.</div>
          </div>
        </main>
      </div>
    );
  }

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    type: "avatar" | "cover" = "avatar"
  ) => {
    const file = event.target.files?.[0];
    if (!file || !session) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("File size must be less than 5MB.");
      return;
    }

    setIsUploading(true);

    const formData = new FormData();
    formData.append("firstName", profileData.firstName || "");
    formData.append("lastName", profileData.lastName || "");
    formData.append("about", profileData.about || "");
    formData.append("username", profileData.username || "");
    formData.append("isPrivate", profileData.isPrivate ? "true" : "false");
    formData.append(type === "avatar" ? "avatar" : "cover", file);

    try {
      const response = await fetch(
        `http://localhost:8080/api/profile/edit?userId=${session.user.id}`,
        {
          method: "PUT",
          body: formData,
          credentials: "include",
          headers: {
            "X-User-ID": session.user.id ?? "",
          },
        }
      );

      if (response.ok) {
        const result = await response.json();
        if (type === "avatar" && result.pfp) {
          setProfileData((prev) =>
            prev ? { ...prev, pfp: result.pfp } : null
          );
        } else if (type === "cover" && result.cover) {
          setProfileData((prev) =>
            prev ? { ...prev, cover: result.cover } : null
          );
        }
        window.location.reload();
      } else {
        alert(`Failed to upload ${type} image: ${await response.text()}`);
      }
    } catch (error) {
      console.error(`Error uploading ${type} image:`, error);
      alert(`Network error while uploading ${type} image.`);
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const handleProfileUpdate = async (formData: EditFormData) => {
    if (!session) return;

    // Only set uploading if there's a file
    if (formData.avatarFile) {
      setIsUploading(true);
    }

    const submitData = new FormData();
    submitData.append("firstName", formData.firstName);
    submitData.append("lastName", formData.lastName);
    submitData.append("about", formData.about || "");
    submitData.append("username", formData.username || "");
    submitData.append("isPrivate", isPrivate ? "true" : "false");

    // Add file if selected
    if (formData.avatarFile) {
      submitData.append("avatar", formData.avatarFile);
    }

    // Add cover file if selected
    if (formData.coverFile) {
      submitData.append("cover", formData.coverFile);
    }

    try {
      const response = await fetch(
        `http://localhost:8080/api/profile/edit?userId=${session.user.id}`,
        {
          method: "PUT",
          body: submitData,
          credentials: "include",
          headers: {
            "X-User-ID": session.user.id ?? "",
          },
        }
      );

      if (response.ok) {
        const result = await response.json();

        // ✅ Preserve existing data and merge with updates
        setProfileData((prev) => ({
          ...prev,
          ...result,
          // Preserve these fields if they're missing from the response
          postsCount: result.postsCount ?? prev?.postsCount ?? 0,
          followers: result.followers ?? prev?.followers ?? 0,
          following: result.following ?? prev?.following ?? 0,
          posts: result.posts ?? prev?.posts ?? [],
        }));

        router.refresh();

        setShowEditPopup(false);
      } else {
        throw new Error("Failed to update profile");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
    } finally {
      // Only reset uploading if we were uploading
      if (formData.avatarFile) {
        setIsUploading(false);
      }
    }
  };

  const handleVisibilityToggle = async () => {
    if (!session) return;
    const newPrivacyStatus = !isPrivate;

    const formData = new FormData();
    formData.append("firstName", profileData.firstName);
    formData.append("lastName", profileData.lastName);
    formData.append("about", profileData.about);
    formData.append("username", profileData.username);
    formData.append("isPrivate", newPrivacyStatus ? "true" : "false");

    try {
      const response = await fetch(
        `http://localhost:8080/api/profile/edit?userId=${session.user.id}`,
        {
          method: "PUT",
          body: formData,
          credentials: "include",
          headers: {
            "X-User-ID": session.user.id ?? "",
          },
        }
      );

      if (response.ok) {
        const updated = await response.json();
        // Preserve existing data that might not be returned from the edit endpoint
        setProfileData((prevData) => ({
          ...prevData,
          ...updated,
          // Ensure these fields are preserved if they exist in the previous data
          followers: updated.followers ?? prevData?.followers ?? 0,
          following: updated.following ?? prevData?.following ?? 0,
          posts: updated.posts ?? prevData?.posts ?? 0,
          isPrivate: newPrivacyStatus,
        }));
        setIsPrivate(newPrivacyStatus);
      } else {
        console.error("Failed to toggle visibility");
      }
    } catch (error) {
      console.error("Error toggling visibility:", error);
    }
  };

  console.log("profile data", profileData);

  return (
    <div className="flex flex-col h-screen relative">
      {/* Header (Sticky) */}
      <header className="sticky top-0 flex h-16 shrink-0 items-center gap-2 border-b bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm px-4 rounded-b-xl shadow">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbPage>Profile</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      {/* Main Content Scrollable */}
      <main className="flex-1 overflow-auto relative z-10">
        <Profile
          profile={profileData}
          isOwnProfile={true}
          isUploading={isUploading}
          onUploadImage={handleImageUpload}
          onEditProfile={() => setShowEditPopup(true)}
          onPrivacyToggle={handleVisibilityToggle}
          isPrivate={isPrivate}
        />

        {showEditPopup && (
          <EditProfilePopup
            profileData={profileData}
            onClose={() => setShowEditPopup(false)}
            isUploading={isUploading}
            // handleAvatarSelect={handleAvatarSelect}
            handleProfileUpdate={handleProfileUpdate}
            isPrivate={isPrivate}
            setIsPrivate={setIsPrivate}
          />
        )}
      </main>
    </div>
  );
}
