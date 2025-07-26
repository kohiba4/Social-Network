"use client";

import "./globals.css"
import SideNav from "@/app/ui/dashboard/sidenav"
import { SessionProvider } from "next-auth/react"
import { WebSocketProvider } from "@/lib/websocketContext"
import { NotificationProvider } from "@/components/NotificationContext"
import type { ReactNode } from "react"
import type { Session } from "next-auth"

interface Props {
  children: ReactNode
  session?: Session | null
}

export default function RootLayout({ children, session }: Props) {
  return (
    <html lang="en" suppressHydrationWarning={true}>
      <body suppressHydrationWarning={true}>
        <SessionProvider session={session}>
          <NotificationProvider>
            <WebSocketProvider>
              <div className="flex h-screen flex-col md:flex-row md:overflow-hidden">
                <div className="w-full flex-none md:w-64">
                  <SideNav />
                </div>
                <div className="flex-grow p-6 md:overflow-y-auto md:p-12">{children}</div>
              </div>
            </WebSocketProvider>
          </NotificationProvider>
        </SessionProvider>
      </body>
    </html>
  )
}
