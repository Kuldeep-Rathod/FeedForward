import mongoose, { Schema, Model, model } from "mongoose";

export interface IUser extends mongoose.Document {
  email: string;
  password: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create index for faster email lookups
UserSchema.index({ email: 1 });

const UserModel: Model<IUser> =
  mongoose.models.User || model<IUser>("User", UserSchema);

export default UserModel;

