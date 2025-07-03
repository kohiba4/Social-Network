import axios from 'axios';

type Post = {
  id: number;
  userId: number;
  text: string;
  photo?: string;
  video?: string;
  visibility: 'public' | 'private' | 'almost-private';
  likes: number;
  createdAt: string;
  user: {
    id: number;
    username: string;
    profileImage?: string;
  }
};

async function fetchPosts(): Promise<Post[]> {
    try {
    const response = await axios.get<Post[]>('http://localhost:8080/api/postsFetch');
    if (response.status !== 200) {
        throw new Error(`Error fetching posts: ${response.statusText}`);
    }
    return response.data;
    } catch (error) {
        console.error('Error fetching posts:', error);
        throw new Error('Failed to fetch posts. Please try again later.');
    }
}