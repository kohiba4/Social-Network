"use client";

import { UserCircleIcon } from '@heroicons/react/24/outline';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { useState, useEffect } from 'react';

interface ProfileData {
  pfp: string;
  firstName: string;
  lastName: string;
}

export default function UserLogo() {
  const { data: session } = useSession();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (!session?.user?.id) return;

    const fetchProfile = async () => {
      try {
        const response = await fetch(
          `http://localhost:8080/api/profile/${session.user.id}?userId=${session.user.id}`,
          {
            credentials: 'include',
            headers: {
              'X-User-ID': session.user.id || '',
            },
          }
        );

        if (response.ok) {
          const data = await response.json();
          setProfileData(data);
          setImageError(false); // Reset error state when new data arrives
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      }
    };

    fetchProfile();
  }, [session?.user?.id]);

  const userImage = profileData?.pfp || session?.user?.pfp || '';
  const userName =
    profileData?.firstName && profileData?.lastName
      ? `${profileData.firstName} ${profileData.lastName}`
      : session?.user?.name || '';

  const getImageUrl = (imagePath: string) => {
    if (!imagePath) return '';
    if (imagePath.startsWith('http')) return imagePath;
    return `http://localhost:8080/${imagePath.startsWith('/') ? imagePath.slice(1) : imagePath}`;
  };

  return (
    <div className="gap-2 flex flex-row items-center leading-none text-black">
      <div className="relative h-10 w-10">
        {!imageError && userImage ? (
          <Image
            src={getImageUrl(userImage)}
            alt={`${userName}'s profile`}
            width={40}
            height={40}
            className="h-10 w-10 rounded-full object-cover"
            onError={() => {
              console.error('Failed to load image:', userImage);
              setImageError(true);
            }}
            priority
          />
        ) : (
          <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
            <UserCircleIcon className="h-6 w-6 text-gray-500" />
          </div>
        )}
      </div>
      <p>{userName}</p>
    </div>
  );
}


// "use client"

// import { UserCircleIcon } from "@heroicons/react/24/outline"
// import { useSession } from "next-auth/react"
// import Image from "next/image"
// import { useState, useEffect } from "react"

// interface ProfileData {
//   pfp: string
//   firstName: string
//   lastName: string
// }

// export default function UserLogo() {
//   const { data: session } = useSession()
//   const [profileData, setProfileData] = useState<ProfileData | null>(null)
//   const [imageError, setImageError] = useState(false)
//   const [isLoading, setIsLoading] = useState(true)

//   useEffect(() => {
//     if (!session?.user?.id) {
//       setIsLoading(false)
//       return
//     }

//     const fetchProfile = async () => {
//       try {
//         setIsLoading(true)
//         const response = await fetch(`http://localhost:8080/api/profile/${session.user.id}?userId=${session.user.id}`, {
//           credentials: "include",
//           headers: {
//             "X-User-ID": session.user.id || "",
//           },
//         })

//         if (response.ok) {
//           const data = await response.json()
//           console.log("Profile data received:", data) // Debug log
//           setProfileData(data)
//           setImageError(false) // Reset error state when new data arrives
//         } else {
//           console.error("Failed to fetch profile:", response.status)
//         }
//       } catch (error) {
//         console.error("Error fetching profile:", error)
//       } finally {
//         setIsLoading(false)
//       }
//     }

//     fetchProfile()
//   }, [session?.user?.id])

//   // Determine the image source with proper fallback logic
//   const getImageSource = () => {
//     // Priority: profileData.pfp > session.user.pfp > null
//     let imagePath = ""

//     if (profileData?.pfp) {
//       imagePath = profileData.pfp
//     } else if (session?.user?.pfp) {
//       imagePath = session.user.pfp
//     }

//     if (!imagePath) return null

//     // Handle different URL formats
//     if (imagePath.startsWith("http")) {
//       return imagePath
//     }

//     // Remove leading slash if present and add base URL
//     const cleanPath = imagePath.startsWith("/") ? imagePath.slice(1) : imagePath
//     return `http://localhost:8080/${cleanPath}`
//   }

//   const getUserName = () => {
//     if (profileData?.firstName && profileData?.lastName) {
//       return `${profileData.firstName} ${profileData.lastName}`
//     }
//     return session?.user?.name || session?.user?.username || "User"
//   }

//   const imageSource = getImageSource()
//   const userName = getUserName()

//   console.log("Render state:", {
//     imageSource,
//     imageError,
//     isLoading,
//     profileData: profileData?.pfp,
//     sessionPfp: session?.user?.pfp,
//   }) // Debug log

//   return (
//     <div className="gap-2 flex flex-row items-center leading-none text-black">
//       <div className="relative h-10 w-10">
//         {!imageError && imageSource && !isLoading ? (
//           <Image
//             src={imageSource || "/placeholder.svg"}
//             alt={`${userName}'s profile`}
//             width={40}
//             height={40}
//             className="h-10 w-10 rounded-full object-cover"
//             onError={(e) => {
//               console.error("Image failed to load:", imageSource)
//               console.error("Error event:", e)
//               setImageError(true)
//             }}
//             onLoad={() => {
//               console.log("Image loaded successfully:", imageSource)
//             }}
//             priority
//             unoptimized // Add this to bypass Next.js image optimization if needed
//           />
//         ) : (
//           <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center transition-all duration-200">
//             <UserCircleIcon className="h-6 w-6 text-gray-500" />
//           </div>
//         )}
//       </div>
//       <p className="text-sm font-medium">{userName}</p>
//     </div>
//   )
// }
