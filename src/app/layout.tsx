"use client"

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
      <body suppressHydrationWarning={true} className="bg-gray-50 dark:bg-gray-900">
        <SessionProvider session={session}>
          <NotificationProvider>
            <WebSocketProvider>
              <div className="flex h-screen flex-col md:flex-row md:overflow-hidden">
                {/* Sidebar - responsive width */}
                <div className="w-full flex-none md:w-48 lg:w-64 xl:w-72">
                  <SideNav />
                </div>
                {/* Main content area */}
                <div className="flex-grow p-2 sm:p-4 md:p-6 lg:p-8 xl:p-12 md:overflow-y-auto bg-gray-50 dark:bg-gray-900">
                  {children}
                </div>
              </div>
            </WebSocketProvider>
          </NotificationProvider>
        </SessionProvider>
      </body>
    </html>
  )
}
