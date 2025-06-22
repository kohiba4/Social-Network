"use client";

import { useSession } from "next-auth/react";
import React, { useState, useEffect, CSSProperties } from "react";
import Select from "react-select";
import PostList from "@/components/postList";
import PostForm from "@/components/postForm";
import { fetchPosts, createPost, fetchPostLikes, type Post } from "@/lib/api";

export default function Page() {
    const [posts, setPosts] = useState<Post[]>([]);
    const [likesMap, setLikesMap] = useState<Record<number, number>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [postError, setPostError] = useState('');
    const [error, setError] = useState('');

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

    //get the user session which will be used to get the user id
    const {data: session} = useSession();
    
    return (
        <div id="addPost-container" className="flex flex-col items-center justify-center p-4">
            <div id="pfp">
                {/* will have img src of user pfp */}
                
            </div>

            <div>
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
        </div>
    );
}
