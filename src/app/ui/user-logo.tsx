import { UserCircleIcon } from '@heroicons/react/24/outline';
import { lusitana } from '@/app/ui/fonts';

export default function UserLogo() {
  return (
    <div
      className={`${lusitana.className} flex flex-row items-center leading-none text-white`}
    >
      {/* place holder till we implement user pfp */}
      <UserCircleIcon className="h-12 w-12" />
      <p className="text-[44px]">"pfp"</p>
    </div>
  );
}
