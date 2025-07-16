"use client";
import { useSession } from "next-auth/react";
import UserLogo from "@/app/ui/user-logo";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Profile from "@/components/ProfileComponent";
import { UserCircleIcon, PencilIcon, PhotoIcon } from '@heroicons/react/24/outline';
import Image from "next/image";
import { ProfileData } from "@/lib/api";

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
//     posts: number;
//     postsCount: Post[];
// }

// interface Post {
//   id: number;
//   content: string;
//   createdAt: string;
//   authorId: number;
//   likes: number;
// }

export default function Page() {
  const { data: session } = useSession();
  const router = useRouter();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (!session) {
      router.push("/api/auth/login");
      return;
    }
    
    // Fetch full profile data from backend
    const fetchProfile = async () => {
      try {
        const response = await fetch(`http://localhost:8080/api/profile/${session.user?.id}?userId=${session.user?.id}`, {
          credentials: 'include',
          headers: {
            'X-User-ID': session.user?.id || '',
          },
        });
        
        if (response.ok) {
          const data = await response.json();
          setProfileData(data);
        } else {
          console.error('Failed to fetch profile data');
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [session, router]);

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('avatar', file);

    try {
      const response = await fetch(`http://localhost:8080/api/profile/edit?userId=${session.user?.id}`, {
        method: 'PUT',
        body: formData,
        credentials: 'include',
        headers: {
          'X-User-ID': session.user?.id || '',
        },
      });

      if (response.ok) {
        // Refresh profile data
        window.location.reload();
      } else {
        alert('Failed to upload image');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Error uploading image');
    } finally {
      setIsUploading(false);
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

  // Get user data
  const userName = profileData?.firstName && profileData?.lastName 
    ? `${profileData.firstName} ${profileData.lastName}` 
    : session.user?.name || '';
  const userEmail = profileData?.email || session.user?.email || '';
  const userImage = profileData?.pfp || session.user?.image || '';
  const userAbout = profileData?.about || '';
  const username = profileData?.username || '';
  const joinDate = profileData?.createdAt ? new Date(profileData.createdAt).toLocaleDateString() : '';
  const following = profileData?.following || 0;
  const followers = profileData?.followers || 0;
  const posts = profileData?.posts || 0;

  // Get initials for fallback
  const getInitials = (name: string) => {
    if (!name) return '';
    return name.split(' ').map(n => n.charAt(0).toUpperCase()).join('').slice(0, 2);
  };

  if (!profileData) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-gray-500">Profile data not found.</div>
      </div>
    );
  }

  return <Profile
    profile={profileData}
    isOwnProfile={true}
    isUploading={isUploading}
    onUploadImage={handleImageUpload}
    onEditProfile={() => router.push('/profile/edit')}
  />;

  // return (
  //   <div className="min-h-screen bg-gray-50">
  //     {/* Cover Image */}
  //     <div className="h-48 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 relative">
  //       <div className="absolute inset-0 bg-black bg-opacity-20"></div>
  //     </div>

  //     {/* Profile Content */}
  //     <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
  //       <div className="relative -mt-24">
  //         {/* Profile Picture */}
  //         <div className="flex items-end justify-between mb-6">
  //           <div className="relative">
  //             {userImage ? (
  //               <Image
  //                 src={`http://localhost:8080/${userImage}`}
  //                 alt={`${userName}'s profile`}
  //                 width={128}
  //                 height={128}
  //                 className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg bg-white"
  //                 onError={(e) => {
  //                   e.currentTarget.style.display = 'none';
  //                   e.currentTarget.nextElementSibling?.classList.remove('hidden');
  //                 }}
  //               />
  //             ) : null}
              
  //             {/* Fallback: Initials or Icon */}
  //             <div 
  //               className={`${userImage ? 'hidden' : 'flex'} w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-4xl border-4 border-white shadow-lg`}
  //             >
  //               {getInitials(userName) || <UserCircleIcon className="w-20 h-20" />}
  //             </div>

  //             {/* Upload Button */}
  //             <label className="absolute bottom-0 right-0 bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-full cursor-pointer shadow-lg transition-colors">
  //               <PhotoIcon className="w-5 h-5" />
  //               <input
  //                 type="file"
  //                 accept="image/*"
  //                 onChange={handleImageUpload}
  //                 disabled={isUploading}
  //                 className="hidden"
  //               />
  //             </label>
              
  //             {isUploading && (
  //               <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
  //                 <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
  //               </div>
  //             )}
  //           </div>

  //           {/* Edit Profile Button */}
  //           <button 
  //             onClick={() => router.push('/profile/edit')}
  //             className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
  //           >
  //             <PencilIcon className="w-4 h-4" />
  //             <span>Edit Profile</span>
  //           </button>
  //         </div>

  //         {/* User Info */}
  //         <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
  //           <div className="mb-4">
  //             <h1 className="text-3xl font-bold text-gray-900 mb-1">{userName}</h1>
  //             {username && <p className="text-gray-600">@{username}</p>}
  //             <p className="text-gray-500">{userEmail}</p>
  //             {joinDate && <p className="text-gray-400 text-sm">📅 Joined {joinDate}</p>}
  //           </div>

  //           {/* About Section */}
  //           {userAbout && (
  //             <div className="mb-6">
  //               <h3 className="text-lg font-semibold text-gray-900 mb-2">About</h3>
  //               <p className="text-gray-700 leading-relaxed">{userAbout}</p>
  //             </div>
  //           )}

  //           {/* Stats */}
  //           <div className="flex space-x-6 text-sm">
  //             <div className="text-center">
  //               <div className="font-bold text-lg text-gray-900">1,234</div>
  //               <div className="text-gray-500">Profile Views</div>
  //             </div>
  //             <div className="text-center">
  //               <div className="font-bold text-lg text-gray-900">{followers}</div>
  //               <div className="text-gray-500">Followers</div>
  //             </div>
  //             <div className="text-center">
  //               <div className="font-bold text-lg text-gray-900">{following}</div>
  //               <div className="text-gray-500">Following</div>
  //             </div>
  //             <div className="text-center">
  //               <div className="font-bold text-lg text-gray-900">{posts}</div>
  //               <div className="text-gray-500">Posts</div>
  //             </div>
  //           </div>
  //         </div>

  //         {/* Privacy Settings */}
  //         <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
  //           <div className="flex items-center justify-between">
  //             <div>
  //               <h3 className="text-lg font-semibold text-gray-900">Privacy Settings</h3>
  //               <p className="text-gray-600">Your profile is {profileData?.isPrivate ? 'private' : 'public'}</p>
  //             </div>
  //             <div className="flex items-center space-x-2">
  //               <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
  //                 profileData?.isPrivate 
  //                   ? 'bg-red-100 text-red-800' 
  //                   : 'bg-green-100 text-green-800'
  //               }`}>
  //                 {profileData?.isPrivate ? '🔒 Private' : '🌍 Public'}
  //               </span>
  //             </div>
  //           </div>
  //         </div>

  //         {/* Navigation Tabs */}
  //         <div className="bg-white rounded-lg shadow-sm">
  //           <div className="border-b border-gray-200">
  //             <nav className="-mb-px flex space-x-8 px-6">
  //               <button className="border-b-2 border-blue-500 py-4 px-1 text-sm font-medium text-blue-600">
  //                 📝 Posts
  //               </button>
  //               <button className="border-b-2 border-transparent py-4 px-1 text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-gray-300">
  //                 📷 Photos
  //               </button>
  //               <button className="border-b-2 border-transparent py-4 px-1 text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-gray-300">
  //                 👥 Groups
  //               </button>
  //             </nav>
  //           </div>
            
  //           {/* Content Area */}
  //           <div className="p-6">
  //             <div className="text-center py-12">
  //               <div className="text-gray-400 text-6xl mb-4">📝</div>
  //               <h3 className="text-lg font-medium text-gray-900 mb-2">No posts yet</h3>
  //               <p className="text-gray-500">Start sharing your thoughts with your first post!</p>
  //               <button 
  //                 onClick={() => router.push('/dashboard')}
  //                 className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
  //               >
  //                 Create Post
  //               </button>
  //             </div>
  //           </div>
  //         </div>
  //       </div>
  //     </div>
  //   </div>
  // );
}