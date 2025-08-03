import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ postId: string }> },
) {
  const params = await context.params;
  const postId = params.postId;

  console.log("Fetching comments for postId in the route.ts:", postId);

  try {
    const response = await axios.get(
      `http://localhost:8080/api/posts/${postId}/comments`,
    );
    console.log("comments", response.data);
    return NextResponse.json(response.data);
  } catch (error) {
    console.error("Error fetching comments:", error);
    return NextResponse.json(
      { error: "Failed to fetch comments" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  console.log("Received request to create comment api/posts/comment/route.ts");
  try {
    const commentData = await request.formData();
    const response = await axios.post(
      "http://localhost:8080/api/comments",
      commentData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );
    return NextResponse.json(response.data);
  } catch (error) {
    console.error("Error creating comment:", error);
    return NextResponse.json(
      { error: "Failed to create comment" },
      { status: 500 },
    );
  }
}
