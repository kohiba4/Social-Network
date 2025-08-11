"use client";
import { useState, useEffect, useRef } from "react";
import Post from "@/components/post";
import PostForm from "@/components/postForm";
import { fetchUserPosts, type Post as PostType } from "@/lib/api";
import ScrollToTopButton from "@/components/ScrollButton";
import { useSession } from "next-auth/react";
import ScrollStack, { ScrollStackItem } from "@/components/ui/ScrollStack";
import { Skeleton, SVGSkeleton } from "@/app/ui/dashboard/skeleton";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import Particles from "@/components/ui/Particles";

export default function Page() {
  const [posts, setPosts] = useState<PostType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [postError, setPostError] = useState("");
  const [scrollKey, setScrollKey] = useState(0); // Key to force ScrollStack remount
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
      // Force ScrollStack to remount when posts change
      setScrollKey(prev => prev + 1);
    } catch (err: unknown) {
      setPostError(err instanceof Error ? err.message : "Failed to load posts");
    } finally {
      setIsLoading(false);
    }
    console.log("user session in loadPosts:", session);
  };

  const renderSkeletonPost = (index: number) => (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 sm:p-4 shadow-sm">
      {/* User info skeleton */}
      <div className="flex items-center mb-3 sm:mb-4">
        <div className="h-8 w-8 sm:h-10 sm:w-10 mr-2 sm:mr-3">
          <Skeleton className="w-full h-full rounded-full" />
        </div>
        <div className="flex-1">
          <Skeleton className="w-24 sm:w-32 h-3 sm:h-4 mb-1 sm:mb-2" />
          <div className="flex items-center space-x-2">
            <Skeleton className="w-16 sm:w-20 h-2 sm:h-3" />
            <span className="text-gray-400 text-xs">•</span>
            <Skeleton className="w-12 sm:w-16 h-2 sm:h-3" />
          </div>
        </div>
      </div>
      {/* Post content skeleton */}
      <div className="mb-3 sm:mb-4 space-y-2">
        <Skeleton className="w-full h-3 sm:h-4" />
        <Skeleton className="w-3/4 h-3 sm:h-4" />
      </div>
      {/* Post actions skeleton */}
      <div className="flex items-center justify-between pt-2 sm:pt-3 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-3 sm:space-x-4">
          <div className="flex items-center">
            <SVGSkeleton className="w-4 h-4 sm:w-5 sm:h-5 mr-1" />
            <Skeleton className="w-4 sm:w-6 h-3 sm:h-4" />
          </div>
          <div className="flex items-center">
            <SVGSkeleton className="w-4 h-4 sm:w-5 sm:h-5 mr-1" />
            <Skeleton className="w-8 sm:w-12 h-3 sm:h-4" />
          </div>
        </div>
      </div>
    </div>
  );
  const renderSkeletonPostForm = () => (
    <div className="pt-4 w-full min-w-[200px] max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl xl:max-w-2xl mx-auto px-2">
      <div className="flex flex-col gap-3 sm:gap-4 w-full bg-white dark:bg-gray-900 p-3 sm:p-4 md:p-6 rounded-xl shadow-md border border-gray-200 dark:border-gray-700">
        {/* Textarea skeleton */}
        <div className="!h-25 bg-gray-50 dark:bg-gray-800 rounded-xl p-3 sm:p-4 border border-gray-200 dark:border-gray-600">
          <Skeleton className="w-24 h-4 mb-4 rounded" />
        </div>

        {/* Add Media button skeleton */}
        <div className="pt-4 flex gap-2 sm:gap-4 flex-wrap">
          <Skeleton className="w-24 !h-7 mb-6 rounded" />
        </div>

        {/* Privacy selector skeleton */}
        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl sm:p-5 border border-gray-200 dark:border-gray-600">
          <Skeleton className="w-32 h-5 mb-4 rounded" />
          <Skeleton className="w-full h-12 rounded-xl" />
        </div>

        {/* Post button skeleton */}
        <div className="!h-12 bg-gray-50 dark:bg-gray-800 rounded-xl p-3 sm:p-4 border border-gray-200 dark:border-gray-600">
        
        </div>
      </div>
    </div>
  );



  // Don't render ScrollStack until we have the final state
  const shouldRenderScrollStack = true;

  return (
    <div className="flex flex-col h-screen relative">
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

      {/* Header (Sticky) */}
      <header className="sticky top-0 z-50 flex h-16 shrink-0 items-center gap-2 border-b bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm px-4 rounded-b-xl shadow">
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


      {/* Main Content with ScrollStack */}
      <main className="flex-1 overflow-hidden relative z-10">
        {shouldRenderScrollStack ? (
          <ScrollStack key={scrollKey} className="h-full">
            {/* Post Form as first scroll item */}

            <div ref={scrollRef}>
              {isLoading
                ? renderSkeletonPostForm()
                : <PostForm onPostCreated={loadPosts} />}
            </div>

            {/* Loading State */}
            {isLoading && (
              <>
                {[1, 2, 3].map((index) => (
                  <ScrollStackItem key={`skeleton-${index}`}>
                    <div className="w-full min-w-[200px] max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl xl:max-w-2xl mx-auto px-2">
                      {renderSkeletonPost(index)}
                    </div>
                  </ScrollStackItem>
                ))}
              </>
            )}

            {/* Error State */}
            {postError && !isLoading && (
              <ScrollStackItem>
                <div className="w-full min-w-[200px] max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl xl:max-w-2xl mx-auto px-2">
                  <div className="text-center p-4 sm:p-6 md:p-8 text-red-500 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                    <p className="text-sm sm:text-base">{postError}</p>
                  </div>
                </div>
              </ScrollStackItem>
            )}

            {/* Empty State */}
            {!isLoading && !postError && posts?.length === 0 && (
              <ScrollStackItem>
                <div className="w-full min-w-[200px] max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl xl:max-w-2xl mx-auto px-2">
                  <div className="text-center p-4 sm:p-6 md:p-8 text-gray-500 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <p className="text-sm sm:text-base">
                      No posts yet. Be the first to post!
                    </p>
                  </div>
                </div>
              </ScrollStackItem>
            )}

            {/* Posts */}
            {posts?.length > 0 && (
              <>
                {posts.map((post: PostType) => (
                  <ScrollStackItem key={post.id}>
                    <div className="w-full min-w-[200px] max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl xl:max-w-2xl mx-auto px-2">
                      <Post
                        {...post}
                        privacy={post.privacy}
                        isGroupPost={false}
                      />
                    </div>
                  </ScrollStackItem>
                ))}
              </>
            )}
          </ScrollStack>
        ) : (
          // Fallback loading state while waiting for data
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-gray-500 dark:text-gray-400">Loading dashboard...</p>
            </div>
          </div>
        )}

        <ScrollToTopButton targetRef={scrollRef} />
      </main>
    </div>
  );
}
