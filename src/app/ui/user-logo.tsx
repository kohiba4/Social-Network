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
  // Remove "backend/pkg/db/" from userImage if present
  const sanitizedUserImage = userImage
    ? userImage.replace(/^backend\/pkg\/db\//, '')
    : undefined;

  return (
    <div className="gap-2 flex flex-row items-center leading-none text-white">
      <div className="relative h-10 w-10">
        {!imageError && sanitizedUserImage ? (
          <Image
            src={getImageUrl(sanitizedUserImage)}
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
