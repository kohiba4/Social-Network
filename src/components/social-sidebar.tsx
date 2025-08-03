"use client";

import type * as React from "react";
import {
  Home,
  Users,
  MessageCircle,
  Bell,
  User,
  Settings,
  LogOut,
  UserPlus,
} from "lucide-react";
import { useSession, signOut, signIn } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useNotificationContext } from "@/components/NotificationContext";
import UserLogo from "@/app/ui/user-logo";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
} from "@/components/ui/sidebar";

export function SocialSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const { unreadCount } = useNotificationContext();

  const mainNavItems = [
    {
      title: "Home",
      url: "/dashboard",
      icon: Home,
      isActive: pathname === "/dashboard",
    },
    {
      title: "Groups",
      url: "/groups",
      icon: Users,
      isActive: pathname === "/groups" || pathname.startsWith("/groups/"),
    },
    {
      title: "Messages",
      url: "/messages",
      icon: MessageCircle,
      isActive: pathname === "/messages",
    },
    {
      title: "Notifications",
      url: "/notifications",
      icon: Bell,
      isActive: pathname === "/notifications",
      badge:
        unreadCount > 0
          ? unreadCount > 99
            ? "99+"
            : unreadCount.toString()
          : undefined,
    },
    {
      title: "Users",
      url: "/users",
      icon: UserPlus,
      isActive: pathname === "/users" || pathname.startsWith("/users/"),
    },
  ];

  const secondaryNavItems = [
    {
      title: "Profile",
      url: "/profile",
      icon: User,
      isActive: pathname === "/profile",
    },
  ];

  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-4 py-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Home className="h-4 w-4" />
          </div>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-semibold">Social Network</span>
            <span className="truncate text-xs">Connect & Share</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {/* User Profile Section */}
        {session?.user && (
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild className="h-auto p-3">
                    <a
                      href="/profile"
                      className="flex items-center gap-3 w-full"
                    >
                      <UserLogo />
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        <SidebarSeparator />

        {/* Main Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={item.isActive}>
                    <a href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                  {item.badge && (
                    <SidebarMenuBadge className="bg-red-500 text-white">
                      {item.badge}
                    </SidebarMenuBadge>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        {/* Secondary Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel>Account</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {secondaryNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={item.isActive}>
                    <a href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          {session?.user ? (
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() => signOut()}
                className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
              >
                <LogOut />
                <span>Sign Out</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ) : (
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() => signIn()}
                className="text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-950"
              >
                <LogOut />
                <span>Sign In</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
