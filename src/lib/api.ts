import axios from 'axios';

export type Comment = {
  id: number;
  content: string;
  media?: string;
  createdAt: string;
  user?: { //question mark?
    id: number;
    username: string;
    profileImage?: string;
  };
};

interface LikeResponse {
    message: string;
    liked: boolean;
}

export interface BasePost {
    id: number;
    userId: number;
    content: string;
    image?: string | null;
    gif?: string | null;
    likes: number;
    created_at: string;
    user: {
        id: number;
        username: string;
        profileImage?: string;
    };
}

export interface Post extends BasePost {
    privacy: 'public' | 'private' | 'almost-private';
}
export interface OwnPost extends BasePost {
    privacy: 'public' | 'private' | 'almost-private';
}

export interface GroupPost extends BasePost {
    groupId: number;
}

export type PostLikes = {
    postId: number;
    count: number;
}

export type followers = {
    id: number;
    follower_id: number;
    following_id: number;
    user: {
        id: number;
        username: string;
        profileImage?: string;
    }
}

export type ProfileData = {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    username: string;
    about: string;
    pfp: string;
    isPrivate: boolean;
    createdAt: string;
    followers: number;
    following: number;
    postsCount: number;
    posts: OwnPost[];
    isFollowing?: boolean; // Optional, if not always present
    hasRequestedFollow?: boolean; // Optional, if not always present
      cover: string;
};

export type FollowRequest = {
    followerId: number;
    targetId: number;
    isFollowing: boolean;
    hasRequestedFollow: boolean; // Optional, if not always present
    followersCount: number; // Added to include followers count for when user gains a follower
}

export interface NotificationEvent {
    id?: number;
  type: "follow_request" | "new_follower" | "accepted_follow_request";
  message: string;
  fromUser: string;
  toUser: number;
  timestamp: string;
  isRead : boolean;
}


export async function fetchUserPosts(userId: string): Promise<Post[]> {
    try {
        //had to move it to a diff file cuz can't have two different dynamic segments in the same parent file
        //src/app/api/posts/[postId]/comments/route.ts
        //src/app/api/posts/[userId]/followers/route.ts
        console.log("Fetching posts for userId fetchUserPosts func:", userId);
        const response = await axios.get<Post[]>(`/api/user/${userId}/postFetch`);
        if (response.status !== 200) {
            throw new Error(`Error fetching posts: ${response.statusText}`);
        }
        console.log("Fetched posts:", response.data);
        return response.data;
    } catch (error) {
        console.error('Error fetching posts:', error);
        throw new Error('Failed to fetch posts. Please try again later.');
    }
}

export async function fetchUserOwnPosts(userId: string): Promise<OwnPost[]> {
    try {
        //had to move it to a diff file cuz can't have two different dynamic segments in the same parent file
        //src/app/api/posts/[postId]/comments/route.ts
        //src/app/api/posts/[userId]/followers/route.ts
        console.log("Fetching posts for userId fetchUserPosts func:", userId);
        const response = await axios.get<OwnPost[]>(`/api/user/${userId}/OwnPostFetch`);
        if (response.status !== 200) {
            throw new Error(`Error fetching posts: ${response.statusText}`);
        }
        console.log("Fetched posts:", response.data);
        return response.data;
    } catch (error) {
        console.error('Error fetching posts:', error);
        throw new Error('Failed to fetch posts. Please try again later.');
    }
}

export async function fetchPostLikes(): Promise<PostLikes[]> {
    try {
        const response = await axios.get<PostLikes[]>('/api/posts/likes');
        if (response.status !== 200) {
            throw new Error(`Error fetching post likes: ${response.statusText}`);
        }
        return response.data;
    } catch (error) {
        console.error('Error fetching post likes:', error);
        throw new Error('Failed to fetch post likes. Please try again later.');
    }
}

