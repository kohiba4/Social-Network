"use client";

import React, { useState, useEffect, useRef } from "react";
import PostList from "@/components/postList";
import PostForm from "@/components/postForm";
import { fetchPostLikes, fetchUserPosts, type Post } from "@/lib/api";
import ScrollToTopButton from '@/components/ScrollButton';
import { useSession } from "next-auth/react";

export default function Page() {
    const [posts, setPosts] = useState<Post[]>([]);
    // const [likesMap, setLikesMap] = useState<Record<number, number>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [postError, setPostError] = useState('');
    // const [error, setError] = useState('');
    const scrollRef = useRef<HTMLDivElement>(null!) //! telling it it will start as null but will be assigned later
    
    useEffect(() => {
        loadPosts();
    }, []);

    const { data: session } = useSession()
    const userId = session?.user?.id

    const loadPosts = async () => {
    try {
        setIsLoading(true);
        setPostError('');

        const [fetchedPosts] = await Promise.all([
            fetchUserPosts(userId!),
            // fetchPostLikes()
        ]);
        console.log("Fetched posts in loadPosts:", fetchedPosts);

        setPosts(fetchedPosts);

        //in case of null likes
        // const safeLikes = Array.isArray(postLikes) ? postLikes : [];

        // //convert array of likes to a map of postId -> count
        // const newLikesMap = safeLikes.reduce((acc, curr) => {
        //     acc[curr.postId] = curr.count;
        //     return acc;
        // }, {} as Record<number, number>);

        // setLikesMap(newLikesMap);
    } catch (err: unknown) {
        setPostError(err instanceof Error ? err.message : 'Failed to load posts');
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
                    
                />
            </div>
            <ScrollToTopButton targetRef={scrollRef} />
        </div>
    );
}
