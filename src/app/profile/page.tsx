"use client";
import { useSession } from "next-auth/react";
import UserLogo from "@/app/ui/user-logo";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Profile from "@/components/ProfileComponent";
import { UserCircleIcon, PencilIcon, PhotoIcon } from '@heroicons/react/24/outline';
import Image from "next/image";
import { ProfileData } from "@/lib/api";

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
}