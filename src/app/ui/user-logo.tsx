import { UserCircleIcon } from '@heroicons/react/24/outline';
import { lusitana } from '@/app/ui/fonts';
import { useSession } from 'next-auth/react';
import Image from 'next/image';

export default function UserLogo() {

    const { data: session } = useSession()
  const userId = session?.user?.id! //! tells TS that userId will not be null or undefined (trust me)
  return (
    <div
      className={`${lusitana.className} flex flex-row items-center leading-none text-white`}
    >
      {/* place holder till we implement user pfp */}
      {/* <p className="text-[44px]">"pfp"</p> */}
      {session?.user.pfp? (
        <Image
        src= {"http://localhost:8080/"+session.user.pfp}
        alt={`${session.user.name}'s profile`}
        width={80}
        height={80}
        style={{
          objectFit: 'cover', // cover, contain, none
        }}
        className="object-cover"
        />
      ) : (
          <UserCircleIcon className="h-20 w-20" />
        )}
    </div>
  );
}
