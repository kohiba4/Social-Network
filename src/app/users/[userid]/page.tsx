"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Profile from "@/components/ProfileComponent";
import { ProfileData, FollowRequest } from "@/lib/api";
import { useParams } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import Particles from "@/components/ui/Particles";

export default function Page() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const { userid } = useParams();
  const [followStatus, setFollowStatus] = useState<
    "Follow" | "Requested" | "Following"
  >("Follow");

  const [, setFollowRequest] = useState<FollowRequest | null>(
    null,
  ); // not used?

  useEffect(() => {
    // Wait for session to finish loading before checking authentication
    if (status === "loading") return;
    
    if (!session) {
      router.push("/api/auth/login");
      return;
    }

    // Fetch full profile data from backend
    const fetchProfile = async () => {
      try {
        const response = await fetch(
          `http://localhost:8080/api/profile/${userid}`,
          {
            credentials: "include",
            headers: {
              "X-User-ID": session.user?.id || "",
            },
          },
        );

        if (response.ok) {
          const data = await response.json();
          setProfileData(data);

          // Set initial follow status based on the profile data
          if (data.isFollowing) {
            setFollowStatus("Following");
          } else if (data.hasRequestedFollow) {
            setFollowStatus("Requested");
          } else {
            setFollowStatus("Follow");
          }
        } else {
          console.error("Failed to fetch profile data");
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [session, router, status, userid]);

  const handleFollowToggle = async () => {
    console.log(
      "Toggling follow status for user:",
      profileData?.id,
      session?.user?.id,
    );
    if (!session || !profileData) return;
    console.log("Follow status before toggle:", followStatus);
    try {
      const response = await fetch(
        `http://localhost:8080/api/profile/${profileData.id}/follow`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "X-User-ID": session.user?.id || "",
          },
        },
      );
      if (response.ok) {
        const data = await response.json();
        // Update follow status immediately based on response
        if (data.isFollowing) {
          setFollowStatus("Following");
        } else if (data.hasRequestedFollow) {
          setFollowStatus("Requested");
        } else {
          setFollowStatus("Follow");
        }

        // Update profile data with new follower count
        setProfileData((prevData) => ({
          ...prevData!,
          followers: data.followers,
        }));
        setFollowRequest(data);
      } else {
        console.error("Failed to update follow status");
      }
    } catch (error) {
      console.error("Error toggling follow status:", error);
    }
  };

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-gray-500">Profile data not found.</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen relative">
      {/* Background Particles Effect */}
      <div className="absolute inset-0 z-0">
        <Particles
          particleColors={['#3B82F6', '#2563EB']}
          particleCount={200}
          particleSpread={10}
          speed={0.1}
          particleBaseSize={100}
          moveParticlesOnHover={false}
          alphaParticles={false}
          disableRotation={false}
        />
      </div>

      {/* Header (Sticky) */}
      <header className="sticky top-0 z-50 flex h-16 shrink-0 items-center gap-2 border-b bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm px-4 rounded-b-xl shadow">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbPage>User Profile</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      {/* Main Content Scrollable */}
      <main className="flex-1 overflow-auto relative z-10">
        <Profile
          profile={profileData}
          isOwnProfile={false}
          isUploading={false}
          onFollowToggle={handleFollowToggle}
          followStatus={followStatus}
        />
      </main>
    </div>
  )
}
