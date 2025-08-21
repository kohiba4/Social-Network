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

export default function ProfilesList({}: Props) {
  const { data: session, status } = useSession();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [filteredProfiles, setFilteredProfiles] = useState<Profile[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Wait until session is fully loaded before fetching
    if (status === "authenticated") {
      fetchProfiles();
    }
  }, [status]); // re-run when session status changes

  useEffect(() => {
    // Filter profiles based on search query
    if (!searchQuery.trim()) {
      setFilteredProfiles(profiles);
    } else {
      const filtered = profiles.filter((profile) =>
        profile.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        profile.username.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredProfiles(filtered);
    }
  }, [profiles, searchQuery]);

  const fetchProfiles = async () => {
    if (!session?.user?.id) return; // guard just in case

    try {
      setLoading(true);
      setError(null);

      const response = await fetch("http://localhost:8080/api/profiles", {
        credentials: "include",
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "X-User-ID": session.user.id,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setProfiles(data || []);
      } else {
        const errorText = await response.text();
        setError(
          `Failed to load profiles: ${response.status} ${response.statusText}`
        );
        console.error(
          "Failed to fetch profiles:",
          response.status,
          response.statusText,
          errorText
        );
      }
    } catch (error) {
      console.error("Error fetching profiles:", error);
      setError(
        `Network error: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const clearSearch = () => {
    setSearchQuery("");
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
      
      {/* Search Bar */}
      <div className="relative mb-6">
        <div className="relative">
          <input
            type="text"
            placeholder="Search users by name or username..."
            value={searchQuery}
            onChange={handleSearchChange}
            maxLength={30}
            className="w-full px-4 py-3 pl-10 pr-10 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white dark:placeholder-gray-400"
          />
          {/* Search Icon */}
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg
              className="h-5 w-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          {/* Clear Button */}
          {searchQuery && (
            <button
              onClick={clearSearch}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          )}
        </div>
        
        {/* Search Results Count */}
        {searchQuery && (
          <div className="mt-2 text-sm text-gray-500">
            {filteredProfiles.length} user{filteredProfiles.length !== 1 ? 's' : ''} found
          </div>
        )}
      </div>

      {/* Profiles Grid */}
      {filteredProfiles.length === 0 && searchQuery ? (
        <div className="text-center py-8">
          <p className="text-gray-500">
            No users found matching &quot;{searchQuery}&quot;
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
          {filteredProfiles.map((profile) => (
            <Link
              key={profile.id}
              href={`/users/${profile.id}`}
              className="flex flex-col items-center space-y-1 hover:opacity-75 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <UserAvatar
                userImage={profile.pfp}
                userName={profile.name}
                size={100}
              />
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 text-center leading-tight">
                {profile.name}
              </span>
              {searchQuery && profile.username.toLowerCase().includes(searchQuery.toLowerCase()) && (
                <span className="text-xs text-gray-500 dark:text-gray-400 text-center">
                  @{profile.username}
                </span>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}