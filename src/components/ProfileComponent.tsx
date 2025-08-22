"use client";

import type React from "react";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import {
  Settings,
  NotebookPen,
  Calendar,
  Mail,
  User,
  Clock,
} from "lucide-react";
import UserAvatar from "@/components/UserAvatar";
import Post from "@/components/post";
import { Skeleton } from "@/components/ui/skeleton";
import type { ProfileData } from "@/lib/api";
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

  const userName = `${profile.firstName} ${profile.lastName}`;
  const sanitizedUserCover =
    profile.cover?.replace(/^backend\/pkg\/db\//, "") || "";
  const initials = userName
    .split(" ")
    .map((n) => n[0]?.toUpperCase())
    .join("")
    .slice(0, 2);

  // Privacy check: determine if content should be shown
  // For private profiles, only show content if:
  // 1. It's the user's own profile, OR
  // 2. The profile is not private (public), OR
  // 3. The profile is private AND the current user is following (canViewProfile should be true when following)
  const canViewContent =
    isOwnProfile ||
    !profile.isPrivate ||
    (profile.isPrivate && profile.isFollowing);

  // Format date utility
  const formatDate = (dateString?: string) => {
    if (!dateString) return "Not specified";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return "Invalid date";
    }
  };

  // Calculate age from date of birth
  const calculateAge = (dobString?: string) => {
    if (!dobString) return null;
    try {
      const dob = new Date(dobString);
      const today = new Date();
      let age = today.getFullYear() - dob.getFullYear();
      const monthDiff = today.getMonth() - dob.getMonth();
      if (
        monthDiff < 0 ||
        (monthDiff === 0 && today.getDate() < dob.getDate())
      ) {
        age--;
      }
      return age;
    } catch {
      return null;
    }
  };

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
  const [followListType, setFollowListType] = useState<
    "followers" | "following"
  >("followers");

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
  }, [isOwnProfile, profile.id, profile.posts]);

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

  const renderSkeletonPost = () => (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 sm:p-4 shadow-sm">
      {/* User info skeleton */}
      <div className="flex items-center mb-3 sm:mb-4">
        <div className="h-8 w-8 sm:h-10 sm:w-10 mr-2 sm:mr-3">
          <Skeleton className="w-full h-full rounded-full" />
        </div>
        <div className="flex-1">
          <Skeleton className="w-24 sm:w-32 h-3 sm:h-4 mb-1 sm:mb-2" />
          <div className="flex items-center space-x-2">
            <Skeleton className="w-16 sm:w-20 h-2 sm:h-3" />
            <span className="text-gray-400 text-xs">•</span>
            <Skeleton className="w-12 sm:w-16 h-2 sm:h-3" />
          </div>
        </div>
      </div>
      {/* Post content skeleton */}
      <div className="mb-3 sm:mb-4 space-y-2">
        <Skeleton className="w-full h-3 sm:h-4" />
        <Skeleton className="w-3/4 h-3 sm:h-4" />
        <Skeleton className="w-1/2 h-3 sm:h-4" />
      </div>
      {/* Post actions skeleton */}
      <div className="flex items-center justify-between pt-2 sm:pt-3 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-3 sm:space-x-4">
          <div className="flex items-center">
            <Skeleton className="w-4 h-4 sm:w-5 sm:h-5 mr-1" />
            <Skeleton className="w-4 sm:w-6 h-3 sm:h-4" />
          </div>
          <div className="flex items-center">
            <Skeleton className="w-4 h-4 sm:w-5 sm:h-5 mr-1" />
            <Skeleton className="w-8 sm:w-12 h-3 sm:h-4" />
          </div>
        </div>
        <div>
          <Skeleton className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>
      </div>
    </div>
  );

  const renderPostsSection = () => {
    const postsToShow = isOwnProfile ? ownPosts : profile.posts;
    const isLoading = isOwnProfile ? loadingOwnPosts : false;
    const error = isOwnProfile ? ownPostsError : null;

    // Don't render ScrollStack until we have the final state
    const shouldRenderScrollStack =
      !isLoading || (postsToShow && postsToShow?.length > 0);

    return (
      <div className="space-y-6">
        {shouldRenderScrollStack ? (
          <div className="space-y-4">
            {/* Loading State */}
            {isLoading && (!postsToShow || postsToShow.length === 0) && (
              <>
                {[1, 2, 3].map((index) => (
                  <div
                    key={`skeleton-${index}`}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
                  >
                    {renderSkeletonPost()}
                  </div>
                ))}
              </>
            )}

            {/* Error State */}
            {error &&
              !isLoading &&
              (!postsToShow || postsToShow.length === 0) && (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-8 text-center">
                  <div className="text-red-500 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
                    <p className="text-sm sm:text-base">{error}</p>
                  </div>
                </div>
              )}

            {/* Empty State */}
            {!isLoading &&
              !error &&
              (!postsToShow || postsToShow.length === 0) && (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center">
                  <div className="flex justify-center mb-6">
                    <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                      <NotebookPen className="w-8 h-8 text-gray-400" />
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    No posts yet
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                    {isOwnProfile
                      ? "Share your first post with the world! Your thoughts and experiences matter."
                      : `${profile.firstName} hasn't shared any posts yet.`}
                  </p>
                  {isOwnProfile && (
                    <button
                      onClick={() => router.push("/dashboard")}
                      className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      <NotebookPen className="w-4 h-4 mr-2" />
                      Create Your First Post
                    </button>
                  )}
                </div>
              )}

            {/* Posts */}
            {postsToShow && postsToShow.length > 0 && (
              <div className="space-y-4">
                {postsToShow.map((post) => {
                  // Enrich post data with firstName and lastName from profile
                  const enrichedPost = {
                    ...post,
                    user: {
                      ...post.user,
                      firstName: post.user.firstName || profile.firstName || "",
                      lastName: post.user.lastName || profile.lastName || "",
                    },
                  };
                  return (
                    <div
                      key={post.id}
                      className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
                    >
                      <Post
                        {...enrichedPost}
                        privacy={post.privacy}
                        isGroupPost={false}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          // Fallback loading state while waiting for data
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading posts...</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Cover Photo Section */}
      <div className="relative">
        {/* Cover Image */}
        <div className="relative h-48 sm:h-64 md:h-80 lg:h-60 w-full overflow-hidden">
          {sanitizedUserCover ? (
            <Image
              src={`http://localhost:8080/${sanitizedUserCover}`}
              alt={`${userName}'s cover`}
              fill
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center">
              <div className="text-white font-bold text-4xl md:text-6xl opacity-20">
                {initials}
              </div>
            </div>
          )}
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
        </div>

        {/* Profile Container */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Profile Avatar & Info */}
          <div className="relative">
            <div className="flex flex-col sm:flex-row sm:items-start">
              <div className="relative -mt-1 sm:-mt-20 md:-mt-20 mr-4 sm:mr-0"></div>
              {/* Avatar */}
              <div className="relative -mt-16 sm:-mt-20 md:-mt-20 p-4">
                <div className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 rounded-full overflow-hidden">
                  <UserAvatar
                    userImage={profile.pfp}
                    userName={userName}
                    size={192}
                  />
                </div>
              </div>

              {/* Profile Info */}
              <div className="sm:mt-0 flex-1 min-w-0">
                <div className="flex sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex-1 min-w-0">
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-white truncate">
                      {userName}
                    </h1>

                    {profile.username && (
                      <p className="text-lg text-gray-600 dark:text-gray-400 ">
                      @{profile.username}
                      </p>
                    )}

                    {isOwnProfile && (
                      <div className="mt-1 flex items-center text-sm text-gray-600 dark:text-gray-400 font-bold">
                        <Mail className="w-4 h-4 mr-2 flex-shrink-0 " />
                        <span className="truncate">{profile.email}</span>
                      </div>
                    )}

                    {canViewContent && profile.about && (
                      <p className="mt-2 text-gray-700 dark:text-gray-300 text-base leading-relaxed max-w-2xl break-words">
                        {profile.about}
                      </p>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="sm:mt-0 flex-shrink-0">
                    {isOwnProfile ? (
                      <button
                        onClick={handleEditProfile}
                        className="inline-flex items-center px-6 py-3 border border-gray-300 dark:border-gray-600 rounded-full text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors shadow-sm"
                      >
                        <Settings className="w-4 h-4 mr-2" />
                        Edit Profile
                      </button>
                    ) : (
                      <button
                        onClick={onFollowToggle}
                        className={`inline-flex items-center px-6 py-3 rounded-full text-sm font-medium transition-all duration-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                          followStatus === "Follow"
                            ? "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500"
                            : followStatus === "Requested"
                              ? "bg-yellow-100 text-yellow-800 cursor-not-allowed focus:ring-yellow-500"
                              : "bg-green-100 text-green-800 hover:bg-green-200 focus:ring-green-500"
                        }`}
                        disabled={followStatus === "Requested"}
                      >
                        {followStatus === "Follow" && (
                          <User className="w-4 h-4 mr-2" />
                        )}
                        {followStatus}
                      </button>
                    )}
                  </div>
                </div>

                {/* Profile Details (Expandable on smaller screens) */}
                {canViewContent && (
                  <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* Birth Date & Age */}
                    {profile.dateOfBirth && (
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <Clock className="w-4 h-4 mr-2 flex-shrink-0" />
                        <span>
                          Born {formatDate(profile.dateOfBirth)}
                          {calculateAge(profile.dateOfBirth) &&
                            ` (${calculateAge(profile.dateOfBirth)} years old)`}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Stats Row */}
                {canViewContent && (
                  <div className="mt-3 flex flex-wrap gap-6 items-left">
                    {[
                      {
                        label: "Posts",
                        value: profile.postsCount,
                        clickable: false,
                      },
                      {
                        label: "Followers",
                        value: profile.followers,
                        onClick: showFollowers,
                        clickable: true,
                      },
                      {
                        label: "Following",
                        value: profile.following,
                        onClick: showFollowing,
                        clickable: true,
                      },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className={`text-center ${
                          stat.clickable
                            ? "cursor-pointer hover:scale-105 transition-transform"
                            : ""
                        }`}
                        onClick={stat.onClick}
                      >
                        <div className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                          {(stat.value || 0).toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                          {stat.label}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Private Profile Message */}
      {!canViewContent && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-8 text-center">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                <Settings className="w-8 h-8 text-gray-400" />
              </div>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              This Account is Private
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
              Follow {profile.firstName} to see their posts, photos, and other
              activity.
            </p>
            {!isOwnProfile && (
              <button
                onClick={onFollowToggle}
                className={`inline-flex items-center px-6 py-3 rounded-full text-sm font-medium transition-all duration-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                  followStatus === "Follow"
                    ? "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500"
                    : followStatus === "Requested"
                      ? "bg-yellow-100 text-yellow-800 cursor-not-allowed focus:ring-yellow-500"
                      : "bg-green-100 text-green-800 hover:bg-green-200 focus:ring-green-500"
                }`}
                disabled={followStatus === "Requested"}
              >
                {followStatus}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Content Tabs & Posts */}
      {canViewContent && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Tab Navigation */}
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="-mb-px flex space-x-8">
              <button className="border-b-2 border-blue-500 text-blue-600 dark:text-blue-400 whitespace-nowrap py-4 px-1 text-sm font-medium">
                Posts
              </button>
            </nav>
          </div>

          {/* Content Grid */}
          <div className="py-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Content - Posts */}
              <div className="lg:col-span-2">{renderPostsSection()}</div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Privacy Settings (Own Profile) */}
                {isOwnProfile && (
                  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                    <h3 className="font-semibold mb-4 flex items-center gap-2 text-gray-900 dark:text-white">
                      <Settings className="w-5 h-5" />
                      Privacy Settings
                    </h3>
                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-white">
                            Profile Visibility
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {isPrivate
                              ? "Your profile is private"
                              : "Your profile is public"}
                          </p>
                        </div>
                        <button
                          onClick={onPrivacyToggle}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                            isPrivate ? "bg-red-600" : "bg-green-600"
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              isPrivate ? "translate-x-6" : "translate-x-1"
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Profile Info Card */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                  <h3 className="font-semibold mb-4 flex items-center gap-2 text-gray-900 dark:text-white">
                    <User className="w-5 h-5" />
                    About
                  </h3>
                  <div className="space-y-3">
                    {profile.dateOfBirth && (
                      <div className="flex items-center text-sm">
                        <Calendar className="w-4 h-4 mr-3 text-gray-400" />
                        <span className="text-gray-700 dark:text-gray-300">
                          Born {formatDate(profile.dateOfBirth)}
                          {calculateAge(profile.dateOfBirth) && (
                            <span className="text-gray-500 ml-1">
                              ({calculateAge(profile.dateOfBirth)} years old)
                            </span>
                          )}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center text-sm">
                      <Clock className="w-4 h-4 mr-3 text-gray-400" />
                      <span className="text-gray-700 dark:text-gray-300">
                        Joined {formatDate(profile.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Follow List Popup */}
      {showFollowList && canViewContent && (
        <FollowList
          id={profile.id}
          type={followListType}
          onClose={closeFollowList}
        />
      )}
    </div>
  );
}
