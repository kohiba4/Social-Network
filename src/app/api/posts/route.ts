import { NextResponse } from 'next/server';
import axios from 'axios';

// GET handler for fetching posts
export async function GET() {
    try {
        const response = await axios.get('http://localhost:8080/api/postFetch');
        return NextResponse.json(response.data);
    } catch (error) {
        console.error('Error fetching posts:', error);
        return NextResponse.json(
            { error: 'Failed to fetch posts' },
            { status: 500 }
        );
    }
}

// POST handler for creating posts
export async function POST(request: Request) {
    try {
        const formData = await request.formData();
        const response = await axios.post('http://localhost:8080/api/posts', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return NextResponse.json(response.data);
    } catch (error) {
        console.error('Error creating post:', error);
        return NextResponse.json(
            { error: 'Failed to create post' },
            { status: 500 }
        );
    }
}
