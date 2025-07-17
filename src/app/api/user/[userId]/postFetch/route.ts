import { NextResponse, NextRequest } from 'next/server';
import axios from 'axios';

// GET handler for fetching posts
export async function GET(req: NextRequest, context: { params: Promise<{ userId: string }> }) {
  const params = await context.params
  const userId = params.userId
  console.log("Fetching posts for userId in the route.ts:", userId);
    try {
        const response = await axios.get(`http://localhost:8080/api/posts/${userId}/postFetch`);
        return NextResponse.json(response.data);
    } catch (error) {
        console.error('Error fetching posts:', error);
        return NextResponse.json(
            { error: 'Failed to fetch posts' },
            { status: 500 }
        );
    }
}