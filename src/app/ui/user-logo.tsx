"use client";
import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";

interface ProfileData {
  pfp: string;
  firstName: string;
  lastName: string;
}

export default function UserLogo() {
  const { data: session } = useSession();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [imageError, setImageError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!session?.user?.id) {
      setIsLoading(false);
      return;
    }

    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        const response = await fetch(
          `http://localhost:8080/api/profile/${session.user.id}?userId=${session.user.id}`,
          {
            credentials: "include",
            headers: {
              "X-User-ID": session.user.id || "",
            },
          },
        );

        if (response.ok) {
          const data = await response.json();
          setProfileData(data);
          setImageError(false);
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [session?.user?.id]);

  const getImageUrl = (imagePath: string) => {
    if (!imagePath) return "";
    if (imagePath.startsWith("http")) return imagePath;
    return `http://localhost:8080/${imagePath.startsWith("/") ? imagePath.slice(1) : imagePath}`;
  };

  const getUserInitials = (
    firstName?: string,
    lastName?: string,
    fallbackName?: string,
  ) => {
    if (firstName && lastName) {
      return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    }
    if (fallbackName) {
      const names = fallbackName.split(" ");
      if (names.length >= 2) {
        return `${names[0].charAt(0)}${names[1].charAt(0)}`.toUpperCase();
      }
      return fallbackName.charAt(0).toUpperCase();
    }
    return "U";
  };

  const userImage = profileData?.pfp || session?.user?.pfp || "";
  const sanitizedUserImage = userImage
    ? userImage.replace(/^backend\/pkg\/db\//, "")
    : "";

  const firstName = profileData?.firstName || "";
  const lastName = profileData?.lastName || "";
  const displayName =
    firstName && lastName
      ? `${firstName} ${lastName}`
      : session?.user?.name || session?.user?.username || "User";

  const userInitials = getUserInitials(
    firstName,
    lastName,
    session?.user?.name,
  );

  if (isLoading) {
    return (
      <div className="flex items-center gap-3 w-full">
        <Skeleton className="h-8 w-8 rounded-full" />
        <div className="flex-1 space-y-1">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-2 w-16" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 w-full min-w-0">
      <Avatar className="h-8 w-8 border border-sidebar-border">
        <AvatarImage
          src={
            !imageError && sanitizedUserImage
              ? getImageUrl(sanitizedUserImage)
              : undefined
          }
          alt={`${displayName}'s profile`}
          onError={() => setImageError(true)}
        />
        <AvatarFallback className="bg-sidebar-accent text-sidebar-accent-foreground text-xs font-medium">
          {userInitials}
        </AvatarFallback>
      </Avatar>

      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-sidebar-foreground truncate">
          {displayName}
        </div>
        <div className="text-xs text-sidebar-foreground/70 truncate">
          {session?.user?.email || ""}
        </div>
      </div>
    </div>
  );
}
