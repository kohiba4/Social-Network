import { NextResponse } from 'next/server';
import axios from 'axios';

export async function GET() {
    try {
        const response = await axios.get('http://localhost:8080/api/postLikes');
        return NextResponse.json(response.data);
    } catch (error) {
        console.error('Error fetching post likes:', error);
        return NextResponse.json(
            { error: 'Failed to fetch post likes' },
            { status: 500 }
        );
    }
}
