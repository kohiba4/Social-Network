"use client";
import { useSession } from "next-auth/react";
import UserLogo from "@/app/ui/user-logo";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Profile from "@/components/ProfileComponent";
import {
  UserCircleIcon,
  PencilIcon,
  PhotoIcon,
} from "@heroicons/react/24/outline";
import Image from "next/image";
import { ProfileData,FollowRequest } from "@/lib/api";
import { useParams } from "next/navigation";
import { set } from "date-fns";

export default function Page() {
  const { data: session } = useSession();
  const router = useRouter();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const { userid } = useParams();
      const [followStatus, setFollowStatus] = useState<
    "Follow" | "Requested" | "Following"
  >("Follow");

  const [followRequest, setFollowRequest] = useState<FollowRequest | null>(null);  // not used?



  console.log("userid:", userid);
  useEffect(() => {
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
          }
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
  }, [session, router]);

  // useEffect(() => {
  //   if (profileData) {
  //     // Initialize follow status based on profile data
  //     if (profileData.isFollowing) {
  //       setFollowStatus("Following");
  //     } else if (profileData.hasRequestedFollow) {
  //       setFollowStatus("Requested");
  //     } else {
  //       setFollowStatus("Follow");
  //     }
  //   }
  // }, [profileData]);

  

  const handleFollowToggle = async () => {
    console.log(
      "Toggling follow status for user:",
      profileData?.id,
      session?.user?.id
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
        }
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
            setProfileData(prevData => ({
                ...prevData!,
                followers: data.followers,
                // isFollowing: data.isFollowing,
                // hasRequestedFollow: data.hasRequestedFollow
            }));
      setFollowRequest(data);
    } else {
      console.error("Failed to update follow status");
    }
    } catch (error) {
      console.error("Error toggling follow status:", error);
    }
  };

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

  // Get initials for fallback
  const getInitials = (name: string) => {
    if (!name) return "";
    return name
      .split(" ")
      .map((n) => n.charAt(0).toUpperCase())
      .join("")
      .slice(0, 2);
  };

  if (!profileData) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-gray-500">Profile data not found.</div>
      </div>
    );
  }

  return (
    <Profile
      profile={profileData}
      isOwnProfile={false}
      isUploading={false}
      onFollowToggle={handleFollowToggle}
       followStatus={followStatus}
    />
  );
}
