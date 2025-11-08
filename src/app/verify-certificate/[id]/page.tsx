"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CheckCircle,
  XCircle,
  Award,
  Calendar,
  BarChart3,
  TrendingUp,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface CertificateData {
  certificateId: string;
  boardName: string;
  dateRange: {
    from: string;
    to: string;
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
  issuedDate: string;
}

export default function VerifyCertificatePage() {
  const params = useParams();
  const certificateId = params.id as string;
  const [certificate, setCertificate] = useState<CertificateData | null>(null);
  const [verified, setVerified] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyCertificate = async () => {
      try {
        const response = await fetch(
          `/api/certificates/verify/${certificateId}`
        );
        const data = await response.json();

        setVerified(data.verified);
        if (data.verified) {
          setCertificate(data.certificate);
        }
      } catch (error) {
        console.error("Verification error:", error);
        setVerified(false);
      } finally {
        setLoading(false);
      }
    };

    verifyCertificate();
  }, [certificateId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-full" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-40 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!verified || !certificate) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl border-destructive/50">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="p-4 bg-destructive/10 rounded-full">
                <XCircle className="h-16 w-16 text-destructive" />
              </div>
            </div>
            <CardTitle className="text-2xl">Certificate Not Found</CardTitle>
            <CardDescription>
              This certificate could not be verified. It may have been revoked
              or the ID is invalid.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-sm text-muted-foreground">
              Certificate ID: <span className="font-mono">{certificateId}</span>
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 py-12 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Verification Status */}
        <Card className="border-green-500/50 bg-green-50/50 dark:bg-green-950/20">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="p-4 bg-green-500/10 rounded-full">
                <CheckCircle className="h-16 w-16 text-green-600" />
              </div>
            </div>
            <CardTitle className="text-2xl text-green-700 dark:text-green-400">
              Certificate Verified ✓
            </CardTitle>
            <CardDescription className="text-green-600/80 dark:text-green-400/80">
              This is a valid certificate issued by the AI-Powered Feedback
              Analysis System
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Certificate Details */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Award className="h-6 w-6 text-primary" />
              </div>
              <div>
                <CardTitle className="text-2xl">
                  {certificate.boardName}
                </CardTitle>
                <CardDescription>Feedback Analysis Certificate</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Certificate ID */}
            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
              <span className="text-sm font-medium">Certificate ID:</span>
              <span className="font-mono text-sm">
                {certificate.certificateId}
              </span>
            </div>

            {/* Date Information */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
                <Calendar className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Analysis Period</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(certificate.dateRange.from).toLocaleDateString()}{" "}
                    - {new Date(certificate.dateRange.to).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
                <Calendar className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Issued</p>
                  <p className="text-sm text-muted-foreground">
                    {formatDistanceToNow(new Date(certificate.issuedDate), {
                      addSuffix: true,
                    })}
                  </p>
                </div>
              </div>
            </div>

            {/* Key Statistics */}
            <div>
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                Key Statistics
              </h3>
              <div className="grid md:grid-cols-3 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Total Responses</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold">
                      {certificate.stats.totalFeedback}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Average Rating</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold">
                      {certificate.stats.averageRating.toFixed(1)} / 5.0
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Positive Sentiment</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold text-green-600">
                      {certificate.stats.sentimentBreakdown.positive}%
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Sentiment Breakdown */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Sentiment Analysis</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium w-20">Positive</span>
                  <div className="flex-1 h-8 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-500"
                      style={{
                        width: `${certificate.stats.sentimentBreakdown.positive}%`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-bold w-12 text-right">
                    {certificate.stats.sentimentBreakdown.positive}%
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium w-20">Neutral</span>
                  <div className="flex-1 h-8 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-yellow-500"
                      style={{
                        width: `${certificate.stats.sentimentBreakdown.neutral}%`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-bold w-12 text-right">
                    {certificate.stats.sentimentBreakdown.neutral}%
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium w-20">Negative</span>
                  <div className="flex-1 h-8 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-red-500"
                      style={{
                        width: `${certificate.stats.sentimentBreakdown.negative}%`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-bold w-12 text-right">
                    {certificate.stats.sentimentBreakdown.negative}%
                  </span>
                </div>
              </div>
            </div>

            {/* AI Insights */}
            <div>
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                AI-Powered Insights
              </h3>
              <Card className="bg-accent/5 border-accent/20">
                <CardContent className="pt-6">
                  <p className="text-sm leading-relaxed italic">
                    {certificate.aiInsights}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Top Themes */}
            {certificate.stats.topThemes.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-4">Key Themes</h3>
                <div className="flex flex-wrap gap-2">
                  {certificate.stats.topThemes.map((theme, index) => (
                    <Badge key={index} variant="secondary" className="text-sm">
                      {theme}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Footer */}
        <Card className="bg-muted/30">
          <CardContent className="pt-6 text-center">
            <p className="text-sm text-muted-foreground">
              This certificate was generated by an AI-powered feedback analysis
              system. The data presented is authentic and verified.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

