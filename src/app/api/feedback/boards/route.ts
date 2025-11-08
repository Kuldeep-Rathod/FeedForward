import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import FeedbackModel from "@/models/Feedback";

// GET /api/feedback/boards - Get all board IDs
export async function GET() {
  try {
    await dbConnect();

    const boardIds = await FeedbackModel.distinct("boardId").exec();

    return NextResponse.json(boardIds);
  } catch (error) {
    console.error("Error fetching board IDs:", error);
    return NextResponse.json(
      { error: "Failed to fetch board IDs" },
      { status: 500 }
    );
  }
}

