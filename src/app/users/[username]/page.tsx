
//   'use client';

// import React, { useState, useEffect } from 'react';
// import { useAuth } from '@/hooks/useAuth';
// import LoginPromptModal from '@/components/LoginPromptModal';

// interface ProfileData {
//   id: number;
//   username: string;
//   firstName: string;
//   lastName: string;
//   name: string;
//   about: string;
//   profile_picture: string;
//   is_private: boolean;
//   followers: number;
//   following: number;
// }

// // Fetch actual profile data from the backend
// async function getProfile(username: string): Promise<ProfileData | null> {
//   try {
//     const res = await fetch(`http://localhost:8080/api/profiles/${username}`, {
//       next: { revalidate: 60 } // Cache for 60 seconds
//     });
    
//     if (!res.ok) {
//       return null;
//     }
    
//     return await res.json();
//   } catch (error) {
//     console.error('Error fetching profile:', error);
//     return null;
//   }
// }


// export default function ProfilePage({
//   params,
// }: {
//   params: { username: string };
// }) {

//   const [profile, setProfile] = useState<ProfileData | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [showLoginModal, setShowLoginModal] = useState(false);
//   const { isAuthenticated } = useAuth();

//   useEffect(() => {
//     const fetchProfile = async () => {
//       const profileData = await getProfile(params.username);
//       setProfile(profileData);
//       setLoading(false);
//     };

//     fetchProfile();
//   }, [params.username]);

//   const handleFollowersClick = () => {
//     if (!isAuthenticated) {
//       setShowLoginModal(true);
//       return;
//     }
//     // TODO: Navigate to followers page or show followers list
//     console.log('Show followers');
//   };

//   const handleFollowingClick = () => {
//     if (!isAuthenticated) {
//       setShowLoginModal(true);
//       return;
//     }
//     // TODO: Navigate to following page or show following list
//     console.log('Show following');
//   };

//   if (loading) {
//     return (
//       <div className="p-6 max-w-md mx-auto bg-white rounded-2xl shadow">
//         <div className="animate-pulse">
//           <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-4"></div>
//           <div className="h-8 bg-gray-200 rounded mb-2"></div>
//           <div className="h-4 bg-gray-200 rounded mb-4"></div>
//         </div>
//       </div>
//     );
//   }

//   if (!profile) {
//     return (
//       <div className="p-6 max-w-md mx-auto bg-white rounded-2xl shadow">
//         <h1 className="text-2xl font-semibold text-red-500">
//           User not found
//         </h1>
//         <p className="text-gray-600 mt-2">
//           The user "{params.username}" does not exist.
//         </p>
//       </div>
//     );
//   }

//   return (









//     <>
//       <div className="p-6 max-w-md mx-auto bg-white rounded-2xl shadow">
//         {/* Profile Picture */}
//         <div className="flex justify-center mb-4">
//           <img
//             src={`http://localhost:8080/images/${profile.profile_picture}`}
//             alt={`${profile.name} avatar`}
//             className="w-24 h-24 rounded-full object-cover bg-gray-200"
//           />
//         </div>





//         {/* Name */}
//         <h1 className="text-3xl font-semibold mb-2 text-center">
//           {profile.firstName} {profile.lastName}
//         </h1>










//         {/* Username */}
//         <p className="text-gray-600 mb-2 text-center">
//           <strong>@{profile.username}</strong>
//         </p>







//         {/* About */}
//         {profile.about && (
//           <p className="text-gray-700 mb-4 text-center">
//             {profile.about}
//           </p>
//         )}

//         {/* Followers and Following - Clickable */}
//         <div className="flex items-center justify-center space-x-6 mb-6">
//           <button
//             onClick={handleFollowersClick}
//             className="text-center hover:bg-gray-50 p-2 rounded-lg transition-colors"
//           >
//             <div className="text-xl font-bold">{profile.followers}</div>
//             <div className="text-gray-600 text-sm">Followers</div>
//           </button>
//           <button
//             onClick={handleFollowingClick}
//             className="text-center hover:bg-gray-50 p-2 rounded-lg transition-colors"
//           >
//             <div className="text-xl font-bold">{profile.following}</div>
//             <div className="text-gray-600 text-sm">Following</div>
//           </button>
//         </div>

//         {/* Privacy indicator */}
//         {profile.is_private && (
//           <div className="mb-4 text-center">
//             <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
//               🔒 Private Account
//             </span>
//           </div>
//         )}

//         {/* Follow Button */}
//         <div className="text-center">


//           <button className="px-6 py-2 rounded-2xl border border-blue-500 hover:bg-blue-50 transition-colors">
//             Follow
//           </button>
//         </div>
//       </div>

















//       {/* Login Prompt Modal */}
//       <LoginPromptModal 
//         isOpen={showLoginModal} 
//         onClose={() => setShowLoginModal(false)} 
//       />
//     </>
//   );
// }
