"use client";

import { useState, useEffect, useRef } from "react";
import PostList from "@/components/postList";
import PostForm from "@/components/postForm";
import { fetchUserPosts, type Post } from "@/lib/api";
import ScrollToTopButton from "@/components/ScrollButton";
import { useSession } from "next-auth/react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

export default function Page() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [postError, setPostError] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null!);

  const { data: session, status } = useSession();
  const userId = session?.user?.id;

  useEffect(() => {
    if (status === "loading") return;
    if (!userId) return;
    loadPosts();
  }, [userId, status]);

  const loadPosts = async () => {
    try {
      setIsLoading(true);
      setPostError("");

      console.log("userId in Page component:", userId);
      const fetchedPosts = await fetchUserPosts(userId!);
      console.log("Fetched posts in loadPosts:", fetchedPosts);

      setPosts(fetchedPosts);
    } catch (err: unknown) {
      setPostError(err instanceof Error ? err.message : "Failed to load posts");
    } finally {
      setIsLoading(false);
    }

    console.log("user session in loadPosts:", session);
  };

  return (
    <div className="flex flex-col h-screen">
      {/* Header (Sticky) */}
      <header className="sticky top-0 z-50 flex h-16 shrink-0 items-center gap-2 border-b bg-white dark:bg-gray-900 px-4 rounded-b-xl shadow">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbPage>Dashboard</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      {/* Main Content Scrollable */}
      <main className="flex-1 overflow-auto">
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-2 sm:p-4 md:p-6">
          <div className="max-w-4xl mx-auto">
            <div ref={scrollRef} className="mb-6 sm:mb-8">
              <PostForm onPostCreated={loadPosts} />
            </div>

            <div className="w-full">
              <PostList posts={posts} isLoading={isLoading} error={postError} />
            </div>

            <ScrollToTopButton targetRef={scrollRef} />
          </div>
        </div>
      </main>
    </div>
  );
}
