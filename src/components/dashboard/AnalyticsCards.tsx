import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Star, MessageSquare, ThumbsUp } from "lucide-react";

interface AnalyticsCardsProps {
  totalFeedback: number;
  averageRating: number;
}

export default function AnalyticsCards({
  totalFeedback,
  averageRating,
}: AnalyticsCardsProps) {
  const getSatisfactionLevel = (rating: number) => {
    if (rating >= 4.5) return { label: "Excellent", color: "text-green-600" };
    if (rating >= 4.0) return { label: "Very Good", color: "text-green-500" };
    if (rating >= 3.5) return { label: "Good", color: "text-blue-500" };
    if (rating >= 3.0) return { label: "Average", color: "text-yellow-500" };
    if (rating >= 2.0) return { label: "Fair", color: "text-orange-500" };
    return { label: "Needs Improvement", color: "text-red-500" };
  };

  const satisfaction = getSatisfactionLevel(averageRating);

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Feedback</CardTitle>
          <div className="p-2 bg-primary/10 rounded-lg">
            <MessageSquare className="h-4 w-4 text-primary" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{totalFeedback}</div>
          <p className="text-xs text-muted-foreground mt-1">
            {totalFeedback === 0
              ? "No responses yet"
              : totalFeedback === 1
              ? "First response received"
              : "Total responses collected"}
          </p>
        </CardContent>
      </Card>

      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
          <div className="p-2 bg-accent/10 rounded-lg">
            <Star className="h-4 w-4 text-accent" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2">
            <div className="text-3xl font-bold">
              {totalFeedback > 0 ? averageRating.toFixed(1) : "—"}
            </div>
            {totalFeedback > 0 && (
              <div className="flex items-center">
                <span className="text-muted-foreground text-sm">/ 5.0</span>
                <Star className="h-3 w-3 ml-1 fill-accent text-accent" />
              </div>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {totalFeedback > 0
              ? `Based on ${totalFeedback} rating${
                  totalFeedback === 1 ? "" : "s"
                }`
              : "Awaiting first rating"}
          </p>
        </CardContent>
      </Card>

      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Satisfaction Level
          </CardTitle>
          <div className="p-2 bg-green-500/10 rounded-lg">
            <ThumbsUp className="h-4 w-4 text-green-600" />
          </div>
        </CardHeader>
        <CardContent>
          <div className={`text-3xl font-bold ${satisfaction.color}`}>
            {totalFeedback > 0 ? satisfaction.label : "—"}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {totalFeedback > 0
              ? "Overall customer satisfaction"
              : "Rating-based assessment"}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
