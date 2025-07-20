"use client";

import React from 'react';
import Post from './post';
import { type Post as PostType, type GroupPost } from '@/lib/api';
import { Skeleton, SVGSkeleton } from '@/app/ui/dashboard/skeleton';

type PostListProps = {
    posts: (PostType | GroupPost)[];
    likesMap?: Record<number, number>;
    isLoading?: boolean;
    error?: string;
    isGroupPost?: boolean;
    groupId?: string;
};

export default function PostList({ posts, isLoading, error, likes, isGroupPost, groupId }: PostListProps) {
    if (isLoading) {
        return (   
            <div className="space-y-4 w-200 self-center mx-auto">
                {/* Generate multiple skeleton posts */}
                {[1, 2, 3].map((index) => (
                    <div key={index} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm">
                        {/* User info skeleton */}
                        <div className="flex items-center mb-4">
                            <div className="h-10 w-10 mr-3">
                                <Skeleton className="w-full h-full rounded-full" />
                            </div>
                            <div className="flex-1">
                                <Skeleton className="w-32 h-4 mb-2" />
                                <div className="flex items-center space-x-2">
                                    <Skeleton className="w-20 h-3" />
                                    <span className="text-gray-400">•</span>
                                    <Skeleton className="w-16 h-3" />
                                </div>
                            </div>
                        </div>

                        {/* Post content skeleton */}
                        <div className="mb-4 space-y-2">
                            <Skeleton className="w-full h-4" />
                            <Skeleton className="w-3/4 h-4" />
                            <Skeleton className="w-1/2 h-4" />
                        </div>

                        {/* Post actions skeleton */}
                        <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-700">
                            <div className="flex items-center space-x-4">
                                <div className="flex items-center">
                                    <SVGSkeleton className="w-5 h-5 mr-1" />
                                    <Skeleton className="w-6 h-4" />
                                </div>
                                <div className="flex items-center">
                                    <SVGSkeleton className="w-5 h-5 mr-1" />
                                    <Skeleton className="w-12 h-4" />
                                </div>
                            </div>
                            <div>
                                <SVGSkeleton className="w-5 h-5" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center p-8 text-red-500 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p>{error}</p>
            </div>
        );
    }

    if (!posts?.length) {
        return (
            <div className="text-center p-8 text-gray-500 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
                <p>No posts yet. Be the first to post!</p>
            </div>
        );
    }

    return (
        <div className="relative">
            <div className="space-y-4 w-200 self-center mx-auto">
                {posts.map((post: PostType | GroupPost) => {
                    if (isGroupPost && groupId) {
                        return (
                            <Post
                                key={post.id}
                                {...(post as GroupPost)}
                                // likes={likesMap?.[post.id] ?? 0}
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
                            // likes={likesMap?.[post.id] ?? 0}
                            isGroupPost={false}
                        />
                    );
                })}
            </div>
        </div>
    );
}
