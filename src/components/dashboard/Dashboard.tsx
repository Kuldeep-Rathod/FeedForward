"use client";

import { useFeedback } from "@/hooks/use-feedback";
import { useMemo } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import ShareLink from "./ShareLink";
import AnalyticsCards from "./AnalyticsCards";
import SentimentChart from "./SentimentChart";
import CategoryChart from "./CategoryChart";
import FeedbackList from "./FeedbackList";
import CertificateDownload from "./CertificateDownload";
import { Separator } from "@/components/ui/separator";

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="space-y-2">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-4 w-96" />
      </div>
      <Skeleton className="h-32 w-full" />
      <div className="grid gap-4 md:grid-cols-3">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-96 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
      <Skeleton className="h-96 w-full" />
    </div>
  );
}

export default function Dashboard({ boardId }: { boardId: string }) {
  const { feedback, loading } = useFeedback(boardId);

  const analytics = useMemo(() => {
    const totalFeedback = feedback.length;
    if (totalFeedback === 0) {
      return { totalFeedback: 0, averageRating: 0 };
    }
    const totalRating = feedback.reduce((sum, item) => sum + item.rating, 0);
    const averageRating = totalRating / totalFeedback;
    return { totalFeedback, averageRating };
  }, [feedback]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header Section */}
      <div className="space-y-2">
        <h1 className="font-headline text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
          Dashboard
        </h1>
        <p className="text-muted-foreground text-sm md:text-base">
          Monitor and analyze your feedback in real-time with AI-powered
          insights
        </p>
      </div>

      <Separator />

      {/* Share Link and Certificate Section */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ShareLink boardId={boardId} />
        {feedback.length > 0 && <CertificateDownload boardId={boardId} />}
      </div>

      {/* Analytics Cards */}
      <section>
        <AnalyticsCards
          totalFeedback={analytics.totalFeedback}
          averageRating={analytics.averageRating}
        />
      </section>

      <Separator />

      {/* Charts Section */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl md:text-2xl font-semibold mb-1">
            Analytics Overview
          </h2>
          <p className="text-sm text-muted-foreground">
            Visualize sentiment and category distribution
          </p>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <SentimentChart feedback={feedback} />
          <CategoryChart feedback={feedback} />
        </div>
      </section>

      <Separator />

      {/* Feedback List Section */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl md:text-2xl font-semibold mb-1">
            Recent Feedback
          </h2>
          <p className="text-sm text-muted-foreground">
            View all submitted feedback with detailed AI analysis
          </p>
        </div>
        <FeedbackList feedback={feedback} />
      </section>
    </div>
  );
}
