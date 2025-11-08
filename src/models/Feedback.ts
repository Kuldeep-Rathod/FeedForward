import mongoose, { Schema, Model, model } from "mongoose";
import type { Feedback } from "@/types";

type FeedbackDocument = Feedback & mongoose.Document;

const FeedbackSchema = new Schema<FeedbackDocument>(
  {
    id: {
      type: String,
      required: true,
      unique: true,
    },
    boardId: {
      type: String,
      required: true,
      index: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: true,
    },
    timestamp: {
      type: Number,
      required: true,
    },
    sentiment: {
      type: String,
      enum: ["positive", "negative", "neutral"],
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    summary: {
      type: String,
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

// Create compound index for efficient queries
FeedbackSchema.index({ boardId: 1, timestamp: -1 });

const FeedbackModel: Model<FeedbackDocument> =
  mongoose.models.Feedback ||
  model<FeedbackDocument>("Feedback", FeedbackSchema);

export default FeedbackModel;

