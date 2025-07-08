"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { 
  UserCircleIcon, 
  PencilIcon, 
  PhotoIcon, 
  HeartIcon, 
  ChatBubbleLeftIcon,
  ShareIcon,
  EyeIcon,
  ChartBarIcon,
  MapPinIcon
} from '@heroicons/react/24/outline';
import Image from "next/image";

interface ProfileData {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  about: string;
  pfp: string;
  isPrivate: boolean;
  createdAt: string;
}

interface PostData {
  id: number;
  image: string;
  caption: string;
  likes: number;
  comments: number;
}

export default function Page() {
  const { data: session } = useSession();
  const router = useRouter();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [activeTab, setActiveTab] = useState('posts');
  const [posts, setPosts] = useState<PostData[]>([]);
  
  useEffect(() => {
    if (!session) {
      router.push("/api/auth/login");
      return;
    }
    
    // Mock data for demonstration
    const mockPosts: PostData[] = [
      { id: 1, image: "/api/placeholder/300/300", caption: "Exploring new design trends and sharing insights from recent projects.", likes: 128, comments: 24 },
      { id: 2, image: "/api/placeholder/300/300", caption: "Working on something exciting! Can't wait to share more details soon.", likes: 89, comments: 12 },
      { id: 3, image: "/api/placeholder/300/300", caption: "Working on something exciting! Can't wait to share more details soon.", likes: 156, comments: 31 },
      { id: 4, image: "/api/placeholder/300/300", caption: "Exploring new design trends and sharing insights from recent projects.", likes: 94, comments: 18 },
      { id: 5, image: "/api/placeholder/300/300", caption: "Working on something exciting! Can't wait to share more details soon.", likes: 203, comments: 45 },
      { id: 6, image: "/api/placeholder/300/300", caption: "Exploring new design trends and sharing insights from recent projects.", likes: 167, comments: 28 },
    ];
    
    // Initialize posts
    setPosts(mockPosts);
    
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

    if (!session) {
      alert('You must be logged in to upload an image.');
      return;
    }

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
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-spin">
            <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full"></div>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Loading Profile</h2>
          <p className="text-gray-600">Getting your latest information...</p>
        </div>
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

  // Get initials for fallback
  const getInitials = (name: string) => {
    if (!name) return '';
    return name.split(' ').map(n => n.charAt(0).toUpperCase()).join('').slice(0, 2);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl animate-pulse" style={{animationDelay: '2s'}}></div>
        <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl animate-pulse" style={{animationDelay: '4s'}}></div>
      </div>
      
      {/* Main content */}
      <div className="relative z-10">
      {/* Full Width Cover Image */}
      <div className="relative full-width-container">
        <div className="h-48 sm:h-56 lg:h-72 xl:h-80 cover-gradient relative w-full">
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
          <div className="absolute inset-0 opacity-10">
            <div className="w-full h-full bg-white bg-opacity-5 bg-[radial-gradient(circle_at_1px_1px,_white_1px,_transparent_0)]" style={{backgroundSize: '20px 20px'}}></div>
          </div>
        </div>
        
        {/* Profile Content Container */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col xl:flex-row gap-6">
            {/* Main Content */}
            <div className="flex-1 min-w-0">
              {/* Profile Header */}
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-6 border border-gray-100 -mt-20 backdrop-blur-sm">
                <div className="px-4 sm:px-6 lg:px-8 pb-6 pt-24 relative">
                  {/* Decorative elements */}
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>
                  {/* Avatar and Edit Button */}
                  <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between -mt-32 sm:-mt-36 mb-6 gap-4">                  <div className="avatar-container avatar-glow relative flex-shrink-0">
                    {userImage ? (
                      <Image
                        src={`http://localhost:8080/${userImage}`}
                        alt={`${userName}'s profile`}
                        width={128}
                        height={128}
                        className="w-32 h-32 sm:w-36 sm:h-36 lg:w-40 lg:h-40 rounded-full object-cover border-4 sm:border-6 border-white shadow-xl bg-white ring-2 ring-white/50"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          e.currentTarget.nextElementSibling?.classList.remove('hidden');
                        }}
                      />
                    ) : null}
                      
                      {/* Fallback: Initials or Icon */}
                      <div 
                        className={`${userImage ? 'hidden' : 'flex'} w-32 h-32 sm:w-36 sm:h-36 lg:w-40 lg:h-40 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-3xl sm:text-4xl lg:text-5xl border-4 sm:border-6 border-white shadow-xl ring-2 ring-white/50`}
                      >
                        {getInitials(userName) || <UserCircleIcon className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24" />}
                      </div>

                      {/* Upload Button */}
                      <label className="absolute bottom-1 right-1 sm:bottom-2 sm:right-2 bg-blue-500 hover:bg-blue-600 text-white p-2 sm:p-3 rounded-full cursor-pointer shadow-lg transition-all duration-200 hover:scale-110">
                        <PhotoIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          disabled={isUploading}
                          className="hidden"
                        />
                      </label>
                      
                      {isUploading && (
                        <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                          <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-4 border-white border-t-transparent"></div>
                        </div>
                      )}
                    </div>

                    {/* Edit Profile Button */}
                    <button 
                      onClick={() => router.push('/profile/edit')}
                      className="flex items-center justify-center space-x-2 px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-full hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 font-medium text-sm sm:text-base"
                    >
                      <PencilIcon className="w-4 h-4" />
                      <span>Edit Profile</span>
                    </button>
                  </div>

                  {/* User Info */}
                  <div className="mb-6">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-4">
                      <div className="flex items-center gap-3">
                        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text">{userName}</h1>
                        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-3 py-1 rounded-full text-xs sm:text-sm font-semibold shadow-lg badge-float">
                          PRO
                        </div>
                        <div className="w-6 h-6 text-green-500">
                          <svg fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        </div>
                      </div>
                    </div>
                    {username && (
                      <p className="text-lg sm:text-xl text-gray-600 mb-3 font-medium">@{username}</p>
                    )}
                    <div className="flex items-center text-gray-500 mb-4">
                      <MapPinIcon className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-gray-400" />
                      <span className="text-sm sm:text-base">San Francisco, CA</span>
                      <span className="mx-2 text-gray-300">•</span>
                      <span className="text-sm sm:text-base">Joined {joinDate || 'January 2024'}</span>
                    </div>
                    {userAbout && (
                      <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-4 mb-4">
                        <p className="text-gray-700 text-sm sm:text-base leading-relaxed">{userAbout}</p>
                      </div>
                    )}
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center">
                        <span className="w-2 h-2 bg-green-500 rounded-full mr-2 pulse-dot"></span>
                        Active now
                      </div>
                      <div className="flex items-center">
                        <EyeIcon className="w-4 h-4 mr-1" />
                        {Math.floor(Math.random() * 500) + 100} views today
                      </div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex justify-center sm:justify-start space-x-8 sm:space-x-12 text-center border-b border-gray-200 pb-6 mb-6">
                    <div className="group cursor-pointer profile-stat-card transform hover:scale-105 transition-transform duration-200">
                      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-3 mb-2">
                        <div className="font-bold text-xl sm:text-2xl lg:text-3xl text-gray-900 group-hover:text-blue-600 transition-colors">{Math.floor(Math.random() * 1000) + 500}</div>
                        <div className="text-gray-500 text-xs sm:text-sm uppercase tracking-wide font-medium">Followers</div>
                      </div>
                    </div>
                    <div className="group cursor-pointer profile-stat-card transform hover:scale-105 transition-transform duration-200">
                      <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-3 mb-2">
                        <div className="font-bold text-xl sm:text-2xl lg:text-3xl text-gray-900 group-hover:text-purple-600 transition-colors">{Math.floor(Math.random() * 1000) + 800}</div>
                        <div className="text-gray-500 text-xs sm:text-sm uppercase tracking-wide font-medium">Following</div>
                      </div>
                    </div>
                    <div className="group cursor-pointer profile-stat-card transform hover:scale-105 transition-transform duration-200">
                      <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-3 mb-2">
                        <div className="font-bold text-xl sm:text-2xl lg:text-3xl text-gray-900 group-hover:text-green-600 transition-colors">{posts.length}</div>
                        <div className="text-gray-500 text-xs sm:text-sm uppercase tracking-wide font-medium">Posts</div>
                      </div>
                    </div>
                  </div>

                  {/* Navigation Tabs */}
                  <div className="overflow-x-auto">
                    <nav className="flex space-x-6 sm:space-x-8 min-w-max">
                      <button 
                        onClick={() => setActiveTab('posts')}
                        className={`tab-button py-3 sm:py-4 px-1 border-b-3 font-semibold text-sm sm:text-base transition-all duration-200 whitespace-nowrap ${
                          activeTab === 'posts' 
                            ? 'border-blue-500 text-blue-600' 
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        Posts
                      </button>
                      <button 
                        onClick={() => setActiveTab('about')}
                        className={`tab-button py-3 sm:py-4 px-1 border-b-3 font-semibold text-sm sm:text-base transition-all duration-200 whitespace-nowrap ${
                          activeTab === 'about' 
                            ? 'border-blue-500 text-blue-600' 
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        About
                      </button>
                      <button 
                        onClick={() => setActiveTab('photos')}
                        className={`tab-button py-3 sm:py-4 px-1 border-b-3 font-semibold text-sm sm:text-base transition-all duration-200 whitespace-nowrap ${
                          activeTab === 'photos' 
                            ? 'border-blue-500 text-blue-600' 
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        Photos
                      </button>
                      <button 
                        onClick={() => setActiveTab('groups')}
                        className={`tab-button py-3 sm:py-4 px-1 border-b-3 font-semibold text-sm sm:text-base transition-all duration-200 whitespace-nowrap ${
                          activeTab === 'groups' 
                            ? 'border-blue-500 text-blue-600' 
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        Groups
                      </button>
                    </nav>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="w-full lg:w-80 xl:w-96 space-y-6">
              {/* Quick Actions */}
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl shadow-lg p-6 text-white">
                <h3 className="text-lg font-bold mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <button className="w-full bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-colors rounded-lg p-3 flex items-center justify-center gap-2 text-sm font-medium">
                    <PencilIcon className="w-4 h-4" />
                    Create Post
                  </button>
                  <button className="w-full bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-colors rounded-lg p-3 flex items-center justify-center gap-2 text-sm font-medium">
                    <UserCircleIcon className="w-4 h-4" />
                    Find Friends
                  </button>
                </div>
              </div>

              {/* Privacy Settings */}
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 sidebar-card">
                <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                  <span className="w-6 h-6 mr-2 text-blue-600">🔒</span>
                  Privacy Settings
                </h3>
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-gray-900 mb-1">Profile Visibility</p>
                        <p className="text-sm text-gray-600">Control who can see your profile</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          !profileData?.isPrivate ? 'bg-blue-600' : 'bg-gray-300'
                        }`}>
                          <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            !profileData?.isPrivate ? 'translate-x-6' : 'translate-x-1'
                          }`} />
                        </div>
                        <span className="text-sm font-semibold text-gray-900">
                          {profileData?.isPrivate ? 'Private' : 'Public'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-gray-900 mb-1">Online Status</p>
                        <p className="text-sm text-gray-600">Show when you&apos;re active</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors bg-green-600">
                          <span className="inline-block h-4 w-4 transform rounded-full bg-white transition-transform translate-x-6" />
                        </div>
                        <span className="text-sm font-semibold text-gray-900">On</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Profile Stats */}
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 sidebar-card">
                <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                  <ChartBarIcon className="w-6 h-6 mr-2 text-purple-600" />
                  Profile Stats
                </h3>
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mr-3">
                          <EyeIcon className="w-6 h-6 text-green-600" />
                        </div>
                        <div>
                          <p className="text-gray-700 font-medium">Profile Views</p>
                          <p className="text-xs text-gray-500">This month</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-2xl text-gray-900">1,234</div>
                        <div className="text-xs text-green-600">+12% ↗</div>
                      </div>
                    </div>
                  </div>
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mr-3">
                          <ChartBarIcon className="w-6 h-6 text-purple-600" />
                        </div>
                        <div>
                          <p className="text-gray-700 font-medium">Post Engagement</p>
                          <p className="text-xs text-gray-500">Average rate</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-2xl text-gray-900">87%</div>
                        <div className="text-xs text-purple-600">+5% ↗</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Activity Summary */}
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 sidebar-card">
                <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                  <span className="w-6 h-6 mr-2 text-orange-600">⚡</span>
                  Recent Activity
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                      <HeartIcon className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">New followers</p>
                      <p className="text-xs text-gray-500">23 people followed you</p>
                    </div>
                    <span className="text-xs text-gray-400">2h</span>
                  </div>
                  <div className="flex items-center p-3 bg-gradient-to-r from-green-50 to-blue-50 rounded-xl">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mr-3">
                      <ChatBubbleLeftIcon className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">Comments received</p>
                      <p className="text-xs text-gray-500">45 new comments</p>
                    </div>
                    <span className="text-xs text-gray-400">5h</span>
                  </div>
                  <div className="flex items-center p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl">
                    <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mr-3">
                      <PhotoIcon className="w-5 h-5 text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">Photos liked</p>
                      <p className="text-xs text-gray-500">156 likes on recent photos</p>
                    </div>
                    <span className="text-xs text-gray-400">1d</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full Width Content Sections */}
      <div className="w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col xl:flex-row gap-6">
            {/* Main Content */}
            <div className="flex-1 min-w-0">
              {/* Posts Grid Section */}
              {activeTab === 'posts' && (
                <div className="w-full">
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Recent Posts</h2>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <span>{posts.length} posts</span>
                        <span>•</span>
                        <span>Last updated 2h ago</span>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl shadow-lg responsive-padding border border-gray-100">
                    <div className="posts-grid">
                      {posts.map((post, index) => (
                        <div key={post.id} className="group bg-white border border-gray-200 rounded-xl overflow-hidden post-card">
                          {/* Post number badge */}
                          <div className="absolute top-3 left-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-xs px-2 py-1 rounded-full font-semibold z-10">
                            #{index + 1}
                          </div>
                          
                          <div className="aspect-square bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center relative overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
                              <PhotoIcon className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 group-hover:text-blue-500 transition-colors" />
                            </div>
                            <div className="absolute inset-0 bg-gradient-to-t from-black/0 to-black/0 group-hover:from-black/10 group-hover:to-black/0 transition-all"></div>
                            
                            {/* Overlay icons */}
                            <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button className="bg-white/90 backdrop-blur-sm p-2 rounded-full hover:bg-white transition-colors">
                                <HeartIcon className="w-4 h-4 text-gray-600" />
                              </button>
                              <button className="bg-white/90 backdrop-blur-sm p-2 rounded-full hover:bg-white transition-colors">
                                <ShareIcon className="w-4 h-4 text-gray-600" />
                              </button>
                            </div>
                          </div>
                          
                          <div className="p-4 sm:p-6">
                            <div className="flex items-center gap-2 mb-3">
                              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                              <span className="text-xs text-gray-500 font-medium">Posted {Math.floor(Math.random() * 24) + 1}h ago</span>
                            </div>
                            <p className="text-gray-800 mb-4 text-truncate-multiline text-sm sm:text-base leading-relaxed">{post.caption}</p>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-4 text-gray-500">
                                <div className="flex items-center group/like cursor-pointer hover:text-red-500 transition-colors">
                                  <HeartIcon className="w-4 h-4 mr-1" />
                                  <span className="font-medium text-sm">{post.likes}</span>
                                </div>
                                <div className="flex items-center group/comment cursor-pointer hover:text-blue-500 transition-colors">
                                  <ChatBubbleLeftIcon className="w-4 h-4 mr-1" />
                                  <span className="font-medium text-sm">{post.comments}</span>
                                </div>
                                <div className="flex items-center cursor-pointer hover:text-purple-500 transition-colors">
                                  <EyeIcon className="w-4 h-4 mr-1" />
                                  <span className="font-medium text-sm">{Math.floor(Math.random() * 500) + 100}</span>
                                </div>
                              </div>
                              <button className="text-gray-400 hover:text-gray-600 transition-colors">
                                <span className="text-sm">More</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* About Tab */}
              {activeTab === 'about' && (
                <div className="space-y-6">
                  <div className="bg-white rounded-2xl shadow-lg p-6 lg:p-8 border border-gray-100">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                      <UserCircleIcon className="w-6 h-6 mr-3 text-blue-600" />
                      About Me
                    </h2>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="space-y-6">
                        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 hover:shadow-md transition-shadow">
                          <h3 className="font-bold text-lg text-gray-900 mb-4 flex items-center">
                            <span className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                              📝
                            </span>
                            Biography
                          </h3>
                          <p className="text-gray-700 leading-relaxed">{userAbout || 'No biography available. Add one to tell people more about yourself!'}</p>
                        </div>
                        
                        <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-6 hover:shadow-md transition-shadow">
                          <h3 className="font-bold text-lg text-gray-900 mb-4 flex items-center">
                            <span className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                              📍
                            </span>
                            Location
                          </h3>
                          <p className="text-gray-700">San Francisco, CA</p>
                          <p className="text-sm text-gray-500 mt-1">Pacific Time Zone (UTC-8)</p>
                        </div>
                      </div>
                      
                      <div className="space-y-6">
                        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 hover:shadow-md transition-shadow">
                          <h3 className="font-bold text-lg text-gray-900 mb-4 flex items-center">
                            <span className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mr-3">
                              📧
                            </span>
                            Contact
                          </h3>
                          <p className="text-gray-700 break-all">{userEmail}</p>
                          <div className="mt-3 flex items-center text-sm text-gray-500">
                            <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                            Email verified
                          </div>
                        </div>
                        
                        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-6 hover:shadow-md transition-shadow">
                          <h3 className="font-bold text-lg text-gray-900 mb-4 flex items-center">
                            <span className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center mr-3">
                              🗓️
                            </span>
                            Member Since
                          </h3>
                          <p className="text-gray-700">{joinDate || 'January 2024'}</p>
                          <p className="text-sm text-gray-500 mt-1">
                            Active for {Math.floor(Math.random() * 365) + 30} days
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Additional Stats */}
                  <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                    <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                      <ChartBarIcon className="w-6 h-6 mr-3 text-purple-600" />
                      Activity Overview
                    </h3>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="text-center p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl">
                        <div className="text-2xl font-bold text-blue-600">{posts.length}</div>
                        <div className="text-sm text-gray-600">Posts Created</div>
                      </div>
                      <div className="text-center p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-xl">
                        <div className="text-2xl font-bold text-green-600">{Math.floor(Math.random() * 100) + 50}</div>
                        <div className="text-sm text-gray-600">Comments Made</div>
                      </div>
                      <div className="text-center p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl">
                        <div className="text-2xl font-bold text-purple-600">{Math.floor(Math.random() * 500) + 200}</div>
                        <div className="text-sm text-gray-600">Likes Given</div>
                      </div>
                      <div className="text-center p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl">
                        <div className="text-2xl font-bold text-orange-600">{Math.floor(Math.random() * 50) + 10}</div>
                        <div className="text-sm text-gray-600">Groups Joined</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Photos Tab */}
              {activeTab === 'photos' && (
                <div className="bg-white rounded-2xl shadow-lg responsive-padding border border-gray-100">
                  <div className="posts-grid">
                    {posts.map((post) => (
                      <div key={post.id} className="aspect-square bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl overflow-hidden card-hover cursor-pointer group">
                        <div className="w-full h-full bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center relative">
                          <PhotoIcon className="w-12 h-12 text-gray-400 group-hover:text-blue-500 transition-colors" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/0 to-black/0 group-hover:from-black/10 group-hover:to-black/0 transition-all"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Groups Tab */}
              {activeTab === 'groups' && (
                <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
                  <div className="text-center py-16">
                    <div className="w-32 h-32 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                      <span className="text-6xl">👥</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-4">No groups yet</h3>
                    <p className="text-gray-500 text-lg mb-8 max-w-md mx-auto">Join or create groups to connect with like-minded people and share your interests!</p>
                    <button className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-3 rounded-full hover:from-blue-600 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 font-medium">
                      Explore Groups
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Empty space for sidebar alignment */}
            <div className="hidden xl:block w-80"></div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}