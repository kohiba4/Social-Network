'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { PhotoIcon, PencilIcon } from '@heroicons/react/24/outline';
import Post from '@/components/post';
import PostList from '@/components/postList';
import UserAvatar from '@/components/UserAvatar';
import { ProfileData } from '@/lib/api';
import {
  Heart,
  MessageCircle,
  // Share,
  Eye,
  TrendingUp,
  Settings,
  Camera,
  // CameraIcon,
  X,
  Edit,
  BarChart,
} from "lucide-react";

interface UserProfileProps {
  profile: ProfileData ;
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
  isUploading = false,
  onUploadImage,
  onEditProfile,
  onPrivacyToggle,
  onFollowToggle,
  followStatus,
  isPrivate
}: UserProfileProps) {
  const router = useRouter();
    const [activeTab, setActiveTab] = useState("posts");


  const userName = `${profile.firstName} ${profile.lastName}`;
    const userCover = profile?.cover || "";
      // const [isPrivate, setIsPrivate] = useState<boolean>(false);



    const renderPostsSection = () => {
      if (profile.postsCount === 0 && isOwnProfile) {
    return (
                      <div className="text-center py-12">
                <div className="text-gray-400 text-6xl mb-4">📝</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No posts yet</h3>
                <p className="text-gray-500">Start sharing your thoughts with your first post!</p>
                <button 
                  onClick={() => router.push('/dashboard')}
                  className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Create Post
                </button>
              </div>
    );
  } else if (profile.postsCount > 0 && isOwnProfile) {
    return (
      <div className="py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">Your Posts</h3>
        {/* Render user's posts here */}
        <PostList posts={profile.posts} />
        {/* might need modification/filtering later */}
      </div>
    );
  } else if (!isOwnProfile) {
    return (
      <div className="py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">{profile.firstName} {profile.lastName}'s Posts</h3>
        {/* Render user's posts here */}
        <PostList posts={profile.posts} />
        {/* might need modification/filtering later */}
      </div>
    );
  }
}

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map(n => n[0].toUpperCase())
      .join('')
      .slice(0, 2);

  // Render posts section based on active tab
  const renderContentSection = () => {
  if (activeTab === 'posts') {
    // Call your existing renderPostsSection function which returns JSX
    return renderPostsSection();
  }

  if (activeTab === 'photos') {
    return (
      <div className="grid grid-cols-4 gap-2">
        <div className="col-span-4 text-center text-gray-500 py-8">
          No photos available
        </div>
      </div>
    );
  }

  if (activeTab === 'groups') {
    return (
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6">
          <h3 className="font-semibold mb-4">Groups</h3>
          <p className="text-gray-700">No groups to display.</p>
        </div>
      </div>
    );
  }
  

  return null;
};

  const renderLeftContent = () => {
  return (
    <div className="flex-1">
      <div className="w-full">
        <div className="grid w-full grid-cols-3 bg-gray-100 rounded-lg p-1">
          {['posts', 'photos', 'groups'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === tab
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {renderContentSection()}
        </div>
      </div>
    </div>
  );
};

  // Remove "backend/pkg/db/" from userImage if present
  const sanitizedUserCover = userCover
    ? userCover.replace(/^backend\/pkg\/db\//, '')
    : undefined;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-screen mx-auto">
      {/* Cover Image Section */}
      <div className="relative h-64 w-full">
          <div className="w-full h-full">
            <div className="absolute inset-0">
              
              {userCover ? (
                <Image
                  src={`http://localhost:8080/${sanitizedUserCover}`}
                  alt={`${userName}'s cover`}
                  width={128}
                  height={128}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-2xl">
                  {getInitials(userName)}
                </div>
              )}
            </div>
          </div>
        </div>
        
      {/* Profile Section */}
        <div className="relative px-6 pb-6">
          {/* Profile Photo */}
          <div className="absolute -top-16 left-6">
            <div className="w-32 h-32 border-4 border-white rounded-full overflow-hidden bg-white">
              <UserAvatar
                userImage={profile.pfp}
                userName={userName}
                size={128}
              />
            </div>
          </div>

              {/* Upload Avatar Button
              {isOwnProfile && onUploadImage && (
                <label className="absolute bottom-0 right-0 bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-full cursor-pointer shadow-lg transition-colors">
                  <PhotoIcon className="w-5 h-5" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={onUploadImage}
                    disabled={isUploading}
                    className="hidden"
                  />
                </label>
              )} */}

              {/* Uploading spinner */}
              {/* {isOwnProfile && isUploading && (
                <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                </div>
              )}
            </div> */}

            {/* Edit Profile or Follow Button */}
           <div className="flex justify-end pt-4">
            {isOwnProfile ? (
            <button
              onClick={() => {
                if (onEditProfile) {
                  onEditProfile();
                } else {
                  alert("Edit profile functionality is currently unavailable.");
                }
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Edit Profile
            </button>
            ) : (
              <button
                onClick={onFollowToggle}
                className={`px-4 py-2 rounded-lg transition ${
                  followStatus === 'Follow'
                    ? 'bg-blue-500 text-white hover:bg-blue-600'
                    : followStatus === 'Requested'
                    ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-green-100 text-green-700' 
                }`}
              >
                {followStatus}
              </button>
            )}
          </div>

          {/* User Info */}
          <div className="mt-4 ml-36">
            <h1 className="text-3xl font-bold text-gray-900">
              {userName || "Loading..."}
            </h1>
            <p className="text-gray-600 mt-1">@{userName}</p>
            <p className="mt-3 text-gray-800">{profile.about || ""}</p>

            {/* Social Stats */}
            <div className="flex gap-6 mt-4 text-black">
              <div className="text-center">
                <div className="font-bold text-lg text-gray-900">{profile.followers}</div>
                <div className="text-black text-sm">Followers</div>
              </div>
              <div className="text-center">
                <div className="font-bold text-lg text-gray-900">{profile.following}</div>
                <div className="text-black text-sm">Following</div>
              </div>
              <div className="text-center">
                <div className="font-bold text-lg text-gray-900">{profile.postsCount}</div>
                <div className="text-black text-sm">Posts</div>
              </div>
              </div>
          </div>
          </div>

        {/* Main Content Area */}
        <div className="flex gap-6 px-6">
          {renderLeftContent()}


          {/* Right Sidebar */}
                    {/* <div className="w-80 space-y-6 text-black"> */}

          {/* Privacy Settings */}
          {isOwnProfile && (
          <div className="w-80 space-y-6 text-black">
                        <div className="bg-white rounded-lg border border-gray-200">
              <div className="p-6">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <Settings className="w-4 h-4" />
                  Privacy Settings
                </h3>
                <div className="mt-4 p-4 bg-gray-100 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        Profile Visibility
                      </h3>
                      <p className="text-sm text-gray-600">
                        {isPrivate
                          ? "Your profile is private"
                          : "Your profile is public"}
                      </p>
                    </div>
                    <button
                    title='Toggle Privacy'
                      onClick={() => onPrivacyToggle?.()}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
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
            </div>
              {/* Profile Stats */}
             <div className="bg-white rounded-lg border border-gray-200">
              <div className="p-6">
                <h3 className="font-semibold mb-4">Profile Stats</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Eye className="w-4 h-4 text-blue-600" />
                      <span className="text-sm">Profile Views</span>
                    </div>
                    <span className="bg-gray-100 text-gray-800 text-xs font-medium px-2.5 py-0.5 rounded">
                      0
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-green-600" />
                      <span className="text-sm">Post Engagement</span>
                    </div>
                    <span className="bg-gray-100 text-gray-800 text-xs font-medium px-2.5 py-0.5 rounded">
                      0
                    </span>
                  </div>
                </div>
              </div>
            </div>
            </div>
          )}



            </div>
          </div>
        </div>

  );
}