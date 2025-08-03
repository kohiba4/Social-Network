// "use client"

// import Link from "next/link"
// import NavLinks from "@/app/ui/dashboard/nav-links"
// import UserLogo from "@/app/ui/user-logo"
// import { signOut, signIn, useSession } from "next-auth/react"
// import { PowerIcon } from "@heroicons/react/24/outline"

// export default function SideNav() {
//   const { data: session } = useSession()

//   return (
//     <div className="flex h-full flex-col px-2 py-3 sm:px-3 sm:py-4 md:px-2.5 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700">
//       <Link
//         className="mb-2 flex h-10 justify-start rounded-md bg-white dark:bg-gray-800 p-1 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors md:h-[48px]"
//         href={`/profile`}
//       >
//         <div className="text-black dark:text-white flex flex-row items-center leading-none w-full">
//           <UserLogo />
//         </div>
//       </Link>

//       <div className="flex grow flex-row space-x-1 sm:space-x-2 md:flex-col md:space-x-0 md:space-y-2 overflow-x-auto md:overflow-x-visible">
//         <NavLinks />

//         <div className="flex h-[48px] w-full grow items-center justify-center gap-2 rounded-md bg-gray-50 dark:bg-gray-800 text-black dark:text-white p-2 sm:p-3 text-xs sm:text-sm font-medium hover:bg-sky-100 dark:hover:bg-sky-900 hover:text-blue-600 dark:hover:text-blue-400 md:flex-none md:justify-start md:p-2 md:px-3 transition-colors min-w-fit">
//           {session?.user ? (
//             <button
//               className="flex h-full w-full grow items-center justify-center gap-1 sm:gap-2 rounded-md p-1 sm:p-2 text-xs sm:text-sm font-medium hover:bg-sky-100 dark:hover:bg-sky-900 hover:text-blue-600 dark:hover:text-blue-400 md:flex-none md:justify-start transition-colors"
//               onClick={() => signOut()}
//             >
//               <PowerIcon className="w-4 sm:w-5 md:w-6 flex-shrink-0" />
//               <span className="hidden sm:inline md:inline">Sign Out</span>
//             </button>
//           ) : (
//             <button
//               className="flex h-full w-full grow items-center justify-center gap-1 sm:gap-2 rounded-md p-1 sm:p-2 text-xs sm:text-sm font-medium hover:bg-sky-100 dark:hover:bg-sky-900 hover:text-blue-600 dark:hover:text-blue-400 md:flex-none md:justify-start transition-colors"
//               onClick={() => signIn()}
//             >
//               <PowerIcon className="w-4 sm:w-5 md:w-6 flex-shrink-0" />
//               <span className="hidden sm:inline md:inline">Sign In</span>
//             </button>
//           )}
//         </div>
//       </div>
//     </div>
//   )
// }
