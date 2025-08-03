import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ groupId: string }> },
) {
  const params = await context.params;
  const groupId = params.groupId;

  try {
    const response = await axios.get(
      `http://localhost:8080/api/groups/${groupId}/posts`,
    );
    return NextResponse.json(response.data);
  } catch (error) {
    console.error("Error fetching group posts:", error);
    return NextResponse.json(
      { error: "Failed to fetch group posts" },
      { status: 500 },
    );
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ groupId: string }> },
) {
  const params = await context.params;
  const groupId = params.groupId;

  try {
    const formData = await request.formData();
    console.log(
      "Form data received src/app/api/groups/[groupId]/posts/route.ts:",
      Object.fromEntries(formData.entries()),
    );
    // formData.append('groupId', groupId);

    const response = await axios.post(
      `http://localhost:8080/api/groups/${groupId}/posts`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );

    return NextResponse.json(response.data);
  } catch (error) {
    console.error("Error creating group post:", error);
    return NextResponse.json(
      { error: "Failed to create group post" },
      { status: 500 },
    );
  }
}
