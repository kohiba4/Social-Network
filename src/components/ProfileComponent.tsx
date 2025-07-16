'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { UserCircleIcon, PencilIcon, PhotoIcon } from '@heroicons/react/24/outline';
import Post from '@/components/post'
import PostList from '@/components/postList'
import { ProfileData } from '@/lib/api';
import { useEffect, useState, createContext, useContext } from 'react';

// interface ProfileData {
//   id: number;
//   firstName: string;
//   lastName: string;
//   email: string;
//   username: string;
//   about: string;
//   pfp: string;
//   isPrivate: boolean;
//   createdAt: string;
//   followers: number;
//   following: number;
//   posts: PostType[];
//   postsCount: number;
// }


interface UserProfileProps {
  profile: ProfileData;
  isOwnProfile: boolean;
  isUploading?: boolean;
  onUploadImage?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onEditProfile?: () => void;
  onFollowToggle?: () => void;
  followStatus?: "Follow" | "Requested" | "Following";
  setFollowStatus?: React.Dispatch<React.SetStateAction<"Follow" | "Requested" | "Following">>;
}

export default function Profile({
  profile,
  isOwnProfile,
  isUploading = false,
  onUploadImage,
  onEditProfile,
  onFollowToggle,
  followStatus,
}: UserProfileProps) {
  const router = useRouter();

  const userName = `${profile.firstName} ${profile.lastName}`;
  const userImage = profile.pfp;
  const getInitials = (name: string) => name.split(' ').map(n => n[0].toUpperCase()).join('').slice(0, 2);
  //   const [followStatus, setFollowStatus] = useState<
  //   "Follow" | "Requested" | "Following"
  // >("Follow");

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


  return (
    <div className="min-h-screen bg-gray-50">
      <div className="h-48 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 relative">
        <div className="absolute inset-0 bg-black bg-opacity-20"></div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative -mt-24">
          <div className="flex items-end justify-between mb-6">
            <div className="relative">
              {userImage ? (
                <Image
                  src={`http://localhost:8080/${userImage}`}
                  alt={`${userName}'s profile`}
                  width={128}
                  height={128}
                  className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg bg-white"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.nextElementSibling?.classList.remove('hidden');
                  }}
                />
              ) : null}

              <div className={`${userImage ? 'hidden' : 'flex'} w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-4xl border-4 border-white shadow-lg`}>
                {getInitials(userName) || <UserCircleIcon className="w-20 h-20" />}
              </div>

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
              )}

              {isOwnProfile && isUploading && (
                <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                </div>
              )}
            </div>

            {isOwnProfile ? (
              <button
                onClick={onEditProfile || (() => router.push('/profile/edit'))}
                className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
              >
                <PencilIcon className="w-4 h-4" />
                <span>Edit Profile</span>
              </button>
            ) : (
              <button
                onClick={onFollowToggle}
                // disabled={followStatus !== 'Follow'} // disable after click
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

          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <div className="mb-4">
              <h1 className="text-3xl font-bold text-gray-900 mb-1">{userName}</h1>
              <p className="text-gray-600">@{profile.username}</p>
              <p className="text-gray-500">{profile.email}</p>
              {/* <p className="text-gray-400 text-sm">📅 Joined {new Date(profile.createdAt).toLocaleDateString()}</p> */}
            </div>

            {profile.about && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">About</h3>
                <p className="text-gray-700 leading-relaxed">{profile.about}</p>
              </div>
            )}

            <div className="flex space-x-6 text-sm">
              <div className="text-center">
                <div className="font-bold text-lg text-gray-900">{profile.followers}</div>
                <div className="text-gray-500">Followers</div>
              </div>
              <div className="text-center">
                <div className="font-bold text-lg text-gray-900">{profile.following}</div>
                <div className="text-gray-500">Following</div>
              </div>
              <div className="text-center">
                <div className="font-bold text-lg text-gray-900">{profile.postsCount}</div>
                <div className="text-gray-500">Posts</div>
              </div>
            </div>
          </div>

            {/* Privacy Settings */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Privacy Settings</h3>
                  <p className="text-gray-600">Your profile is {profile?.isPrivate ? 'private' : 'public'}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    profile?.isPrivate 
                      ? 'bg-red-100 text-red-800' 
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {profile?.isPrivate ? '🔒 Private' : '🌍 Public'}
                  </span>
                </div>
              </div>
            </div>

          {/* Navigation Tabs */}
          <div className="bg-white rounded-lg shadow-sm">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8 px-6">
                <button className="border-b-2 border-blue-500 py-4 px-1 text-sm font-medium text-blue-600">
                  📝 Posts
                </button>
                <button className="border-b-2 border-transparent py-4 px-1 text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-gray-300">
                  📷 Photos
                </button>
                <button className="border-b-2 border-transparent py-4 px-1 text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-gray-300">
                  👥 Groups
                </button>
              </nav>
            </div>
            
            {/* Content Area */}
            <div className="p-6">
                {renderPostsSection()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}