"use client";
import Post from "./post";
import type { Post as PostType, GroupPost } from "@/lib/api";
import { Skeleton, SVGSkeleton } from "@/app/ui/dashboard/skeleton";

type PostListProps = {
  posts: (PostType | GroupPost)[];
  likesMap?: Record<number, number>;
  isLoading?: boolean;
  error?: string;
  isGroupPost?: boolean;
  groupId?: string;
};

export default function PostList({
  posts,
  isLoading,
  error,
  isGroupPost,
  groupId,
}: PostListProps) {
  if (isLoading) {
    return (
      <div className="w-full min-w-[200px] max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl xl:max-w-2xl mx-auto px-2">
        <div className="space-y-3 sm:space-y-4">
          {/* Generate multiple skeleton posts */}
          {[1, 2, 3].map((index) => (
            <div
              key={index}
              className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 sm:p-4 shadow-sm"
            >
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
                <Skeleton className="w-1/2 h-3 sm:h-4" />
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
                <div>
                  <SVGSkeleton className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full min-w-[200px] max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl xl:max-w-2xl mx-auto px-2">
        <div className="text-center p-4 sm:p-6 md:p-8 text-red-500 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-sm sm:text-base">{error}</p>
        </div>
      </div>
    );
  }

  if (!posts?.length) {
    return (
      <div className="w-full min-w-[200px] max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl xl:max-w-2xl mx-auto px-2">
        <div className="text-center p-4 sm:p-6 md:p-8 text-gray-500 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
          <p className="text-sm sm:text-base">
            No posts yet. Be the first to post!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-w-[200px] max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl xl:max-w-2xl mx-auto px-2">
      <div className="space-y-3 sm:space-y-4">
        {posts.map((post: PostType | GroupPost) => {
          if (isGroupPost && groupId) {
            return (
              <Post
                key={post.id}
                {...(post as GroupPost)}
                isGroupPost={true}
                groupId={Number(groupId)}
              />
            );
          }
          return (
            <Post
              key={post.id}
              {...(post as PostType)}
              privacy={(post as PostType).privacy}
              isGroupPost={false}
            />
          );
        })}
      </div>
    </div>
  );
}
