import jsPDF from "jspdf";
import "jspdf-autotable";
import QRCode from "qrcode";

interface CertificateData {
  certificateId: string;
  boardName: string;
  dateRange: {
    from: Date;
    to: Date;
  };
  stats: {
    totalFeedback: number;
    averageRating: number;
    sentimentBreakdown: {
      positive: number;
      neutral: number;
      negative: number;
    };
    categoryBreakdown: Array<{ category: string; count: number }>;
    topThemes: string[];
  };
  aiInsights: string;
  verificationUrl: string;
}

// Helper functions
function getSatisfactionLevel(rating: number): string {
  if (rating >= 4.5) return "Excellent ⭐⭐⭐⭐⭐";
  if (rating >= 4.0) return "Very Good ⭐⭐⭐⭐";
  if (rating >= 3.5) return "Good ⭐⭐⭐";
  if (rating >= 3.0) return "Average ⭐⭐";
  if (rating >= 2.0) return "Fair ⭐";
  return "Needs Improvement";
}

function getSatisfactionColor(rating: number): [number, number, number] {
  if (rating >= 4.0) return [34, 197, 94]; // Green
  if (rating >= 3.0) return [234, 179, 8]; // Yellow
  return [239, 68, 68]; // Red
}

function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export async function generateCertificatePDF(
  data: CertificateData
): Promise<jsPDF> {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - 2 * margin;

  // Color palette
  const colors = {
    primary: [59, 130, 246] as [number, number, number],
    accent: [245, 158, 11] as [number, number, number],
    text: [31, 41, 55] as [number, number, number],
    lightGray: [243, 244, 246] as [number, number, number],
    white: [255, 255, 255] as [number, number, number],
    green: [34, 197, 94] as [number, number, number],
    yellow: [234, 179, 8] as [number, number, number],
    red: [239, 68, 68] as [number, number, number],
  };

  // Decorative header background
  doc.setFillColor(...colors.primary);
  doc.rect(0, 0, pageWidth, 30, "F");

  // Top decorative line
  doc.setFillColor(...colors.accent);
  doc.rect(0, 28, pageWidth, 2, "F");

  // Certificate icon/badge (decorative circle)
  doc.setFillColor(...colors.accent);
  doc.circle(pageWidth / 2, 45, 12, "F");
  doc.setFillColor(...colors.white);
  doc.circle(pageWidth / 2, 45, 10, "F");
  doc.setFillColor(...colors.primary);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("★", pageWidth / 2, 48, { align: "center" });

  // Certificate Title
  doc.setFontSize(28);
  doc.setTextColor(...colors.white);
  doc.setFont("helvetica", "bold");
  doc.text("CERTIFICATE OF FEEDBACK", pageWidth / 2, 12, { align: "center" });

  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text("Customer Satisfaction Analysis Report", pageWidth / 2, 20, {
    align: "center",
  });

  let yPos = 65;

  // Board Name Section
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...colors.text);
  const boardNameLines = doc.splitTextToSize(data.boardName, contentWidth - 20);
  doc.text(boardNameLines, pageWidth / 2, yPos, { align: "center" });
  yPos += boardNameLines.length * 8;

  // Decorative line under board name
  doc.setDrawColor(...colors.primary);
  doc.setLineWidth(0.5);
  doc.line(pageWidth / 2 - 30, yPos + 2, pageWidth / 2 + 30, yPos + 2);
  yPos += 10;

  // Date Range
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(107, 114, 128);
  doc.text(
    `Analysis Period: ${formatDate(data.dateRange.from)} - ${formatDate(
      data.dateRange.to
    )}`,
    pageWidth / 2,
    yPos,
    { align: "center" }
  );
  yPos += 12;

  // Key Metrics Box
  doc.setFillColor(...colors.lightGray);
  doc.roundedRect(margin, yPos, contentWidth, 40, 4, 4, "F");

  const metricBoxY = yPos + 5;
  const metricWidth = contentWidth / 3;

  // Metric 1: Total Responses
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...colors.primary);
  doc.text(
    data.stats.totalFeedback.toString(),
    margin + metricWidth / 2,
    metricBoxY + 12,
    { align: "center" }
  );
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...colors.text);
  doc.text("Total Responses", margin + metricWidth / 2, metricBoxY + 18, {
    align: "center",
  });

  // Metric 2: Average Rating
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...colors.accent);
  doc.text(
    data.stats.averageRating.toFixed(1),
    margin + metricWidth * 1.5,
    metricBoxY + 12,
    { align: "center" }
  );
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...colors.text);
  doc.text("Average Rating", margin + metricWidth * 1.5, metricBoxY + 18, {
    align: "center",
  });

  // Metric 3: Positive Sentiment
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...colors.green);
  doc.text(
    `${data.stats.sentimentBreakdown.positive}%`,
    margin + metricWidth * 2.5,
    metricBoxY + 12,
    { align: "center" }
  );
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...colors.text);
  doc.text("Positive Feedback", margin + metricWidth * 2.5, metricBoxY + 18, {
    align: "center",
  });

  // Satisfaction badge
  const satisfaction = getSatisfactionLevel(data.stats.averageRating);
  const satisfactionColor = getSatisfactionColor(data.stats.averageRating);
  doc.setFillColor(...satisfactionColor);
  const badgeY = metricBoxY + 25;
  doc.roundedRect(pageWidth / 2 - 35, badgeY, 70, 7, 2, 2, "F");
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...colors.white);
  doc.text(satisfaction, pageWidth / 2, badgeY + 5, { align: "center" });

  yPos += 48;

  // Sentiment Analysis Section
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...colors.primary);
  doc.text("SENTIMENT ANALYSIS", margin, yPos);
  yPos += 8;

  const sentiments = [
    {
      label: "Positive",
      value: data.stats.sentimentBreakdown.positive,
      color: colors.green,
    },
    {
      label: "Neutral",
      value: data.stats.sentimentBreakdown.neutral,
      color: colors.yellow,
    },
    {
      label: "Negative",
      value: data.stats.sentimentBreakdown.negative,
      color: colors.red,
    },
  ];

  sentiments.forEach((sentiment) => {
    const barMaxWidth = contentWidth - 50;
    const barWidth = (sentiment.value / 100) * barMaxWidth;

    // Label
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...colors.text);
    doc.text(sentiment.label, margin + 5, yPos + 4);

    // Bar background
    doc.setFillColor(220, 220, 220);
    doc.roundedRect(margin + 35, yPos, barMaxWidth, 6, 1, 1, "F");

    // Bar fill
    if (barWidth > 0) {
      doc.setFillColor(...sentiment.color);
      doc.roundedRect(margin + 35, yPos, barWidth, 6, 1, 1, "F");
    }

    // Percentage
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...sentiment.color);
    doc.text(`${sentiment.value}%`, margin + 35 + barMaxWidth + 5, yPos + 4);

    yPos += 10;
  });

  yPos += 5;

  // Top Categories Section
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...colors.primary);
  doc.text("TOP FEEDBACK CATEGORIES", margin, yPos);
  yPos += 8;

  const topCategories = data.stats.categoryBreakdown.slice(0, 5);
  topCategories.forEach((cat, index) => {
    const percentage = ((cat.count / data.stats.totalFeedback) * 100).toFixed(
      1
    );

    // Number badge
    doc.setFillColor(...colors.accent);
    doc.circle(margin + 4, yPos + 2, 3, "F");
    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...colors.white);
    doc.text((index + 1).toString(), margin + 4, yPos + 3, { align: "center" });

    // Category name
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...colors.text);
    const categoryText = doc.splitTextToSize(cat.category, contentWidth - 35);
    doc.text(categoryText[0], margin + 10, yPos + 3);

    // Percentage
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...colors.primary);
    doc.text(`${percentage}%`, pageWidth - margin - 5, yPos + 3, {
      align: "right",
    });

    yPos += 7;
  });

  yPos += 5;

  // AI Insights Section
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...colors.primary);
  doc.text("AI-POWERED INSIGHTS", margin, yPos);
  yPos += 5;

  // Insights box with gradient-like effect
  doc.setFillColor(255, 251, 235);
  doc.roundedRect(margin, yPos, contentWidth, 28, 3, 3, "F");

  // Border
  doc.setDrawColor(...colors.accent);
  doc.setLineWidth(0.5);
  doc.roundedRect(margin, yPos, contentWidth, 28, 3, 3, "S");

  doc.setFontSize(9);
  doc.setFont("helvetica", "italic");
  doc.setTextColor(...colors.text);
  const insightsLines = doc.splitTextToSize(data.aiInsights, contentWidth - 10);
  doc.text(insightsLines, margin + 5, yPos + 5);

  yPos += 35;

  // Key Themes Section
  if (data.stats.topThemes.length > 0) {
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...colors.primary);
    doc.text("KEY THEMES", margin, yPos);
    yPos += 8;

    const themeColors = [
      [59, 130, 246],
      [139, 92, 246],
      [236, 72, 153],
    ];

    data.stats.topThemes.slice(0, 3).forEach((theme, index) => {
      doc.setFillColor(...(themeColors[index] as [number, number, number]));
      doc.roundedRect(margin + 3, yPos - 3, 3, 5, 1, 1, "F");

      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(...colors.text);
      doc.text(theme, margin + 9, yPos + 1);

      yPos += 7;
    });
  }

  // Generate QR Code
  const qrCodeDataUrl = await QRCode.toDataURL(data.verificationUrl, {
    width: 200,
    margin: 1,
    color: {
      dark: "#3b82f6",
      light: "#ffffff",
    },
  });

  // Footer Section with Verification
  const footerY = pageHeight - 48;

  // Footer background
  doc.setFillColor(...colors.lightGray);
  doc.rect(0, footerY, pageWidth, 48, "F");

  // Verification section
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...colors.primary);
  doc.text("CERTIFICATE VERIFICATION", margin, footerY + 8);

  // QR Code
  doc.addImage(
    qrCodeDataUrl,
    "PNG",
    pageWidth - margin - 28,
    footerY + 4,
    25,
    25
  );

  // Certificate ID
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...colors.text);
  doc.text("Certificate ID:", margin, footerY + 15);
  doc.setFont("helvetica", "bold");
  doc.text(data.certificateId, margin + 25, footerY + 15);

  // Verification instructions
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(107, 114, 128);
  doc.text(
    "Scan the QR code to verify this certificate's authenticity",
    margin,
    footerY + 21
  );

  // Verified badge
  doc.setFontSize(8);
  doc.setTextColor(...colors.green);
  doc.text("✓ Verified by AI-Powered Analytics System", margin, footerY + 27);

  // Issue date
  doc.setTextColor(107, 114, 128);
  doc.text(
    `Issued on: ${new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })}`,
    margin,
    footerY + 33
  );

  // Website/Contact (optional)
  doc.setFontSize(7);
  doc.text(
    "For support or verification, visit the URL in the QR code",
    margin,
    footerY + 38
  );

  // Bottom accent border
  doc.setFillColor(...colors.accent);
  doc.rect(0, pageHeight - 3, pageWidth, 3, "F");

  return doc;
}
