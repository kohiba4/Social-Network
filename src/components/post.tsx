"use client";

import React from 'react';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';

import { type Post as PostType } from '@/lib/api';

type PostProps = PostType;

export default function Post({ id, text, photo, video, visibility, likes, createdAt, user }: PostProps) {
    //created At returns "created_at": "2025-06-12T22:44:11.795118584+03:00"
    // We need to convert it to a Date object for date-fns to work with it
    console.log('createdAt:', createdAt);
    console.log(new Date(createdAt));
    console.log('PostProps:', {
        id,
        text,
        photo,
        video,
        visibility,
        likes,
        createdAt,
        user
    });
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
                        {/* date needs fixing */}
                        {/* <span>{formatDistanceToNow(new Date(createdAt), {addSuffix: true})} ago</span> */}
                        <span>Created At: {createdAt}</span>
                        <span className="mx-1">•</span>
                        <span className="capitalize">{visibility}</span>
                    </div>
                </div>
            </div>

            {/* Post content */}
            <p className="text-gray-800 dark:text-gray-200 mb-4 whitespace-pre-wrap">{text}</p>

            {/* Media section */}
            {photo && (
                <div className="mb-4 rounded-lg overflow-hidden">
                    <Image
                        src={photo}
                        alt="Post image"
                        width={500}
                        height={300}
                        className="object-cover w-full"
                    />
                </div>
            )}
            {video && (
                <div className="mb-4 rounded-lg overflow-hidden">
                    <video
                        controls
                        className="w-full"
                        src={video}
                    />
                </div>
            )}

            {/* Interaction section */}
            <div className="flex items-center text-gray-500 dark:text-gray-400">
                <button className="flex items-center hover:text-blue-500 transition-colors">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5 mr-1"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                    >
                        <path
                            d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z"
                        />
                    </svg>
                    <span>{likes}</span>
                </button>
            </div>
        </div>
    );
}
