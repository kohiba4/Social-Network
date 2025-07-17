"use client";
//for layout UI components/elements that are shared across all pages
import type { Metadata } from "next";
// import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SideNav from '@/app/ui/dashboard/sidenav';
import { SessionProvider } from "next-auth/react";
import { WebSocketProvider } from '@/lib/websocketContext';
import { ReactNode } from "react";
interface Props {
  children: ReactNode;
  session: any;
}

export default function RootLayout({ children, session }: Props ) {
  return (
    <html>
      <body>
        <SessionProvider session={session}>
          <WebSocketProvider>
          <div className="flex h-screen flex-col md:flex-row md:overflow-hidden">
            <div className="w-full flex-none md:w-64">
              <SideNav />
            </div>
            <div className="flex-grow p-6 md:overflow-y-auto md:p-12">{children}</div>
          </div>
          </WebSocketProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
