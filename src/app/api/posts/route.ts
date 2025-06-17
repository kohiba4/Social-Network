// import { NextResponse } from 'next/server';
// import { revalidatePath } from 'next/cache';
// import axios from 'axios';

// // GET handler for fetching posts
// export async function GET() {
//     try {
//         const response = await axios.get('http://localhost:8080/api/postsFetch');
//         return NextResponse.json(response.data);
//     } catch (error) {
//         console.error('Error fetching posts:', error);
//         return NextResponse.json(
//             { error: 'Failed to fetch posts. Please try again later.' },
//             { status: 500 }
//         );
//     }
// }

// // POST handler for creating posts
// export async function POST(request: Request) {
//     try {
//         const formData = await request.formData();
//         const response = await axios.post('http://localhost:8080/api/post', formData, {
//             headers: {
//                 'Content-Type': 'multipart/form-data',
//             },
//         });
        
//         // Revalidate the posts list after creating a new post
//         revalidatePath('/dashboard');
        
//         return NextResponse.json(response.data);
//     } catch (error) {
//         console.error('Error creating post:', error);
//         return NextResponse.json(
//             { error: 'Failed to create post. Please try again later.' },
//             { status: 500 }
//         );
//     }
// }
