"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useFeedback } from "@/hooks/use-feedback";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardDescription,
} from "@/components/ui/card";
import StarRating from "./StarRating";
import { Loader2, Send, Sparkles } from "lucide-react";

import { analyzeFeedbackSentiment } from "@/ai/flows/analyze-feedback-sentiment";
import { categorizeFeedback } from "@/ai/flows/categorize-feedback";
import { summarizeLongFeedback } from "@/ai/flows/summarize-long-feedback";

const formSchema = z.object({
  rating: z.number().min(1, "Please provide a rating.").max(5),
  comment: z
    .string()
    .min(10, "Please provide at least 10 characters.")
    .max(5000, "Comment cannot exceed 5000 characters."),
});

type FeedbackFormValues = z.infer<typeof formSchema>;

export default function FeedbackForm({ boardId }: { boardId: string }) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { addFeedback } = useFeedback(boardId);

  const form = useForm<FeedbackFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      rating: 0,
      comment: "",
    },
  });

  const commentLength = form.watch("comment").length;

  async function onSubmit(data: FeedbackFormValues) {
    setIsLoading(true);
    try {
      const [sentimentResult, categoryResult] = await Promise.all([
        analyzeFeedbackSentiment({ feedback: data.comment }),
        categorizeFeedback({ feedbackText: data.comment }),
      ]);

      let summaryResult;
      if (data.comment.length > 200) {
        summaryResult = await summarizeLongFeedback({
          feedbackText: data.comment,
        });
      }

      await addFeedback({
        id: crypto.randomUUID(),
        boardId,
        rating: data.rating,
        comment: data.comment,
        timestamp: Date.now(),
        sentiment: sentimentResult.sentiment,
        category: categoryResult.category,
        summary: summaryResult?.summary,
      });

      toast({
        title: "Success! 🎉",
        description: "Your feedback has been submitted anonymously.",
      });
      form.reset();
    } catch (error) {
      console.error("Failed to process feedback:", error);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: "There was a problem with your request. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="max-w-2xl mx-auto shadow-lg">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardHeader className="text-center space-y-3 pb-6">
            <div className="flex items-center justify-center gap-2 text-primary">
              <Sparkles className="h-5 w-5" />
              <span className="text-sm font-medium">
                AI-Powered Feedback Analysis
              </span>
            </div>
            <FormField
              control={form.control}
              name="rating"
              render={({ field }) => (
                <FormItem className="flex flex-col items-center">
                  <FormLabel className="text-lg font-semibold mb-3">
                    How would you rate your experience?
                  </FormLabel>
                  <FormControl>
                    <StarRating value={field.value} onChange={field.onChange} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="comment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold">
                    Share your thoughts
                  </FormLabel>
                  <FormDescription>
                    Tell us what you think. Your feedback helps us improve!
                  </FormDescription>
                  <FormControl>
                    <Textarea
                      placeholder="Share your thoughts, suggestions, or issues..."
                      rows={6}
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <div className="flex justify-between items-center">
                    <FormMessage />
                    <span
                      className={`text-xs ${
                        commentLength > 5000
                          ? "text-destructive"
                          : commentLength > 4500
                          ? "text-orange-500"
                          : "text-muted-foreground"
                      }`}
                    >
                      {commentLength} / 5000
                    </span>
                  </div>
                </FormItem>
              )}
            />
            {commentLength > 200 && (
              <div className="flex items-start gap-2 p-3 bg-accent/5 border border-accent/20 rounded-lg text-sm">
                <Sparkles className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                <p className="text-muted-foreground">
                  Your detailed feedback will be automatically summarized by AI
                  for easier review.
                </p>
              </div>
            )}
          </CardContent>
          <CardFooter>
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-bold h-11 text-base"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Processing with AI...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-5 w-5" />
                  Submit Anonymously
                </>
              )}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
