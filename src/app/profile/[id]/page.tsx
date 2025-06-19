"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import Image from "next/image";

interface ProfileData {
  id: number;
  firstName: string;
  lastName: string;
  pfp: string;
  username: string;
  about: string;
  isPrivate: boolean;
  isFollowing?: boolean;
  canView: boolean;
  email?: string;
  dob?: string;
  createdAt: string;
}

export default function ProfilePage() {
  const params = useParams();
  const { data: session } = useSession();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const profileId = params.id as string;
  const isOwnProfile = session?.user?.id === profileId;

  useEffect(() => {
    fetchProfile();
  }, [profileId]);

  const fetchProfile = async () => {
    try {
      console.log("Fetching profile for ID:", profileId);
      const response = await fetch(
        `http://localhost:8080/api/profile/${profileId}`,
        {
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch profile");
      }

      const data = await response.json();
      console.log("Profile data received:", data);
      setProfile(data);
    } catch (err) {
      setError("Failed to load profile");
      console.error("Error fetching profile:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-red-500 text-xl">
          {error || "Profile not found"}
        </div>
      </div>
    );
  }

  if (!profile.canView && profile.isPrivate) {
    return (
      <div className="max-w-2xl mx-auto mt-8 p-6 bg-white rounded-lg shadow-md">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-4 bg-gray-300 rounded-full flex items-center justify-center">
            <span className="text-gray-600 text-2xl">🔒</span>
          </div>
          <h1 className="text-2xl font-bold mb-2">
            {profile.firstName} {profile.lastName}
          </h1>
          <p className="text-gray-600">This profile is private</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto mt-8 p-6">
      {/* Profile Header */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex items-start space-x-6">
          {/* Avatar */}
          <div className="flex-shrink-0">
            {profile.pfp ? (
              <Image
                src={`http://localhost:8080/${profile.pfp}`}
                alt={`${profile.firstName} ${profile.lastName}`}
                width={120}
                height={120}
                className="rounded-full object-cover"
              />
            ) : (
              <div className="w-30 h-30 bg-gray-300 rounded-full flex items-center justify-center">
                <span className="text-gray-600 text-4xl">
                  {profile.firstName[0]}
                  {profile.lastName[0]}
                </span>
              </div>
            )}
          </div>

          {/* Profile Info */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold">
                  {profile.firstName} {profile.lastName}
                </h1>
                {profile.username && (
                  <p className="text-gray-600 text-lg">@{profile.username}</p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-2">
                {isOwnProfile ? (
                  <button
                    onClick={() => (window.location.href = "/profile/edit")}
                    className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
                  >
                    Edit Profile
                  </button>
                ) : (
                  <button className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600">
                    {profile.isFollowing ? "Unfollow" : "Follow"}
                  </button>
                )}
              </div>
            </div>

            {/* About */}
            {profile.about && (
              <div className="mb-4">
                <h3 className="font-semibold mb-2">About</h3>
                <p className="text-gray-700">{profile.about}</p>
              </div>
            )}

            {/* Private info for own profile */}
            {isOwnProfile && (
              <div className="mb-4 p-4 bg-gray-50 rounded-md">
                <h3 className="font-semibold mb-2">Private Information</h3>
                <p className="text-sm text-gray-600">Email: {profile.email}</p>
                <p className="text-sm text-gray-600">
                  Date of Birth: {profile.dob}
                </p>
                <p className="text-sm text-gray-600">
                  Profile: {profile.isPrivate ? "Private" : "Public"}
                </p>
              </div>
            )}

            {/* Stats */}
            <div className="flex space-x-6 text-sm">
              <button className="hover:text-blue-600">
                <span className="font-semibold">0</span> Followers
              </button>
              <button className="hover:text-blue-600">
                <span className="font-semibold">0</span> Following
              </button>
              <span className="text-gray-600">
                Joined {new Date(profile.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Posts Section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Posts</h2>
        <div className="text-center text-gray-600 py-8">
          <p>Posts will be displayed here</p>
        </div>
      </div>
    </div>
  );
}
