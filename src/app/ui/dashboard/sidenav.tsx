import Link from "next/link";
import NavLinks from "@/app/ui/dashboard/nav-links";
import UserLogo from "@/app/ui/user-logo";
import { signOut, signIn, useSession } from "next-auth/react";
import { PowerIcon } from "@heroicons/react/24/outline";

export default function SideNav() {
  const { data: session } = useSession();
  return (
    <div className="flex h-full flex-col px-3 py-4 md:px-2.5">
      <Link
        className="mb-2 flex h-10 justify-start rounded-md bg-white p-1 md:h-[48px]"
        href={`/profile`}
      >
        <div className=" text-black flex flex-row items-center leading-none">
          <UserLogo />
        </div>
      </Link>
      <div className="flex grow flex-row justify-between space-x-2 md:flex-col md:space-x-0 md:space-y-2">
        <NavLinks />
        <div className="hidden h-auto w-full grow rounded-md bg-gray-50 md:block"></div>
        <div className="flex h-[48px] w-full grow items-center justify-center gap-2 rounded-md bg-gray-50 text-black p-3 text-sm font-medium hover:bg-sky-100 hover:text-blue-600 md:flex-none md:justify-start md:p-2 md:px-3">
          {session?.user ? (
            <>
              <button
                className="flex h-[48px] w-full grow items-center justify-center gap-2 rounded-md bg-gray-80 text-black p-3 text-sm font-medium hover:bg-sky-80 hover:text-blue-600 md:flex-none md:justify-start md:p-2 md:px-3"
                onClick={() => signOut()}
              >
                <PowerIcon className="w-6" />
                Sign Out
              </button>
            </>
          ) : (
            <button
              className="flex h-[48px] w-full grow items-center justify-center gap-2 rounded-md bg-gray-50 text-black p-3 text-sm font-medium hover:bg-sky-100 hover:text-blue-600 md:flex-none md:justify-start md:p-2 md:px-3"
              onClick={() => signIn()}
            >
              <PowerIcon className="w-6" />
              Sign In
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
