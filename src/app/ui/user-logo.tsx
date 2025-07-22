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

  useEffect(() => {
    if (!session?.user?.id) return;

    const fetchProfile = async () => {
      try {
        const response = await fetch(
          `http://localhost:8080/api/profile/${session.user?.id}?userId=${session.user?.id}`,
          {
            credentials: "include",
            headers: {
              "X-User-ID": session.user?.id || "",
            },
          }
        );

        if (response.ok) {
          const data = await response.json();
          setProfileData(data);
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      }
    };

    fetchProfile();
  }, [session]);

  const userImage = profileData?.pfp || session?.user?.pfp || "";
  const userName = profileData?.firstName && profileData?.lastName
    ? `${profileData.firstName} ${profileData.lastName}`
    : session?.user?.name || "";

  // Get initials for fallback
  const getInitials = (name: string) => {
    if (!name) return "";
    return name
      .split(" ")
      .map((n) => n.charAt(0).toUpperCase())
      .join("")
      .slice(0, 2);
  };

  return (
    <div className="gap-2 flex flex-row items-center leading-none text-black">
      {userImage ? (
        <div className="relative">
          <Image
            src={`http://localhost:8080/${userImage}`}
            alt={`${userName}'s profile`}
            width={40}
            height={40}
            className="h-10 w-10 rounded-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
              if (e.currentTarget.nextElementSibling) {
                e.currentTarget.nextElementSibling.classList.remove("hidden");
              }
            }}
          />
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 items-center justify-center text-white font-bold text-sm hidden">
            {getInitials(userName)}
          </div>
        </div>
      ) : (
        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
          {getInitials(userName) || <UserCircleIcon className="h-6 w-6" />}
        </div>
      )}
      <p>{userName}</p>
    </div>

    //events branch:
    // <div
    //   className={`${lusitana.className} flex flex-row items-center leading-none text-white`}
    // >
    //   {/* place holder till we implement user pfp */}
    //   {/* <p className="text-[44px]">"pfp"</p> */}
    //   {session?.user.pfp? (
    //     <Image
    //     src= {"http://localhost:8080/"+session.user.pfp}
    //     alt={`${session.user.name}'s profile`}
    //     width={80}
    //     height={80}
    //     style={{
    //       objectFit: 'cover', // cover, contain, none
    //     }}
    //     className="object-cover"
    //     />
    //   ) : (
    //       <UserCircleIcon className="h-20 w-20" />
    //     )}
    // </div>
  );
}