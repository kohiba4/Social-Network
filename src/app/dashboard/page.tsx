"use client";

import { useSession } from "next-auth/react";
import React, { useState, CSSProperties } from "react";
import Select from "react-select";

export default function Page() {

    const [postText, setPostText] = useState('');
    const [postVisibility, setPostVisibility] = useState('public');
    const [postPhoto, setPostPhoto] = useState<File | null>(null);
    const [postVideo, setPostVideo] = useState<File | null>(null);
    const [showImageInput, setShowImageInput] = useState(false);
    const [showVideoInput, setShowVideoInput] = useState(false);
    const [error, setError] = useState('');

    const {data: session} = useSession();
    

    const visibilityOptions = [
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

        const formData = new FormData();
        formData.append('userId', session?.user?.id || '');
        formData.append('text', postText);
        formData.append('visibility', postVisibility);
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
            visibility: postVisibility,
            photo: postPhoto ? postPhoto.name : null,
            video: postVideo ? postVideo.name : null,
        });
        //try block for the API call from the backend
        try {
            const response = await fetch('http://localhost:8080/api/posts', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error('Error response from server:', errorData);
                throw new Error(errorData.error || 'Failed to create post');
            }

            const data = await response.json();
            console.log('Success response:', data);

            // Reset form fields after successful post
            setPostText('');
            setPostPhoto(null);
            setPostVideo(null);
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
                    <label className="block mb-2">Post Visibility</label>
                    <Select
                        className="basic-single"
                        classNamePrefix="select"
                        options={visibilityOptions}
                        name="visibility"
                        onChange={(option) => setPostVisibility(option?.value || 'public')}
                        value={visibilityOptions.find(option => option.value === postVisibility)}
                        styles={customStyles}
                        isSearchable={false}
                    />
                </div>
                {/* <div>
                    <label className="block mb-2">Post Visibility</label>
                   <select onChange={(e) => setPostVisibility(e.target.value)} value={postVisibility} className="border p-2 rounded w-full bg-black">
                        <option value="public">Public</option>
                        <option value="almost-private">Followers</option>
                        will have a nested option/checkbox which will pull all followers and lets the user choose, we can use the react-select lib
                        <option value="private">Private</option>
                   </select>
                </div> */}

                {/* should this be one input? cuz both are of image types? */}
                {error && <p className="text-red-500">{error}</p>}
                <button type="submit" className="bg-blue-500 text-white p-2 rounded-xl">
                    Post
                </button>
            </form>

            {/* displaying all the post */}
            
            
        </div>
    );
}
