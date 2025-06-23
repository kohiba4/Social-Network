"use client";

import React from 'react';
import Post from './post';
import { type Post as PostType } from '@/lib/api';
import { Skeleton, SVGSkeleton } from '@/app/ui/dashboard/skeleton';

type PostListProps = {
    posts: PostType[];
    likesMap?: Record<number, number>;
    isLoading?: boolean;
    error?: string;
};

export default function PostList({ posts, isLoading, error, likesMap }: PostListProps) {
    // to be replaced with skeleton loading
    if (isLoading) {
        return (   
        <>
            <div className="p-4 shadow-md mb-4">
            <div className="flex items-center mb-4">
                <div className="h-10 w-10 mr-3">
                <div className="w-full h-full flex items-center justify-center">
                    <span>
                    <Skeleton className="w-[14px] max-w-full" />
                    </span>
                </div>
                </div>
                <div>
                <h3>
                    <Skeleton className="w-[88px] max-w-full" />
                </h3>
                <div className="flex items-center">
                    <span>
                    <Skeleton className="w-[176px] max-w-full" />
                    </span>
                    <span className="mx-1">
                    <Skeleton className="w-[14px] max-w-full" />
                    </span>
                    <span>
                    <Skeleton className="w-[48px] max-w-full" />
                    </span>
                </div>
                </div>
            </div>
            <p className="mb-4">
                <Skeleton className="w-[72px] max-w-full" />
            </p>
            <div className="flex items-center content-between gap-4">
                <div className="flex items-center transition-colors">
                <SVGSkeleton className="mr-1 w-5 h-5" />
                <span>
                    <Skeleton className="w-[14px] max-w-full" />
                </span>
                </div>
                <form>
                <div className="transition-colors">
                    <Skeleton className="w-[64px] max-w-full" />
                    <SVGSkeleton className="ml-1 w-5 h-5" />
                </div>
                </form>
                <div className="transition-colors">
                <SVGSkeleton className="ml-1 w-5 h-5" />
                </div>
            </div>
            </div>
        </>
        );
    }

    if (error) {
        return (
            <div className="text-center p-8 text-red-500">
                <p>{error}</p>
            </div>
        );
    }

    if (!posts?.length) {
        return (
            <div className="text-center p-8 text-gray-500">
                <p>No posts yet. Be the first to post!</p>
            </div>
        );
    }

    return (
        <div className="space-y-4 w-200 self-center mx-auto">
            {
                posts.map((post) => (
                    <Post
                        key={post.id}
                        {...post }
                        likes={likesMap?.[post.id] ?? 0}
                    />
                ))
            }
        </div>
    );
}
