import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import BoardModel from "@/models/Board";
import { getSession } from "@/lib/auth";

// GET /api/boards - Get all boards for the current user
export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const boards = await BoardModel.find({ userId: session.userId })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(boards);
  } catch (error) {
    console.error("Error fetching boards:", error);
    return NextResponse.json(
      { error: "Failed to fetch boards" },
      { status: 500 }
    );
  }
}

// POST /api/boards - Create a new board
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name, description } = await request.json();

    if (!name) {
      return NextResponse.json(
        { error: "Board name is required" },
        { status: 400 }
      );
    }

    await dbConnect();

    const board = await BoardModel.create({
      id: crypto.randomUUID(),
      userId: session.userId,
      name,
      description,
    });

    return NextResponse.json(board, { status: 201 });
  } catch (error) {
    console.error("Error creating board:", error);
    return NextResponse.json(
      { error: "Failed to create board" },
      { status: 500 }
    );
  }
}

