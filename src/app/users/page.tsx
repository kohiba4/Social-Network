// app/users/page.tsx
"use client";

import ProfilesList from "@/components/profilesList";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import Particles from "@/components/ui/Particles";

export const dynamic = "force-dynamic"; // optional: always fetch fresh data

export default function UsersPage() {
  return (
    <div className="flex flex-col h-full relative">
      {/* Background Particles Effect */}
      <div className="absolute inset-0 z-0">
        <Particles
          particleColors={['#3B82F6', '#2563EB']}
          particleCount={200}
          particleSpread={10}
          speed={0.1}
          particleBaseSize={100}
          moveParticlesOnHover={false}
          alphaParticles={false}
          disableRotation={false}
        />
      </div>

      {/* Header */}
      <header className="flex h-16 shrink-0 items-center gap-2 border-b bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm px-4 z-50">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbPage>Users</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>
      <div className="relative z-10">
        <ProfilesList />
      </div>
    </div>
  );
}
