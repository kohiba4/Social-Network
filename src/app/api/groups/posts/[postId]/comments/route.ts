import { NextRequest, NextResponse } from "next/server";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ postId: string }> },
) {
  const params = await context.params;
  const postId = params.postId;

  console.log("Fetching comments for group postId:", postId);

  try {
    // Use the generic backend endpoint that works for all posts
    const response = await fetch(
      `http://localhost:8080/api/posts/${postId}/comments`
    );
    
    if (!response.ok) {
      throw new Error(`Backend responded with status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log("group post comments:", data);
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching group post comments:", error);
    return NextResponse.json(
      { error: "Failed to fetch group post comments" },
      { status: 500 },
    );
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ postId: string }> },
) {
  console.log("Received request to create group post comment");
  try {
    const params = await context.params;
    const postId = params.postId;
    
    const commentData = await request.formData();
    
    // Ensure the postId is included in the form data
    commentData.set('postId', postId);
    
    // Use the generic backend endpoint that works for all posts
    const response = await fetch(
      "http://localhost:8080/api/comments",
      {
        method: "POST",
        body: commentData,
      }
    );
    
    if (!response.ok) {
      throw new Error(`Backend responded with status: ${response.status}`);
    }
    
    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error creating group post comment:", error);
    return NextResponse.json(
      { error: "Failed to create group post comment" },
      { status: 500 },
    );
  }
}
