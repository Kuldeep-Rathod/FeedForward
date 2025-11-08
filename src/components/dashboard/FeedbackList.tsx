import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Feedback } from "@/types";
import { formatDistanceToNow } from "date-fns";
import { Star, Smile, Meh, Frown, MessageSquare } from "lucide-react";

function SentimentIcon({ sentiment }: { sentiment: Feedback["sentiment"] }) {
  if (sentiment === "positive")
    return (
      <div className="flex items-center justify-center h-10 w-10 rounded-full bg-green-100 dark:bg-green-900/20">
        <Smile className="h-5 w-5 text-green-600 dark:text-green-400" />
      </div>
    );
  if (sentiment === "negative")
    return (
      <div className="flex items-center justify-center h-10 w-10 rounded-full bg-red-100 dark:bg-red-900/20">
        <Frown className="h-5 w-5 text-red-600 dark:text-red-400" />
      </div>
    );
  return (
    <div className="flex items-center justify-center h-10 w-10 rounded-full bg-yellow-100 dark:bg-yellow-900/20">
      <Meh className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
    </div>
  );
}

function truncateText(text: string, maxLength: number) {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
}

export default function FeedbackList({ feedback }: { feedback: Feedback[] }) {
  if (feedback.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">All Feedback</CardTitle>
          <CardDescription>
            Feedback submissions will appear here with AI-powered analysis.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center h-40 text-center">
          <MessageSquare className="h-12 w-12 text-muted-foreground/40 mb-4" />
          <p className="text-muted-foreground font-medium">No feedback yet</p>
          <p className="text-sm text-muted-foreground/70 mt-1">
            Share your board link to start collecting feedback
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          All Feedback
          <Badge variant="secondary" className="ml-2">
            {feedback.length}
          </Badge>
        </CardTitle>
        <CardDescription>
          Click on any item to view full details and AI analysis.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[600px] pr-4">
          <Accordion type="single" collapsible className="w-full space-y-2">
            {feedback.map((item) => (
              <AccordionItem
                value={item.id}
                key={item.id}
                className="border rounded-lg px-4 data-[state=open]:bg-accent/5 transition-colors"
              >
                <AccordionTrigger className="hover:no-underline py-4">
                  <div className="flex items-center gap-4 w-full pr-2">
                    <SentimentIcon sentiment={item.sentiment} />
                    <div className="flex-1 text-left min-w-0">
                      <p className="font-medium line-clamp-2 text-base">
                        {item.summary
                          ? truncateText(item.summary, 100)
                          : truncateText(item.comment, 100)}
                      </p>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <p className="text-sm text-muted-foreground">
                          {formatDistanceToNow(new Date(item.timestamp), {
                            addSuffix: true,
                          })}
                        </p>
                        <span className="text-muted-foreground">•</span>
                        <Badge variant="outline" className="text-xs capitalize">
                          {item.category}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 bg-accent/10 px-3 py-1.5 rounded-full">
                      <span className="font-bold text-lg">{item.rating}</span>
                      <Star className="h-4 w-4 text-accent fill-accent" />
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pb-4 pt-2">
                  <div className="space-y-4 pl-14">
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                        Full Feedback
                      </h4>
                      <p className="text-base leading-relaxed whitespace-pre-wrap break-words bg-muted/30 p-4 rounded-lg">
                        {item.comment}
                      </p>
                    </div>
                    {item.summary && (
                      <div className="space-y-2">
                        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                          AI Summary
                        </h4>
                        <p className="text-sm leading-relaxed text-muted-foreground italic border-l-2 border-primary pl-3">
                          {item.summary}
                        </p>
                      </div>
                    )}
                    <div className="flex gap-2 flex-wrap pt-2">
                      <Badge variant="secondary" className="capitalize">
                        <Smile className="h-3 w-3 mr-1" />
                        {item.sentiment}
                      </Badge>
                      <Badge variant="secondary">{item.category}</Badge>
                      <Badge variant="outline">{item.rating} / 5 stars</Badge>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
