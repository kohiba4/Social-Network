"use client";
import { useSession } from "next-auth/react";
import UserLogo from "@/app/ui/user-logo";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { UserCircleIcon } from '@heroicons/react/24/outline';

export default function Page() {
  const { data: session } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!session) {
      router.push("/login");
    }
  }, [session, router]);

  if (!session) {
    return null;
  }

  // Get user data
  const userName = session.user?.name || '';
  const userEmail = session.user?.email || '';
  const userImage = session.user?.image || session.user?.pfp || '';

  // Get initials for fallback
  const getInitials = (name: string) => {
    if (!name) return '';
    return name.split(' ').map(n => n.charAt(0).toUpperCase()).join('').slice(0, 2);
  };

  return (
    <div className="flex flex-col items-center justify-center h-full p-8">
      {/* Large Profile Image */}
      <div className="mb-6">
        {userImage ? (
          <img
            src={userImage}
            alt={`${userName}'s profile`}
            className="w-32 h-32 rounded-full object-cover border-4 border-gray-200 shadow-lg"
            onError={(e) => {
              // Fallback to initials if image fails to load
              e.currentTarget.style.display = 'none';
              e.currentTarget.nextElementSibling?.classList.remove('hidden');
            }}
          />
        ) : null}
        
        {/* Fallback: Initials or Icon */}
        <div 
          className={`${userImage ? 'hidden' : 'flex'} w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-4xl border-4 border-gray-200 shadow-lg`}
        >
          {getInitials(userName) || <UserCircleIcon className="w-20 h-20" />}
        </div>
      </div>

      {/* User Information */}
      <h1 className="text-3xl font-bold text-gray-900 mb-2">{userName}</h1>
      <p className="text-gray-600 text-lg mb-4">{userEmail}</p>
      
      {/* Action Buttons */}
      <div className="flex space-x-4">
        <button 
          onClick={() => router.push('/profile/edit')}
          className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          Edit Profile
        </button>
        <button 
          onClick={() => router.push('/dashboard')}
          className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}