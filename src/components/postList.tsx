"use client";

import React from 'react';
import Post from './post';
import { type Post as PostType } from '@/lib/api';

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
            <div className="flex justify-center items-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            </div>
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
            {/* posts.map loops over the array posts */}
            {/* {posts.map((post) => (
                <Post key={post.id} {...post} />
            ))} */}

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
