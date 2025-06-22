"use client";

import { useSession } from "next-auth/react";
import React, { useState, useEffect, CSSProperties } from "react";
import Select from "react-select";
import PostList from "@/components/postList";
import { fetchPosts, createPost, fetchPostLikes, type Post } from "@/lib/api";

export default function Page() {
    const [posts, setPosts] = useState<Post[]>([]);
    const [likesMap, setLikesMap] = useState<Record<number, number>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [postError, setPostError] = useState('');
    const [postText, setPostText] = useState('');
    const [privacy, setPrivacy] = useState('public');
    const [postPhoto, setPostPhoto] = useState<File | null>(null);
    const [postVideo, setPostVideo] = useState<File | null>(null);
    const [showImageInput, setShowImageInput] = useState(false);
    const [showVideoInput, setShowVideoInput] = useState(false);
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
    

    const privacyOptions = [
        { value: 'public', label: 'Public' },
        { value: 'almost-private', label: 'Followers' },
        { value: 'private', label: 'Private' },
    ]

    const groupBadgeStyles: CSSProperties = {
        backgroundColor: '#000000',
        borderRadius: '1em',
        border: '1px solid white',
        color: '#FFFFFF',
        display: 'inline-block',
        fontSize: 14,
        fontWeight: 'normal',
        lineHeight: '1',
        minWidth: 1,
        padding: '1em',
        textAlign: 'center',
    };

    const customStyles = {
        control: (baseStyles: any) => ({
            ...baseStyles,
            backgroundColor: '#000',
            color: '#fff',
            borderColor: '#555',
        }),
        singleValue: (baseStyles: any) => ({
            ...baseStyles,
            color: '#fff',
        }),
        menu: (baseStyles: any) => ({
            ...baseStyles,
            backgroundColor: '#000',
            color: '#fff',
        }),
        option: (baseStyles: any, state: any) => ({
            ...baseStyles,
            backgroundColor: state.isFocused ? '#333' : '#000',
            color: '#fff',
            cursor: 'pointer',
        }),
        input: (baseStyles: any) => ({
            ...baseStyles,
            color: '#fff',
        }),
        placeholder: (baseStyles: any) => ({
            ...baseStyles,
            color: '#ccc',
        }),
    };


    const handlePostSubmit = async (e : React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!postText.trim()) {
            setError('Post text cannot be empty');
            return;
        }
        if (!session?.user?.id) {
            setError('You must be logged in to create a post');
            return;
        }

        const formData = new FormData();
        formData.append('userId', session?.user?.id);
        formData.append('text', postText);
        formData.append('privacy', privacy);
        if (postPhoto) {
            formData.append('photo', postPhoto);
        }
        if (postVideo) {
            formData.append('video', postVideo);
        }
        // Log the form data for debugging
        console.log('Form data being sent:', {
            userId: session?.user?.id,
            text: postText,
            privacy: privacy,
            photo: postPhoto ? postPhoto.name : null,
            video: postVideo ? postVideo.name : null,
        });
            // Create post using our API utility
            try {
                await createPost(formData);
                
                // Reset form fields after successful post
                setPostText('');
                setPostPhoto(null);
                setPostVideo(null);
                
                // Refresh posts
                loadPosts();
            }
        catch (error: any) {
            console.error('Error creating post:', error);
            setError(error?.message || 'Failed to create post. Please try again.');
        }
    }
    
    return (
        <div id="addPost-container" className="flex flex-col items-center justify-center p-4">
            <div id="pfp">
                {/* will have img src of user pfp */}
                
            </div>
            <form id="addPost-form" onSubmit={handlePostSubmit} className="flex flex-col gap-4 w-200 self-center">
                <input
                    type="text"
                    id="addPost-text"
                    placeholder="What's on your mind?"
                    value={postText}
                    onChange={(e) => setPostText(e.target.value)}
                    className="border p-2 rounded-xl "
                />
                <div className="flex gap-4">
                    <button type="button" onClick={() => setShowImageInput(!showImageInput)}>
                        {showImageInput ? "Remove Image" : "Add Image"}
                    </button>
                    <button type="button" onClick={() => setShowVideoInput(!showVideoInput)}>
                        {showVideoInput ? "Remove Gif" : "Add Gif"}
                    </button>
                </div>
                    {showImageInput && (
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                                if (e.target.files && e.target.files[0]) {
                                    setPostPhoto(e.target.files[0]);
                                }
                            }}
                            className="border p-2 rounded-xl w-full"
                        />
                    )}
                    {showVideoInput && (
                        <input
                            type="file"
                            //this will accept gif files
                            accept="image/gif"
                            onChange={(e) => {
                                if (e.target.files && e.target.files[0]) {
                                    setPostVideo(e.target.files[0]);
                                }
                            }}
                            className="border p-2 rounded-xl w-full"
                        />
                    )}
                <div style = {groupBadgeStyles} >
                    <label className="block mb-2">Post Privacy</label>
                    <Select
                        className="basic-single"
                        classNamePrefix="select"
                        options={privacyOptions}
                        name="privacy"
                        onChange={(option) => setPrivacy(option?.value || 'public')}
                        value={privacyOptions.find(option => option.value === privacy)}
                        styles={customStyles}
                        isSearchable={false}
                    />
                </div>

                {/* should this be one input? cuz both are of image types? */}
                {error && <p className="text-red-500">{error}</p>}
                <button type="submit" className="bg-blue-500 text-white p-2 rounded-xl">
                    Post
                </button>
            </form>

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
