// RentFlow business model
// Kaam: Rental company ki information ke rules

// Mongoose se Schema aur model banane wale tools import karo
import { Schema, model, type InferSchemaType } from "mongoose";

// Business schema: har rental company me ye fields hongi
const businessSchema = new Schema(
  {
    // Company ka naam
    name: { type: String, required: true, trim: true },

    // URL ke liye chhota unique naam, maslan rentflow-demo
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    // Company ka contact email
    email: { type: String, required: true, lowercase: true, trim: true },

    // Company ka contact number
    phone: { type: String, required: true, trim: true },

    // Company kis sheher me hai
    city: { type: String, required: true, trim: true },

    // Company active hai ya band
    status: {
      type: String,
      required: true,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  {
    // createdAt aur updatedAt khud ban jayenge
    timestamps: true,
  },
);

// TypeScript type schema se khud banao
export type Business = InferSchemaType<typeof businessSchema>;

// Model banao, collection ka naam "businesses" hoga
export const BusinessModel = model("Business", businessSchema);