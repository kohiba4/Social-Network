"use client";
import {
  UserGroupIcon,
  HomeIcon,
  BellAlertIcon,
  ChatBubbleLeftEllipsisIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import { useNotificationContext } from "@/components/NotificationContext";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

export default function NavLinks() {
  const pathname = usePathname();
  const { unreadCount } = useNotificationContext();

  const links = [
    { name: "Home", href: "/dashboard", icon: HomeIcon },
    {
      name: "Groups",
      href: "/groups",
      icon: UserGroupIcon,
    },
    {
      name: "Messages",
      href: "/messages",
      icon: ChatBubbleLeftEllipsisIcon,
    },
    {
      name: "Notifications",
      href: "/notifications",
      icon: BellAlertIcon,
      badge: unreadCount,
    },
    {
      name: "Users",
      href: "/users",
      icon: UserIcon,
    },
    {
      name: "Profile",
      href: "/profile",
      icon: UserIcon,
    },
  ];

  return (
    <>
      {links.map((link) => {
        const LinkIcon = link.icon;
        return (
          <Link
            key={link.name}
            href={link.href}
            className={clsx(
              "flex h-[48px] grow items-center justify-center gap-1 sm:gap-2 rounded-md bg-gray-50 dark:bg-gray-800 text-black dark:text-white p-2 sm:p-3 text-xs sm:text-sm font-medium hover:bg-sky-100 dark:hover:bg-sky-900 hover:text-blue-600 dark:hover:text-blue-400 md:flex-none md:justify-start md:p-2 md:px-3 transition-colors min-w-fit",
              {
                "bg-sky-100 dark:bg-sky-900 text-blue-600 dark:text-blue-400":
                  pathname === link.href,
              },
            )}
          >
            <div className="relative inline-block flex-shrink-0">
              <LinkIcon className="w-4 sm:w-5 md:w-6" />
              {typeof link.badge === "number" && link.badge > 0 && (
                <span className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 flex items-center justify-center bg-red-500 text-white rounded-full w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 text-[10px] sm:text-xs font-bold">
                  {link.badge > 99 ? "99+" : link.badge}
                </span>
              )}
            </div>
            <p className="hidden sm:hidden md:block text-xs lg:text-sm truncate">
              {link.name}
            </p>
          </Link>
        );
      })}
    </>
  );
}
