import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ userId: string }> },
) {
  const params = await context.params;
  const userId = params.userId;

  console.log("Fetching comments for userId in the route.ts:", userId);

  try {
    const response = await axios.get(
      `http://localhost:8080/api/user/${userId}/followers`,
    );
    console.log("user followers", response.data);
    return NextResponse.json(response.data);
  } catch (error) {
    console.error("Error fetching followers:", error);
    return NextResponse.json(
      { error: "Failed to fetch followers" },
      { status: 500 },
    );
  }
}
