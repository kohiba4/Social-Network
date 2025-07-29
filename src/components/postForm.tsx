"use Client";

import { useSession } from 'next-auth/react';
import React, { useState, useEffect, CSSProperties } from "react";
import Select from "react-select";
import { createPost, createGroupPost, fetchFollowers } from "@/lib/api";

interface PostFormProps {
  onPostCreated?: () => void;
  showPrivacy?: boolean; //Optional prop to remove privacy field
    groupId?: string; //Optional prop for groupid
}

export default function PostForm({ onPostCreated, showPrivacy = true, groupId }: PostFormProps) {

    const [postError, setPostError] = useState('');
    const [postText, setPostText] = useState('');
    const [privacy, setPrivacy] = useState('public');
    const [selectedFollowers, setSelectedFollowers] = useState<number[]>([]); //to store multiple values (the followers)
    const [followers, setFollowers] = useState<{
        id: number;
        follower_id: number;
        following_id: number;
        user: { id: number; username: string; profileImage?: string | undefined };
    }[]>([]);
    const [postPhoto, setPostPhoto] = useState<File | null>(null);
    const imageInputRef = React.useRef<HTMLInputElement | null>(null);
    const [showImageInput, setShowImageInput] = useState(false);
    const [error, setError] = useState('');

    //debuggin
    useEffect(() => {
        console.log('Selected followers:', selectedFollowers);
    }, [selectedFollowers]);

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

    // type PostFormProps = {
    //     onPostCreated?: () => void;
    // };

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
        formData.append('followers', JSON.stringify(selectedFollowers));
        if (postPhoto) {
            formData.append('photo', postPhoto);
        }

        // Log the form data for debugging
        console.log('Form data being sent:', {
            userId: session?.user?.id,
            text: postText,
            privacy: privacy,
            photo: postPhoto ? postPhoto.name : null,
            followers: selectedFollowers,
        });
        try {
            await createPost(formData);
            // Reset form fields after successful post
            setPostText('');
            setPostPhoto(null);
            setPostVideo(null);
            // Clear the file input visually
            if (imageInputRef.current) {
                imageInputRef.current.value = '';
            }
            // Refresh posts
            onPostCreated?.();
        } catch (error: any) {
            console.error('Error creating post:', error);
            setError(error?.message || 'Failed to create post. Please try again.');
        }
    }

    const handleGroupPostSubmit = async (e: React.FormEvent, groupId: string) => {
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
        formData.append('groupId', groupId);
        formData.append('text', postText);
        if (postPhoto) {
            formData.append('photo', postPhoto);
        }

        console.log('Group Form data being sent:', {
            userId: session?.user?.id,
            groupId: groupId,
            text: postText,
            photo: postPhoto ? postPhoto.name : null,
        });

        try {
            await createGroupPost(formData);
            setPostText('');
            setPostPhoto(null);
            onPostCreated?.();

        } catch (error: any) {
            console.error('Error creating group post:', error);
            setError(error?.message || 'Failed to create group post. Please try again.');
        }
        };

    useEffect(() => {
    const fetchUserFollowers = async () => {
        try {
            const userId = session?.user?.id;
            if (!userId) return;
            const data = await fetchFollowers(userId);
            setFollowers(data);
        } catch (err) {
            console.error("Failed to fetch followers", err);
        }
    };

        if (privacy === 'private') {
            fetchUserFollowers();
        }
    }, [privacy, session]);

    const followerOptions = (followers ?? []).map(f => ({
        value: f?.follower_id,
        label: f?.user?.username ?? 'Unknown',
       }));


    return (
        <div id="addPost-container" className="flex flex-col items-center justify-center p-4">
            <div id="pfp">
                {/* will have img src of user pfp */}
                
            </div>
            <form id="addPost-form" onSubmit={showPrivacy ? handlePostSubmit : (e) => handleGroupPostSubmit(e, groupId || '')} className="flex flex-col gap-4 w-200 self-center">
                <input
                    type="text"
                    id="addPost-text"
                    placeholder="What's on your mind?"
                    value={postText}
                    onChange={(e) => setPostText(e.target.value)}
                    className="border p-2 rounded-xl "
                />
                <div className="flex gap-4">
                    <button
                        type="button"
                        onClick={() => {
                            if (showImageInput) {
                                setPostPhoto(null);
                                if (imageInputRef.current) {
                                    imageInputRef.current.value = '';
                                }
                            }
                            setShowImageInput(!showImageInput);
                        }}
                    >
                        {showImageInput ? "Remove Media" : "Add Media"}
                    </button>
                </div>
                {showImageInput && (
                    <input
                        ref={imageInputRef}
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

                {showPrivacy && (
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

                    {privacy === 'private' && (
                    <>
                        <label className="block mt-4 mb-2">Choose Followers</label>
                        <Select
                        isMulti
                        name="followers"
                        options={followerOptions}
                        className="basic-multi-select"
                        classNamePrefix="select"
                        onChange={(selectedOptions) =>
                            setSelectedFollowers(selectedOptions.map((opt) => opt.value))
                        }
                        value={followerOptions.filter(opt => selectedFollowers.includes(opt.value))}
                        styles={customStyles}
                        isSearchable={false}
                        />
                    </>
                    )}
                </div>
                    )}

                {/* should this be   one input? cuz both are of image types? */}
                {error && <p className="text-red-500">{error}</p>}
                <button type="submit" className="bg-blue-500 text-white p-2 rounded-xl">
                    Post
                </button>
            </form>
        </div>
    );
    
}
