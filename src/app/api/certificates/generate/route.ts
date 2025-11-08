import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import BoardModel from "@/models/Board";
import FeedbackModel from "@/models/Feedback";
import CertificateModel from "@/models/Certificate";
import { getSession } from "@/lib/auth";
import { generateCertificatePDF } from "@/lib/certificate-generator";

// POST /api/certificates/generate - Generate a certificate for a board
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { boardId } = await request.json();

    if (!boardId) {
      return NextResponse.json(
        { error: "boardId is required" },
        { status: 400 }
      );
    }

    await dbConnect();

    // Get board and verify ownership
    const board = await BoardModel.findOne({ id: boardId });

    if (!board) {
      return NextResponse.json({ error: "Board not found" }, { status: 404 });
    }

    if (board.userId.toString() !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Get all feedback for the board
    const feedbacks = await FeedbackModel.find({ boardId }).lean();

    if (feedbacks.length === 0) {
      return NextResponse.json(
        { error: "No feedback available for this board" },
        { status: 400 }
      );
    }

    // Calculate statistics
    const totalFeedback = feedbacks.length;
    const averageRating =
      feedbacks.reduce((sum, f) => sum + f.rating, 0) / totalFeedback;

    // Sentiment breakdown
    const sentimentCounts = feedbacks.reduce((acc, f) => {
      acc[f.sentiment] = (acc[f.sentiment] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const sentimentBreakdown = {
      positive: Math.round(
        ((sentimentCounts.positive || 0) / totalFeedback) * 100
      ),
      neutral: Math.round(
        ((sentimentCounts.neutral || 0) / totalFeedback) * 100
      ),
      negative: Math.round(
        ((sentimentCounts.negative || 0) / totalFeedback) * 100
      ),
    };

    // Category breakdown
    const categoryCounts = feedbacks.reduce((acc, f) => {
      acc[f.category] = (acc[f.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const categoryBreakdown = Object.entries(categoryCounts)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);

    // Top themes (top 3 categories)
    const topThemes = categoryBreakdown.slice(0, 3).map((c) => c.category);

    // Generate AI insights
    const positivePercentage = sentimentBreakdown.positive;
    const topCategory = categoryBreakdown[0]?.category || "General Feedback";

    let aiInsights = "";
    if (positivePercentage >= 70) {
      aiInsights = `Overall sentiment is highly positive (${positivePercentage}%). Users are most engaged with "${topCategory}". Continue current strategies while maintaining quality standards.`;
    } else if (positivePercentage >= 50) {
      aiInsights = `Sentiment is generally positive (${positivePercentage}%). Main focus area is "${topCategory}". Consider addressing concerns in neutral and negative feedback to improve satisfaction.`;
    } else {
      aiInsights = `Sentiment indicates room for improvement (${positivePercentage}% positive). Primary concern is "${topCategory}". Recommend immediate attention to recurring issues mentioned in feedback.`;
    }

    // Date range
    const timestamps = feedbacks.map((f) => f.timestamp).sort((a, b) => a - b);
    const dateRange = {
      from: new Date(timestamps[0]),
      to: new Date(timestamps[timestamps.length - 1]),
    };

    // Generate certificate ID
    const certificateId = `CERT-${Date.now()}-${Math.random()
      .toString(36)
      .substring(7)
      .toUpperCase()}`;

    // Save certificate to database
    const certificate = await CertificateModel.create({
      certificateId,
      boardId,
      userId: session.userId,
      boardName: board.name,
      stats: {
        totalFeedback,
        averageRating,
        sentimentBreakdown,
        categoryBreakdown,
        topThemes,
      },
      aiInsights,
      dateRange,
      verified: true,
    });

    // Generate verification URL
    const verificationUrl = `${
      process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:9002"
    }/verify-certificate/${certificateId}`;

    // Generate PDF
    const pdf = await generateCertificatePDF({
      certificateId,
      boardName: board.name,
      dateRange,
      stats: {
        totalFeedback,
        averageRating,
        sentimentBreakdown,
        categoryBreakdown,
        topThemes,
      },
      aiInsights,
      verificationUrl,
    });

    // Convert PDF to buffer
    const pdfBuffer = Buffer.from(pdf.output("arraybuffer"));

    // Return PDF
    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="feedback-certificate-${board.name
          .replace(/[^a-z0-9]/gi, "-")
          .toLowerCase()}.pdf"`,
      },
    });
  } catch (error) {
    console.error("Error generating certificate:", error);
    return NextResponse.json(
      { error: "Failed to generate certificate" },
      { status: 500 }
    );
  }
}

