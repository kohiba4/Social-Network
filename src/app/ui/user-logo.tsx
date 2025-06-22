import { UserCircleIcon } from '@heroicons/react/24/outline';
import { useSession } from 'next-auth/react';

export default function UserLogo() {
  const { data: session } = useSession();
  return (
    <div
      className={` gap-2 flex flex-row items-center leading-none text-black`}
    >
      {/* place holder till we implement user pfp */}
      <UserCircleIcon className="h-10 w-10 " />
      <p>{session?.user?.name}</p>
    </div>
  );
}
