import { type NextRequest, NextResponse } from "next/server"
import axios from "axios"

export async function GET(req: NextRequest, context: { params: Promise<{ postId: string }> }) {
  const params = await context.params
  const postId = params.postId

  // Extract groupId from the URL search params
  const { searchParams } = new URL(req.url)
  const groupId = searchParams.get("groupId")

  console.log("Fetching group post comments for postId:", postId, "groupId:", groupId)

  if (!groupId) {
    return NextResponse.json({ error: "Group ID is required" }, { status: 400 })
  }

  try {
    const response = await axios.get(`http://localhost:8080/api/groups/${groupId}/posts/${postId}/comments`)
    console.log("group post comments", response.data)
    return NextResponse.json(response.data)
  } catch (error) {
    console.error("Error fetching group post comments:", error)
    return NextResponse.json({ error: "Failed to fetch group post comments" }, { status: 500 })
  }
}

export async function POST(request: Request, context: { params: Promise<{ postId: string }> }) {
  console.log("Received request to create group post comment api/groups/posts/[postId]/comments/route.ts")

  const params = await context.params
  const postId = params.postId

  // Extract groupId from the URL search params
  const { searchParams } = new URL(request.url)
  const groupId = searchParams.get("groupId")

  if (!groupId) {
    return NextResponse.json({ error: "Group ID is required" }, { status: 400 })
  }

  try {
    const commentData = await request.formData()
    const response = await axios.post(
      `http://localhost:8080/api/groups/${groupId}/posts/${postId}/comments`,
      commentData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    )
    return NextResponse.json(response.data)
  } catch (error) {
    console.error("Error creating group post comment:", error)
    return NextResponse.json({ error: "Failed to create group post comment" }, { status: 500 })
  }
}
