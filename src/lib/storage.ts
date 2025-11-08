import type { Feedback } from "@/types";

// Get all feedback for a specific board
export async function getFeedback(boardId: string): Promise<Feedback[]> {
  try {
    const response = await fetch(
      `/api/feedback?boardId=${encodeURIComponent(boardId)}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        cache: "no-store", // Ensure fresh data
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch feedback: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Failed to fetch feedback from API:", error);
    return [];
  }
}

// Save new feedback to database
export async function saveFeedback(
  boardId: string,
  newFeedback: Feedback
): Promise<void> {
  try {
    const response = await fetch("/api/feedback", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newFeedback),
    });

    if (!response.ok) {
      throw new Error(`Failed to save feedback: ${response.statusText}`);
    }

    // Dispatch custom event to notify other components
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("feedbackUpdated", { detail: { boardId } })
      );
    }
  } catch (error) {
    console.error("Failed to save feedback to API:", error);
    throw error; // Re-throw to handle in the calling component
  }
}

// Get all board IDs
export async function getAllBoardIds(): Promise<string[]> {
  try {
    const response = await fetch("/api/feedback/boards", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch board IDs: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Failed to fetch board IDs from API:", error);
    return [];
  }
}
