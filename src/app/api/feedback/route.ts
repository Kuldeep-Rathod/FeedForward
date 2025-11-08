import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import FeedbackModel from "@/models/Feedback";
import type { Feedback } from "@/types";

// GET /api/feedback?boardId=xxx - Get all feedback for a board
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const boardId = searchParams.get("boardId");

    if (!boardId) {
      return NextResponse.json(
        { error: "boardId is required" },
        { status: 400 }
      );
    }

    await dbConnect();

    const feedbacks = await FeedbackModel.find({ boardId })
      .sort({ timestamp: -1 })
      .lean()
      .exec();

    // Remove MongoDB's _id and __v fields for cleaner response
    const cleanFeedbacks = feedbacks.map(
      ({ _id, __v, ...rest }: { _id: unknown; __v: unknown }) => rest
    );

    return NextResponse.json(cleanFeedbacks);
  } catch (error) {
    console.error("Error fetching feedback:", error);
    return NextResponse.json(
      { error: "Failed to fetch feedback" },
      { status: 500 }
    );
  }
}

// POST /api/feedback - Create new feedback
export async function POST(request: NextRequest) {
  try {
    const body: Feedback = await request.json();

    // Validate required fields
    if (
      !body.id ||
      !body.boardId ||
      !body.rating ||
      !body.comment ||
      !body.timestamp ||
      !body.sentiment ||
      !body.category
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    await dbConnect();

    const feedback = await FeedbackModel.create(body);

    // Remove MongoDB's _id and __v fields for cleaner response
    const { _id, __v, ...cleanFeedback } = feedback.toObject() as {
      _id: unknown;
      __v: unknown;
    };

    return NextResponse.json(cleanFeedback, { status: 201 });
  } catch (error) {
    console.error("Error creating feedback:", error);
    return NextResponse.json(
      { error: "Failed to create feedback" },
      { status: 500 }
    );
  }
}
