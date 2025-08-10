"use client";

import "./globals.css";
import { SessionProvider } from "next-auth/react";
import { WebSocketProvider } from "@/lib/websocketContext";
import { NotificationProvider } from "@/components/NotificationContext";
import { SessionManager } from "@/components/SessionManager";
import { SocialSidebar } from "@/components/social-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { Session } from "next-auth";

interface Props {
  children: ReactNode;
  session?: Session | null;
}

export default function RootLayout({ children, session }: Props) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/api/auth/login";

  return (
    <html lang="en" suppressHydrationWarning={true}>
      <body suppressHydrationWarning={true} className="bg-background overflow-hidden">
        <SessionProvider session={session}>
          <SessionManager>
            <NotificationProvider>
              <WebSocketProvider>
                {isLoginPage ? (
                  <main className="flex-1 overflow-auto">{children}</main>
                ) : (
                  <SidebarProvider>
                    <SocialSidebar />
                    <SidebarInset>
                      <main className="flex-1 overflow-auto">{children}</main>
                    </SidebarInset>
                  </SidebarProvider>
                )}
              </WebSocketProvider>
            </NotificationProvider>
          </SessionManager>
        </SessionProvider>
      </body>
    </html>
  );
}
