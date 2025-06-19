"use client";

import React from 'react';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import { ChatBubbleLeftEllipsisIcon, HandThumbUpIcon, ShareIcon } from '@heroicons/react/24/outline';

import { type Post as PostType, likePost } from '@/lib/api';

type PostProps = PostType;

export default function Post({ id, content, image, gif, privacy, likes, created_at, user }: PostProps) {

    // console.log('PostProps:', {
    //     id,
    //     content,
    //     image,
    //     gif,
    //     privacy,
    //     likes,
    //     created_at,
    //     user
    // });
    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-md mb-4">
            {/* User info section */}
            <div className="flex items-center mb-4">
                <div className="h-10 w-10 rounded-full overflow-hidden mr-3">
                    {user.profileImage ? (
                        <Image
                        // hardcoded image, needs fixing
                            src="/pkg/db/images/1746630251371256422.jpg"
                            alt={`${user.username}'s profile`}
                            width={40}
                            height={40}
                            className="object-cover"
                        />
                    ) : (
                        <div className="w-full h-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center">
                            <span className="text-lg text-gray-600 dark:text-gray-300">
                                {user.username.charAt(0).toUpperCase()}
                            </span>
                        </div>
                    )}
                </div>
                <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">{user.username}</h3>
                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                        <span>{formatDistanceToNow(new Date(created_at), {addSuffix: true})} ago</span>
                        <span className="mx-1">•</span>
                        <span className="capitalize">{privacy}</span>
                    </div>
                </div>
            </div>

            {/* Post content */}
            <p className="text-gray-800 dark:text-gray-200 mb-4 whitespace-pre-wrap">{content}</p>

            {/* Media section */}
            {image && (
                <div className="mb-4 rounded-lg overflow-hidden">
                    <Image
                        src={image}
                        alt="Post image"
                        width={500}
                        height={300}
                        className="object-cover w-full"
                    />
                </div>
            )}
            {gif && (
                <div className="mb-4 rounded-lg overflow-hidden">
                    <video
                        controls
                        className="w-full"
                        src={gif}
                    />
                </div>
            )}

            {/* interaction divs */}
            <div className="flex items-center text-gray-500 dark:text-gray-400 content-between gap-4">
                <button onClick={(postId => likePost(id))} className="flex items-center hover:text-blue-500 transition-colors">
                    <HandThumbUpIcon className="h-5 w-5 mr-1" />
                    <span>{likes}</span>
                </button>
                <button className="hover:text-blue-500 transition-colors">
                    <ChatBubbleLeftEllipsisIcon className="inline h-5 w-5 ml-1" />
                </button>
                <button className="hover:text-blue-500 transition-colors">
                    <ShareIcon className="inline h-5 w-5 ml-1" />
                </button>
            </div>
        </div>
    );
}
