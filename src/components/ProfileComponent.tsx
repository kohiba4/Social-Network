"use client"

import type React from "react"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useState, useEffect, useRef } from "react"
import { Settings, Eye, TrendingUp, NotebookPen } from "lucide-react"
import UserAvatar from "@/components/UserAvatar"
import Post from "@/components/post"
import ScrollStack, { ScrollStackItem } from "@/components/ui/ScrollStack"
import { Skeleton, SVGSkeleton } from "@/app/ui/dashboard/skeleton"
import type { ProfileData } from "@/lib/api"
import { fetchUserOwnPosts } from "@/lib/api"
import FollowList from "@/components/FollowList"

interface UserProfileProps {
  profile: ProfileData
  isOwnProfile: boolean
  isUploading?: boolean
  onUploadImage?: (event: React.ChangeEvent<HTMLInputElement>) => void
  onEditProfile?: () => void
  onPrivacyToggle?: () => void
  onFollowToggle?: () => void
  followStatus?: "Follow" | "Requested" | "Following"
  isPrivate?: boolean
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
  const router = useRouter()
  const [scrollKey, setScrollKey] = useState(0) // Key to force ScrollStack remount
  const scrollRef = useRef<HTMLDivElement>(null!)

  const userName = `${profile.firstName} ${profile.lastName}`
  const sanitizedUserCover = profile.cover?.replace(/^backend\/pkg\/db\//, "") || ""
  const initials = userName
    .split(" ")
    .map((n) => n[0]?.toUpperCase())
    .join("")
    .slice(0, 2)

  const handleEditProfile = () => {
    if (onEditProfile) onEditProfile()
    else alert("Edit profile functionality is currently unavailable.")
  }

  // State for own posts, loading, and error
  const [ownPosts, setOwnPosts] = useState(profile.posts)
  const [loadingOwnPosts, setLoadingOwnPosts] = useState(false)
  const [ownPostsError, setOwnPostsError] = useState<string | null>(null)

  // Follow/following list popup state
  const [showFollowList, setShowFollowList] = useState(false)
  const [followListType, setFollowListType] = useState<"followers" | "following">("followers")

  useEffect(() => {
    if (isOwnProfile) {
      setLoadingOwnPosts(true)
      fetchUserOwnPosts(String(profile.id))
        .then((posts) => {
          setOwnPosts(posts)
          setOwnPostsError(null)
          // Force ScrollStack to remount when posts change
          setScrollKey((prev) => prev + 1)
        })
        .catch((err) => {
          setOwnPostsError(err.message || "Failed to fetch your posts.")
        })
        .finally(() => setLoadingOwnPosts(false))
    } else {
      // For other users' profiles, also trigger remount when profile posts change
      setScrollKey((prev) => prev + 1)
    }
  }, [isOwnProfile, profile.id, profile.posts])

  const showFollowers = () => {
    setFollowListType("followers")
    setShowFollowList(true)
  }

  const showFollowing = () => {
    setFollowListType("following")
    setShowFollowList(true)
  }

  const closeFollowList = () => {
    setShowFollowList(false)
  }

  const renderSkeletonPost = (index: number) => (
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
            <SVGSkeleton className="w-4 h-4 sm:w-5 sm:h-5 mr-1" />
            <Skeleton className="w-4 sm:w-6 h-3 sm:h-4" />
          </div>
          <div className="flex items-center">
            <SVGSkeleton className="w-4 h-4 sm:w-5 sm:h-5 mr-1" />
            <Skeleton className="w-8 sm:w-12 h-3 sm:h-4" />
          </div>
        </div>
        <div>
          <SVGSkeleton className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>
      </div>
    </div>
  )

  const renderPostsSection = () => {
    const postsToShow = isOwnProfile ? ownPosts : profile.posts
    const isLoading = isOwnProfile ? loadingOwnPosts : false
    const error = isOwnProfile ? ownPostsError : null

    // Don't render ScrollStack until we have the final state
    const shouldRenderScrollStack = !isLoading || (postsToShow && postsToShow?.length > 0)

    return (
      <div className="py-6">
        <h3 className="text-lg font-medium text-gray-900 mb-6">
          {isOwnProfile ? "Your Posts" : `${profile.firstName} ${profile.lastName}'s Posts`}
        </h3>

        <div className="h-[70vh] overflow-hidden">
          {" "}
          {/* Use viewport height for better responsiveness */}
          {shouldRenderScrollStack ? (
            <ScrollStack key={scrollKey} className="h-full">
              {/* Loading State */}
              {isLoading && (!postsToShow || postsToShow.length === 0) && (
                <>
                  {[1, 2, 3].map((index) => (
                    <ScrollStackItem key={`skeleton-${index}`}>
                      <div className="w-full min-w-[200px] max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl xl:max-w-2xl mx-auto px-2">
                        {renderSkeletonPost(index)}
                      </div>
                    </ScrollStackItem>
                  ))}
                </>
              )}

              {/* Error State */}
              {error && !isLoading && (!postsToShow || postsToShow.length === 0) && (
                <ScrollStackItem>
                  <div className="w-full min-w-[200px] max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl xl:max-w-2xl mx-auto px-2">
                    <div className="text-center p-4 sm:p-6 md:p-8 text-red-500 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                      <p className="text-sm sm:text-base">{error}</p>
                    </div>
                  </div>
                </ScrollStackItem>
              )}

              {/* Empty State */}
              {!isLoading && !error && (!postsToShow || postsToShow.length === 0) && (
                <ScrollStackItem>
                  <div className="w-full min-w-[200px] max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl xl:max-w-2xl mx-auto px-2">
                    <div className="text-center py-12">
                      <div className="flex justify-center mb-4">
                        <NotebookPen size={48} />
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No posts yet</h3>
                      <p className="text-gray-500">
                        {isOwnProfile
                          ? "Start sharing your thoughts with your first post!"
                          : `${profile.firstName} hasn't posted anything yet.`}
                      </p>
                      {isOwnProfile && (
                        <button
                          onClick={() => router.push("/dashboard")}
                          className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                        >
                          Create Post
                        </button>
                      )}
                    </div>
                  </div>
                </ScrollStackItem>
              )}

              {/* Posts */}
              {postsToShow && postsToShow.length > 0 && (
                <>
                  {postsToShow.map((post) => (
                    <ScrollStackItem key={post.id}>
                      <div className="w-full min-w-[200px] max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl xl:max-w-2xl mx-auto px-2">
                        <Post {...post} privacy={post.privacy} isGroupPost={false} />
                      </div>
                    </ScrollStackItem>
                  ))}
                </>
              )}
            </ScrollStack>
          ) : (
            // Fallback loading state while waiting for data
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p className="text-gray-500 dark:text-gray-400">Loading posts...</p>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gray-50">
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
            <UserAvatar userImage={profile.pfp} userName={userName} size={128} />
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
              className={`px-4 py-2 rounded-lg transition ${followStatus === "Follow"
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

        {/* User Info + Right Sidebar */}
        <div className="mt-4 ml-36 flex justify-between items-start">
          {/* Left Side: User Info */}
          <div>
            <h1 className="text-3xl font-bold">{userName}</h1>
            <p className="text-gray-600">@{profile.username}</p>
            <p className="mt-2 text-gray-800">{profile.about}</p>
            <div className="flex gap-6 mt-4 text-black">
              {[
                { label: "Followers", value: profile.followers, onClick: showFollowers, clickable: true },
                { label: "Following", value: profile.following, onClick: showFollowing, clickable: true },
                { label: "Posts", value: profile.postsCount, clickable: false }
              ].map((stat) => (
                <div
                  key={stat.label}
                  className={`text-center ${stat.clickable ? "cursor-pointer hover:bg-gray-100 rounded transition-colors" : ""}`}
                  onClick={stat.onClick}
                >
                  <div className="font-bold text-lg">{stat.value}</div>
                  <div className="text-sm">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Side: Privacy Settings */}
          {isOwnProfile && (
            <div className="w-80 space-y-6 text-black">
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <Settings className="w-4 h-4" />
                  Privacy Settings
                </h3>
                <div className="bg-gray-100 p-4 rounded-lg flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold">Profile Visibility</h4>
                    <p className="text-sm text-gray-600">
                      {isPrivate ? "Your profile is private" : "Your profile is public"}
                    </p>
                  </div>
                  <button
                    title="Toggle Privacy"
                    onClick={onPrivacyToggle}
                    className={`inline-flex h-6 w-11 rounded-full items-center transition-colors ${isPrivate ? "bg-red-600" : "bg-green-600"
                      }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform bg-white rounded-full transition-transform ${isPrivate ? "translate-x-6" : "translate-x-1"
                        }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex gap-6 px-6 pb-6">
        {/* Posts + Groups side-by-side */}
        <div className="flex gap-6 w-full">
          {/* Posts (left half) */}
          <div className="w-1/2" ref={scrollRef}>
            {renderPostsSection()}
          </div>

          {/* Groups (right half) */}
          <div className="w-1/2">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="font-semibold mb-4">Groups</h3>
              <p className="text-gray-700">No groups to display.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Follow List Popup */}
      {showFollowList && <FollowList id={profile.id} type={followListType} onClose={closeFollowList} />}
    </div>
  )
}
