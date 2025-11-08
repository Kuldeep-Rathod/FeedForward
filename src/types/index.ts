export type Feedback = {
  id: string;
  boardId: string;
  rating: number;
  comment: string;
  timestamp: number;
  sentiment: "positive" | "negative" | "neutral";
  category: string;
  summary?: string;
};
