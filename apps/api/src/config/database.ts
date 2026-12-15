// RentFlow database connection
// Kaam: Express backend ko MongoDB Atlas se connect karna

// Mongoose library import karo, ye MongoDB se baat karti hai
import mongoose from "mongoose";

// Ye function server start hone par ek dafa chalega
export async function connectDatabase(): Promise<void> {
  // Connection string .env file se lo, code me kabhi mat likho
  const mongoUri = process.env.MONGODB_URI;

  // Agar .env me string nahi hai to wahin ruk jao aur wajah batao
  if (!mongoUri) {
    throw new Error("MONGODB_URI .env file me nahi mila");
  }

  // MongoDB se connect karo, 10 second se zyada wait nahi karenge
  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });

  // Sirf database ka naam print karo, password kabhi print nahi karna
  console.log(`MongoDB connected: ${mongoose.connection.name}`);
}