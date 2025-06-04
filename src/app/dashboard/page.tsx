"use client";

import React, { useState } from "react";

export default function Page() {

    const [postText, setPostText] = useState('');
    const [postPhoto, setPostPhoto] = useState<File | null>(null);
    const [postVideo, setPostVideo] = useState<File | null>(null);
    const [showImageInput, setShowImageInput] = useState(false);
    const [showVideoInput, setShowVideoInput] = useState(false);
    const [error, setError] = useState('');

    const handlePostSubmit = async (e : React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!postText.trim()) {
            setError('Post text cannot be empty');
            return;
        }

        const formData = new FormData();
        formData.append('text', postText);
        if (postPhoto) {
            formData.append('photo', postPhoto);
        }
        if (postVideo) {
            formData.append('video', postVideo);
        }
        //try block for the API call from the backend
        try {
            const response = await fetch('http://localhost:8080/api/posts', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                throw new Error('Failed to create post');
            }

            // Reset form fields after successful post
            setPostText('');
            setPostPhoto(null);
            setPostVideo(null);
        }
        catch (error) {
            console.error('Error creating post:', error);
            setError('Failed to create post. Please try again.');
        }
    }

    return (
        <div id="addPost-container">
            <h1>Dashboard</h1>
            <div id="pfp">
                {/* will have img src of user pfp */}
                
            </div>
            <form id="addPost-form" onSubmit={handlePostSubmit} className="flex flex-col gap-4">
                <input
                    type="text"
                    id="addPost-text"
                    placeholder="What's on your mind?"
                    value={postText}
                    onChange={(e) => setPostText(e.target.value)}
                    className="border p-2 rounded w-full"
                />
                <div className="flex gap-4">
                    <button type="button" onClick={() => setShowImageInput(!showImageInput)}>
                        {showImageInput ? "Remove Image" : "Add Image"}
                    </button>
                    <button type="button" onClick={() => setShowVideoInput(!showVideoInput)}>
                        {showVideoInput ? "Remove Video" : "Add Video"}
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
                        className="border p-2 rounded w-full"
                    />
                )}
                {showVideoInput && (
                    <input
                        type="file"
                        accept="video/*"
                        onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                                setPostVideo(e.target.files[0]);
                            }
                        }}
                        className="border p-2 rounded w-full"
                    />
                )}
                {error && <p className="text-red-500">{error}</p>}
                <button type="submit" className="bg-blue-500 text-white p-2 rounded">
                    Post
                </button>
            </form>
        </div>
    );
}