import { NextResponse } from 'next/server';
import axios from 'axios';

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
