import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import CertificateModel from "@/models/Certificate";

// GET /api/certificates/verify/[id] - Verify a certificate
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await dbConnect();

    const certificate = await CertificateModel.findOne({
      certificateId: id,
    }).lean();

    if (!certificate) {
      return NextResponse.json(
        { error: "Certificate not found", verified: false },
        { status: 404 }
      );
    }

    return NextResponse.json({
      verified: certificate.verified,
      certificate: {
        certificateId: certificate.certificateId,
        boardName: certificate.boardName,
        dateRange: certificate.dateRange,
        stats: certificate.stats,
        aiInsights: certificate.aiInsights,
        issuedDate: certificate.createdAt,
      },
    });
  } catch (error) {
    console.error("Error verifying certificate:", error);
    return NextResponse.json(
      { error: "Failed to verify certificate", verified: false },
      { status: 500 }
    );
  }
}

