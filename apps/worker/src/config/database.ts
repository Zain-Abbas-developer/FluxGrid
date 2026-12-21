
import mongoose from "mongoose";

export async function connectDatabase() {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error("MONGO_URI is not configured");
  }

  await mongoose.connect(uri);

  console.log("Worker MongoDB connected");
}

export async function disconnectDatabase() {
  await mongoose.disconnect();

  console.log("Worker MongoDB disconnected");
}
