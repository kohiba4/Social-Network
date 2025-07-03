"use client";

import React, { useState, useEffect, useRef } from "react";
import PostList from "@/components/postList";
import PostForm from "@/components/postForm";
import { fetchPosts, fetchPostLikes, type Post } from "@/lib/api";
import ScrollToTopButton from '@/components/ScrollButton';

export default function Page() {
    const [posts, setPosts] = useState<Post[]>([]);
    const [likesMap, setLikesMap] = useState<Record<number, number>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [postError, setPostError] = useState('');
    const [error, setError] = useState('');
    const scrollRef = useRef<HTMLDivElement>(null!) //! telling it it will start as null but will be assigned later
    
    useEffect(() => {
        loadPosts();
    }, []);

    const loadPosts = async () => {
        try {
            setIsLoading(true);
            setPostError('');
            const [fetchedPosts, postLikes] = await Promise.all([
                fetchPosts(),
                fetchPostLikes()
            ]);
            setPosts(fetchedPosts);
            
            // Convert array of likes to map of postId -> count
            const newLikesMap = postLikes.reduce((acc, curr) => {
                acc[curr.postId] = curr.count;
                return acc;
            }, {} as Record<number, number>);
            setLikesMap(newLikesMap);
        } catch (err: any) {
            setPostError(err.message || 'Failed to load posts');
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div id="addPost-container" className="flex flex-col items-center justify-center p-4">
            <div id="pfp">
                {/* will have img src of user pfp */}
                
            </div>

            {/* ref for the scroll */}
            <div ref={scrollRef}>
                <PostForm onPostCreated={loadPosts}>
                    {/* load posts after form submission */}
                </PostForm>
            </div>

            {/* displaying all posts */}
            <div className="mt-8">
                <PostList
                    posts={posts}
                    isLoading={isLoading}
                    error={postError}
                    likesMap={likesMap}
                />
            </div>
            <div className="mt-8">
                <PostList
                    posts={posts}
                    isLoading={isLoading}
                    error={postError}
                    likesMap={likesMap}
                />
            </div>
            <ScrollToTopButton targetRef={scrollRef} />
        </div>
    );
}
