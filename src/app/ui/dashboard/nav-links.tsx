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
import { useSession } from "next-auth/react";
import clsx from "clsx";

export default function NavLinks() {
  const pathname = usePathname();
  const { data: session } = useSession();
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
              "flex h-[48px] grow items-center justify-center gap-2 rounded-md bg-gray-50 text-black p-3 text-sm font-medium hover:bg-sky-100 hover:text-blue-600 md:flex-none md:justify-start md:p-2 md:px-3",
              {
                "bg-sky-100 text-blue-600": pathname === link.href,
              }
            )}
          >
            <div className="relative inline-block">
              <LinkIcon className="w-6" />
              {typeof link.badge === "number" && link.badge > 0 && (
                <span className="absolute -top-2 -right-2 flex items-center justify-center bg-red-500 text-white rounded-full w-5 h-5 text-xs">
                  {link.badge}
                </span>
              )}
            </div>
            <p className="hidden md:block">{link.name}</p>
          </Link>
        );
      })}
    </>
  );
}
