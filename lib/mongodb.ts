import mongoose from "mongoose";

export const connectDB = async () => {
  const mongodbUri = process.env.MONGODB_URI;

  if (!mongodbUri) {
    throw new Error("Missing MONGODB_URI environment variable");
  }

  if (mongoose.connection.readyState >= 1) return;

  await mongoose.connect(mongodbUri);
};
