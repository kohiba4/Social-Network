"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Settings, Eye, TrendingUp, NotebookPen } from "lucide-react";
import UserAvatar from "@/components/UserAvatar";
import PostList from "@/components/postList";
import { ProfileData } from "@/lib/api";
import { fetchUserOwnPosts } from "@/lib/api";
import FollowList from "@/components/FollowList";

interface UserProfileProps {
  profile: ProfileData;
  isOwnProfile: boolean;
  isUploading?: boolean;
  onUploadImage?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onEditProfile?: () => void;
  onPrivacyToggle?: () => void;
  onFollowToggle?: () => void;
  followStatus?: "Follow" | "Requested" | "Following";
  isPrivate?: boolean;
}

const TABS = ["posts", "photos", "groups"] as const;

export default function Profile({
  profile,
  isOwnProfile,
  onEditProfile,
  onPrivacyToggle,
  onFollowToggle,
  followStatus,
  isPrivate,
}: UserProfileProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>("posts");

  const userName = `${profile.firstName} ${profile.lastName}`;
  const sanitizedUserCover =
    profile.cover?.replace(/^backend\/pkg\/db\//, "") || "";
  const initials = userName
    .split(" ")
    .map((n) => n[0]?.toUpperCase())
    .join("")
    .slice(0, 2);

  const handleEditProfile = () => {
    if (onEditProfile) onEditProfile();
    else alert("Edit profile functionality is currently unavailable.");
  };

  // State for own posts, loading, and error
  const [ownPosts, setOwnPosts] = useState(profile.posts);
  const [loadingOwnPosts, setLoadingOwnPosts] = useState(false);
  const [ownPostsError, setOwnPostsError] = useState<string | null>(null);

  // Follow/following list popup state
  const [showFollowList, setShowFollowList] = useState(false);
  const [followListType, setFollowListType] = useState<"followers" | "following">("followers");

  useEffect(() => {
    if (isOwnProfile) {
      setLoadingOwnPosts(true);
      fetchUserOwnPosts(String(profile.id))
        .then((posts) => {
          setOwnPosts(posts);
          setOwnPostsError(null);
        })
        .catch((err) => {
          setOwnPostsError(err.message || "Failed to fetch your posts.");
        })
        .finally(() => setLoadingOwnPosts(false));
    }
  }, [isOwnProfile, profile.id]);

  const showFollowers = () => {
    setFollowListType("followers");
    setShowFollowList(true);
  };

  const showFollowing = () => {
    setFollowListType("following");
    setShowFollowList(true);
  };

  const closeFollowList = () => {
    setShowFollowList(false);
  };

  const renderPostsSection = () => {
    if (isOwnProfile) {
      if (loadingOwnPosts) {
        return (
          <div className="py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Your Posts
            </h3>
            <PostList posts={[]} isLoading />
          </div>
        );
      }
      if (ownPostsError) {
        return (
          <div className="py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Your Posts
            </h3>
            <PostList posts={[]} error={ownPostsError} />
          </div>
        );
      }
      if (!ownPosts || ownPosts.length === 0) {
        return (
          <div className="text-center py-12">
            <div className="flex justify-center mb-4">
              <NotebookPen size={48} />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No posts yet
            </h3>
            <p className="text-gray-500">
              Start sharing your thoughts with your first post!
            </p>
            <button
              onClick={() => router.push("/dashboard")}
              className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Create Post
            </button>
          </div>
        );
      }
      return (
        <div className="py-12">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Your Posts</h3>
          <PostList posts={ownPosts} />
        </div>
      );
    }

    // Not own profile
    return (
      <div className="py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          {`${profile.firstName} ${profile.lastName}'s Posts`}
        </h3>
        <PostList posts={profile.posts} />
      </div>
    );
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "posts":
        return renderPostsSection();
      case "photos":
        return (
          <div className="text-center py-12 text-gray-500">
            No photos available.
          </div>
        );
      case "groups":
        return (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="font-semibold mb-4">Groups</h3>
            <p className="text-gray-700">No groups to display.</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Cover Image */}
      <div className="relative h-64 w-full">
        {sanitizedUserCover ? (
          <Image
            src={`http://localhost:8080/${sanitizedUserCover}`}
            alt={`${userName}'s cover`}
            fill
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-2xl">
            {initials}
          </div>
        )}
      </div>

      {/* Profile Info */}
      <div className="relative px-6 pb-6">
        {/* Avatar */}
        <div className="absolute -top-16 left-6">
          <div className="w-32 h-32 border-4 border-white rounded-full overflow-hidden bg-white">
            <UserAvatar
              userImage={profile.pfp}
              userName={userName}
              size={128}
            />
          </div>
        </div>

        {/* Edit/Follow Button */}
        <div className="flex justify-end pt-4">
          {isOwnProfile ? (
            <button onClick={handleEditProfile} className="btn-primary">
              Edit Profile
            </button>
          ) : (
            <button
              onClick={onFollowToggle}
              className={`px-4 py-2 rounded-lg transition ${
                followStatus === "Follow"
                  ? "bg-blue-500 text-white hover:bg-blue-600"
                  : followStatus === "Requested"
                    ? "bg-yellow-100 text-yellow-700"
                    : "bg-green-100 text-green-700"
              }`}
            >
              {followStatus}
            </button>
          )}
        </div>

        {/* User Info */}
        <div className="mt-4 ml-36">
          <h1 className="text-3xl font-bold">{userName}</h1>
          <p className="text-gray-600">@{profile.username}</p>
          <p className="mt-2 text-gray-800">{profile.about}</p>
          <div className="flex gap-6 mt-4 text-black">
          {[
            {
              label: "Followers",
              value: profile.followers,
              onClick: showFollowers,
              clickable: true
            },
            {
              label: "Following",
              value: profile.following,
              onClick: showFollowing,
              clickable: true
            },
            {
              label: "Posts",
              value: profile.postsCount,
              clickable: false
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`text-center ${stat.clickable ? 'cursor-pointer hover:bg-gray-100 rounded transition-colors' : ''}`}
              onClick={stat.onClick}
            >
              <div className="font-bold text-lg">{stat.value}</div>
              <div className="text-sm">{stat.label}</div>
            </div>
          ))}
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex gap-6 px-6">
        {/* Tabs + Content */}
        <div className="flex-1">
          <div className="grid grid-cols-3 bg-gray-100 rounded-lg p-1 w-full">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === tab
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          <div className="mt-6">{renderTabContent()}</div>
        </div>

        {/* Right Sidebar (Own Profile) */}
        {isOwnProfile && (
          <div className="w-80 space-y-6 text-black">
            {/* Privacy Settings */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Privacy Settings
              </h3>
              <div className="bg-gray-100 p-4 rounded-lg flex items-center justify-between">
                <div>
                  <h4 className="font-semibold">Profile Visibility</h4>
                  <p className="text-sm text-gray-600">
                    {isPrivate
                      ? "Your profile is private"
                      : "Your profile is public"}
                  </p>
                </div>
                <button
                  title="Toggle Privacy"
                  onClick={onPrivacyToggle}
                  className={`inline-flex h-6 w-11 rounded-full items-center transition-colors ${
                    isPrivate ? "bg-red-600" : "bg-green-600"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform bg-white rounded-full transition-transform ${
                      isPrivate ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Stats */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="font-semibold mb-4">Profile Stats</h3>
              <div className="space-y-4">
                {[
                  {
                    icon: <Eye className="text-blue-600" />,
                    label: "Profile Views",
                    value: 0,
                  },
                  {
                    icon: <TrendingUp className="text-green-600" />,
                    label: "Post Engagement",
                    value: 0,
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      {stat.icon}
                      <span className="text-sm">{stat.label}</span>
                    </div>
                    <span className="bg-gray-100 text-xs font-medium px-2.5 py-0.5 rounded">
                      {stat.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Follow List Popup */}
      {showFollowList && (
        <FollowList
          id={profile.id}
          type={followListType}
          onClose={closeFollowList}
        />
      )}
    </div>
  );
}
