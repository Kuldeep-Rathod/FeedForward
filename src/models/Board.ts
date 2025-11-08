import mongoose, { Schema, Model, model } from "mongoose";

export interface IBoard extends mongoose.Document {
  id: string; // Board UUID
  userId: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BoardSchema = new Schema<IBoard>(
  {
    id: {
      type: String,
      required: true,
      unique: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create compound index for efficient user board queries
BoardSchema.index({ userId: 1, createdAt: -1 });
BoardSchema.index({ id: 1 });

const BoardModel: Model<IBoard> =
  mongoose.models.Board || model<IBoard>("Board", BoardSchema);

export default BoardModel;

