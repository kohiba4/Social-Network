// components/ProfilesList.tsx
"use client";

import Link from "next/link";
import UserAvatar from "./UserAvatar";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

export interface Profile {
  id: number;
  username: string;
  name: string;
  about: string;
  pfp: string;
  isPrivate: boolean;
}

interface Props {
  profiles?: Profile[];
}

export default function ProfilesList({ profiles: initialProfiles }: Props) {
  const { data: session } = useSession();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log("Fetching profiles...");
      const response = await fetch("http://localhost:8080/api/profiles", {
        credentials: "include",
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "X-User-ID": session?.user?.id || "",
        },
      });

      console.log("Response status:", response.status);
      console.log("Response ok:", response.ok);

      if (response.ok) {
        const data = await response.json();
        console.log("Fetched profiles:", data);
        setProfiles(data || []);
      } else {
        const errorText = await response.text();
        console.error(
          "Failed to fetch profiles:",
          response.status,
          response.statusText,
          errorText,
        );
        setError(
          `Failed to load profiles: ${response.status} ${response.statusText}`,
        );
      }
    } catch (error) {
      console.error("Error fetching profiles:", error);
      setError(
        `Network error: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <h2 className="text-2xl font-semibold mb-4">
          Connect with other users
        </h2>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <h2 className="text-2xl font-semibold mb-4">
          Connect with other users
        </h2>
        <div className="text-center py-8">
          <p className="text-red-500">{error}</p>
          <button
            onClick={fetchProfiles}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!profiles || profiles.length === 0) {
    return (
      <div className="p-6">
        <h2 className="text-2xl font-semibold mb-4">
          Connect with other users
        </h2>
        <div className="text-center py-8">
          <p className="text-gray-500">No users found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-2xl font-semibold mb-4">Connect with other users</h2>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
        {profiles.map((profile) => (
          <Link
            key={profile.id}
            href={`/users/${profile.id}`}
            className="flex flex-col items-center space-y-1 hover:opacity-75 p-2 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <UserAvatar
              userImage={profile.pfp}
              userName={profile.name}
              size={100}
            />
            <span className="text-sm font-semibold text-gray-700 text-center leading-tight">
              {profile.name}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
