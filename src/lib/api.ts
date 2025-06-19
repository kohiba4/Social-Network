import axios from 'axios';
import { useSession } from "next-auth/react";

export type Post = {
    id: number;
    userId: number;
    content: string;
    image?: string;
    gif?: string;
    privacy: 'public' | 'private' | 'almost-private';
    likes: number;
    created_at: string;
    user: {
        id: number;
        username: string;
        profileImage?: string;
    }
};

export async function fetchPosts(): Promise<Post[]> {
    try {
        const response = await axios.get<Post[]>('http://localhost:8080/api/postFetch');
        if (response.status !== 200) {
            throw new Error(`Error fetching posts: ${response.statusText}`);
        }
        return response.data;
    } catch (error) {
        console.error('Error fetching posts:', error);
        throw new Error('Failed to fetch posts. Please try again later.');
    }
}

export async function createPost(formData: FormData): Promise<void> {
    // log the data being sent for debugging
    // console.log('Creating post with data:', Object.fromEntries(formData.entries()));
    
    try {
        const response = await axios.post('http://localhost:8080/api/posts', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        if (response.status !== 200) {
            throw new Error(`Error creating post: ${response.statusText}`);
        }
    } catch (error) {
        console.error('Error creating post:', error);
        throw new Error('Failed to create post. Please try again later.');
    }
}

export async function likePost(postId: number): Promise<void> {
    const {data: session} = useSession();
    //getting the user id from the session
    const userId = session?.user?.id;
    try {
        //get the user id > check if the user already liked > if yes remove > if not add
        const response = await axios.post(`http://localhost:8080/api/posts/${postId}/${userId}/like`);
        if (response.status !== 200) {
            throw new Error(`Error liking post: ${response.statusText}`);
        }
    } catch (error) {
        console.error('Error liking post:', error);
        throw new Error('Failed to like post. Please try again later.');
    }
}