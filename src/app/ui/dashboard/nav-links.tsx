"use client";
import {
  UserGroupIcon,
  HomeIcon,
  BellAlertIcon,
  ChatBubbleLeftEllipsisIcon,
  UserIcon,
} from "@heroicons/react/24/outline";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import clsx from "clsx";

export default function NavLinks() {
  const pathname = usePathname();
  const { data: session } = useSession();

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
            <LinkIcon className="w-6" />
            <p className="hidden md:block">{link.name}</p>
          </Link>
        );
      })}
    </>
  );
}