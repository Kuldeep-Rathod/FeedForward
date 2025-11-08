import mongoose, { Schema, Model, model } from "mongoose";

export interface ICertificate extends mongoose.Document {
  certificateId: string; // Unique certificate ID
  boardId: string;
  userId: mongoose.Types.ObjectId;
  boardName: string;
  stats: {
    totalFeedback: number;
    averageRating: number;
    sentimentBreakdown: {
      positive: number;
      neutral: number;
      negative: number;
    };
    categoryBreakdown: Array<{ category: string; count: number }>;
    topThemes: string[];
  };
  aiInsights: string;
  dateRange: {
    from: Date;
    to: Date;
  };
  createdAt: Date;
  verified: boolean;
}

const CertificateSchema = new Schema<ICertificate>(
  {
    certificateId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    boardId: {
      type: String,
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    boardName: {
      type: String,
      required: true,
    },
    stats: {
      totalFeedback: Number,
      averageRating: Number,
      sentimentBreakdown: {
        positive: Number,
        neutral: Number,
        negative: Number,
      },
      categoryBreakdown: [
        {
          category: String,
          count: Number,
        },
      ],
      topThemes: [String],
    },
    aiInsights: {
      type: String,
      required: true,
    },
    dateRange: {
      from: Date,
      to: Date,
    },
    verified: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create compound index
CertificateSchema.index({ userId: 1, createdAt: -1 });
CertificateSchema.index({ certificateId: 1 });

const CertificateModel: Model<ICertificate> =
  mongoose.models.Certificate ||
  model<ICertificate>("Certificate", CertificateSchema);

export default CertificateModel;

