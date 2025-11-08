"use client";

import {
  Pie,
  PieChart,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useMemo } from "react";
import type { Feedback } from "@/types";
import { Smile, Meh, Frown, TrendingUp } from "lucide-react";

const sentimentColors: { [key: string]: string } = {
  positive: "#22c55e", // green-500
  neutral: "#eab308", // yellow-500
  negative: "#ef4444", // red-500
};

const sentimentIcons: { [key: string]: React.ReactNode } = {
  Positive: <Smile className="h-4 w-4" />,
  Neutral: <Meh className="h-4 w-4" />,
  Negative: <Frown className="h-4 w-4" />,
};

export default function SentimentChart({ feedback }: { feedback: Feedback[] }) {
  const chartData = useMemo(() => {
    const sentimentCounts = feedback.reduce((acc, item) => {
      acc[item.sentiment] = (acc[item.sentiment] || 0) + 1;
      return acc;
    }, {} as { [key: string]: number });

    return Object.entries(sentimentCounts).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
      fill: sentimentColors[name],
      percentage: ((value / feedback.length) * 100).toFixed(1),
    }));
  }, [feedback]);

  const dominantSentiment = useMemo(() => {
    if (chartData.length === 0) return null;
    return chartData.reduce((prev, current) =>
      prev.value > current.value ? prev : current
    );
  }, [chartData]);

  if (feedback.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Sentiment Breakdown
          </CardTitle>
          <CardDescription>
            Distribution of feedback sentiment across all responses.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center h-60 text-center">
          <div className="flex items-center gap-2 text-muted-foreground/40 mb-4">
            <Smile className="h-8 w-8" />
            <Meh className="h-8 w-8" />
            <Frown className="h-8 w-8" />
          </div>
          <p className="text-muted-foreground font-medium">
            No sentiment data yet
          </p>
          <p className="text-sm text-muted-foreground/70 mt-1">
            Sentiment analysis will appear as feedback is collected
          </p>
        </CardContent>
      </Card>
    );
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-background border border-border rounded-lg shadow-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            {sentimentIcons[data.name]}
            <p className="font-semibold">{data.name}</p>
          </div>
          <p className="text-sm">
            <span className="font-bold">{data.value}</span> responses
          </p>
          <p className="text-xs text-muted-foreground">
            {data.percentage}% of total
          </p>
        </div>
      );
    }
    return null;
  };

  const CustomLegend = ({ payload }: any) => {
    return (
      <div className="flex justify-center gap-4 mt-4 flex-wrap">
        {payload.map((entry: any, index: number) => (
          <div
            key={`legend-${index}`}
            className="flex items-center gap-2 px-3 py-1.5 bg-muted/50 rounded-full"
          >
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-sm font-medium">{entry.value}</span>
            <span className="text-xs text-muted-foreground">
              ({entry.payload.percentage}%)
            </span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          Sentiment Breakdown
        </CardTitle>
        <CardDescription>
          Distribution of feedback sentiment across all responses.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {dominantSentiment && (
          <div className="mb-4 p-3 bg-accent/5 border border-accent/20 rounded-lg">
            <p className="text-sm text-muted-foreground mb-1">
              Dominant Sentiment
            </p>
            <div className="flex items-center gap-2">
              {sentimentIcons[dominantSentiment.name]}
              <p className="font-semibold text-lg">{dominantSentiment.name}</p>
              <span className="text-sm text-muted-foreground">
                ({dominantSentiment.percentage}%)
              </span>
            </div>
          </div>
        )}
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={(entry) => `${entry.percentage}%`}
              outerRadius={90}
              innerRadius={50}
              fill="#8884d8"
              dataKey="value"
              paddingAngle={2}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend content={<CustomLegend />} />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
