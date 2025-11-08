"use client";

import {
  Bar,
  BarChart,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  Cell,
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
import { Tag, BarChart3 } from "lucide-react";

const COLORS = [
  "#3b82f6", // blue-500
  "#8b5cf6", // violet-500
  "#ec4899", // pink-500
  "#f59e0b", // amber-500
  "#10b981", // emerald-500
  "#06b6d4", // cyan-500
];

function truncateCategory(text: string, maxLength: number = 20) {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
}

export default function CategoryChart({ feedback }: { feedback: Feedback[] }) {
  const chartData = useMemo(() => {
    const categoryCounts = feedback.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    }, {} as { [key: string]: number });

    return Object.entries(categoryCounts)
      .map(([name, count]) => ({
        name,
        displayName: truncateCategory(name),
        fullName: name,
        count,
        percentage: ((count / feedback.length) * 100).toFixed(1),
      }))
      .sort((a, b) => b.count - a.count);
  }, [feedback]);

  const topCategory = useMemo(() => {
    return chartData.length > 0 ? chartData[0] : null;
  }, [chartData]);

  if (feedback.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            Feedback Categories
          </CardTitle>
          <CardDescription>
            Distribution of feedback by AI-generated categories.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center h-60 text-center">
          <Tag className="h-12 w-12 text-muted-foreground/40 mb-4" />
          <p className="text-muted-foreground font-medium">No categories yet</p>
          <p className="text-sm text-muted-foreground/70 mt-1">
            AI will automatically categorize feedback as it comes in
          </p>
        </CardContent>
      </Card>
    );
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-background border border-border rounded-lg shadow-lg p-3 max-w-xs">
          <div className="flex items-center gap-2 mb-1">
            <Tag className="h-4 w-4 text-primary" />
            <p className="font-semibold break-words">{data.fullName}</p>
          </div>
          <p className="text-sm">
            <span className="font-bold">{data.count}</span> responses
          </p>
          <p className="text-xs text-muted-foreground">
            {data.percentage}% of total
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" />
          Feedback Categories
        </CardTitle>
        <CardDescription>
          Distribution of feedback by AI-generated categories.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {topCategory && (
          <div className="mb-4 p-3 bg-accent/5 border border-accent/20 rounded-lg">
            <p className="text-sm text-muted-foreground mb-1">
              Most Common Category
            </p>
            <div className="flex items-center gap-2">
              <Tag className="h-4 w-4 text-accent" />
              <p className="font-semibold text-lg">{topCategory.fullName}</p>
              <span className="text-sm text-muted-foreground">
                ({topCategory.percentage}%)
              </span>
            </div>
          </div>
        )}
        <ResponsiveContainer width="100%" height={280}>
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ left: 10, right: 30, top: 5, bottom: 5 }}
          >
            <XAxis type="number" hide />
            <YAxis
              dataKey="displayName"
              type="category"
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              width={120}
              tick={{ fontSize: 12 }}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ fill: "rgba(0, 0, 0, 0.05)" }}
            />
            <Bar dataKey="count" radius={[0, 8, 8, 0]}>
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div className="mt-4 flex flex-wrap gap-2">
          {chartData.map((item, index) => (
            <div
              key={item.name}
              className="flex items-center gap-2 px-3 py-1.5 bg-muted/50 rounded-full text-xs"
            >
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: COLORS[index % COLORS.length] }}
              />
              <span className="font-medium">{item.displayName}</span>
              <span className="text-muted-foreground">({item.count})</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
