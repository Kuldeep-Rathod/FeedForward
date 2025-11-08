"use client";

import { useState, useEffect, useCallback } from "react";
import type { Feedback } from "@/types";
import { getFeedback, saveFeedback } from "@/lib/storage";

export function useFeedback(boardId: string) {
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshFeedback = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getFeedback(boardId);
      setFeedback(data.sort((a, b) => b.timestamp - a.timestamp));
    } catch (error) {
      console.error("Error refreshing feedback:", error);
    } finally {
      setLoading(false);
    }
  }, [boardId]);

  useEffect(() => {
    refreshFeedback();

    const handleFeedbackUpdate = (event: Event) => {
      const customEvent = event as CustomEvent;
      if (customEvent.detail?.boardId === boardId) {
        refreshFeedback();
      }
    };

    window.addEventListener("feedbackUpdated", handleFeedbackUpdate);
    return () => {
      window.removeEventListener("feedbackUpdated", handleFeedbackUpdate);
    };
  }, [boardId, refreshFeedback]);

  const addFeedback = async (newFeedback: Feedback) => {
    try {
      await saveFeedback(boardId, newFeedback);
      // Optimistically update the UI
      setFeedback((prev) =>
        [newFeedback, ...prev].sort((a, b) => b.timestamp - a.timestamp)
      );
    } catch (error) {
      console.error("Error adding feedback:", error);
      throw error; // Re-throw to handle in the component
    }
  };

  return { feedback, addFeedback, loading };
}