export async function createPost(formData: FormData): Promise<void> {
    // log the data being sent for debugging
    console.log('Creating post with data:', Object.fromEntries(formData.entries()));
    
    try {
        const response = await axios.post('/api/posts', formData, {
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

export async function createGroupPost(formData: FormData): Promise<void> {
    console.log('Creating group post with data:', Object.fromEntries(formData.entries()));
    //groupId is passed in the formData
    const groupId = formData.get('groupId') as string;
    if (!groupId) {
        throw new Error('Group ID is required to create a group post');
    }
    try {
        const response = await axios.post(`/api/groups/${groupId}/posts`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        if (response.status !== 200) {
            throw new Error(`Error creating group post: ${response.statusText}`);
        }
    } catch (error) {
        console.error('Error creating group post:', error);
        throw new Error('Failed to create group post. Please try again later.');
    }
}

export async function createGroupPostComment(formData: FormData, postId: number): Promise<void> {
    console.log('Creating group post comment with data:', Object.fromEntries(formData.entries()));
    try {
        const response = await axios.post(`/api/groups/posts/${postId}/comments`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        if (response.status !== 200) {
            throw new Error(`Error creating group post comment: ${response.statusText}`);
        }
    } catch (error) {
        console.error('Error creating group post comment:', error);
        throw new Error('Failed to create group post comment. Please try again later.');
    }
}

export async function likeGroupPost(postId: number, groupId: number, userId: string): Promise<{ liked: boolean }> {
    console.log('Liking group post:', { postId, userId });
    try {
        const response = await axios.post<LikeResponse>(
            `http://localhost:8080/api/posts/${postId}/${groupId}/${userId}/like`,
            null //no body
        );

        if (!response.data) {
            throw new Error('No response data received');
        }

        return { liked: response.data.liked };
    } catch (error) {
        console.error('Error liking group post:', error);
        throw new Error('Failed to like group post. Please try again later.');
    }
}

export async function fetchGroupPostLikes(groupId: string): Promise<PostLikes[]> {
    try {
        const response = await axios.get<PostLikes[]>(`/api/groups/${groupId}/posts/likes`);
        if (response.status !== 200) {
            throw new Error(`Error fetching group post likes: ${response.statusText}`);
        }
        return response.data;
    } catch (error) {
        console.error('Error fetching group post likes:', error);
        throw new Error('Failed to fetch group post likes. Please try again later.');
    }
}

export async function createComment(formData: FormData): Promise<void> {
    console.log('Creating comment with data:', Object.fromEntries(formData.entries()));
    try {
        const response = await axios.post('/api/posts/${postId}/comments', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        if (response.status !== 200) {
            throw new Error(`Error creating comment: ${response.statusText}`);
        }
    } catch (error) {
        console.error('Error creating comment:', error);
        throw new Error('Failed to create comment. Please try again later.');
    }
}

export async function fetchComments(postId: number): Promise<Comment[]> {
    try {
        console.log('Fetching comments for post:', postId);
        const response = await axios.get<Comment[]>(`/api/posts/${postId}/comments`);
        if (response.status !== 200) {
            throw new Error(`Error fetching comments for post ${postId}: ${response.statusText}`);
        }
        console.log("response comment" + response.data)
        return response.data;
    } catch (error) {
        console.error('Error fetching comments:', error);
        throw new Error(`Failed to fetch comments for post ${postId}. Please try again later.`);
    }
}

export async function likePost(postId: number, userId: string): Promise<{ liked: boolean }> {
    console.log('Liking post:', { postId, userId });
    try {
        const response = await axios.post<LikeResponse>(
            `http://localhost:8080/api/posts/${postId}/${userId}/like`,
            null //no body
        );

        if (!response.data) {
            throw new Error('No response data received');
        }

        return { liked: response.data.liked };
    } catch (error) {
        console.error('Error liking post:', error);
        throw new Error('Failed to like post. Please try again later.');
    }
}

export async function fetchFollowers(userId: string): Promise<followers[]> {
    try {
        const response = await axios.get<followers[]>(`/api/user/${userId}/followers`);
        if (response.status !== 200) {
            throw new Error(`Error fetching followers for user ${userId}: ${response.statusText}`);
        }
        return response.data
    } catch (error: unknown) {
        console.error('Error fetching followers:', error);
        throw new Error(`Failed to fetch followers for user ${userId}. Please try again later.`);

    }
}
