"use client";
import "./globals.css";
import SideNav from '@/app/ui/dashboard/sidenav';
import { SessionProvider } from "next-auth/react";
import { ReactNode } from "react";
import { Session } from "next-auth";
import NotificationsContainer from "@/components/Notifications";

interface Props {
  children: ReactNode;
  session: Session | null;
}

export default function RootLayout({ children, session }: Props ) {
  return (
    <html>
      <body>
        <SessionProvider session={session}>
        <div className="flex h-screen flex-col md:flex-row md:overflow-hidden">
          <div className="w-full flex-none md:w-64">
            <SideNav />
          </div>
          <div className="flex-grow p-6 md:overflow-y-auto md:p-12">{children}</div>
        </div>
        </SessionProvider>
      </body>
    </html>
  );
}
