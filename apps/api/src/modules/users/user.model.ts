// RentFlow user model
// Kaam: Har user ki information ka rule book

import { Schema, model, type InferSchemaType } from "mongoose";

// User ke roles, har role ki ijazat alag hogi
export const USER_ROLES = [
  "super_admin", // Jalal, poora system
  "business_owner", // Khalil Rent Car / Sigma Rent Car ka malik
  "branch_manager",
  "rental_agent",
  "accountant",
  "fleet_manager",
  "customer", // Car rent karne wala
] as const;

const userSchema = new Schema(
  {
    // User ka naam
    name: { type: String, required: true, trim: true },

    // Email login ke liye, har user ki alag hogi
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    // Phone number rabte ke liye
    phone: { type: String, required: true, trim: true },

    // Password ka hash, asal password kabhi save nahi hoga
    // select: false matlab aam query me ye wapas nahi aayega
    passwordHash: { type: String, required: true, select: false },

    // User ka role, default customer
    role: {
      type: String,
      enum: USER_ROLES,
      default: "customer",
      index: true,
    },

    // Owner/staff kis business se hai, customer ke liye khali
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      default: null,
      index: true,
    },

    // Staff kis branch se hai, owner/customer ke liye khali ho sakta hai
    branchId: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      default: null,
      index: true,
    },

    // Account chalu hai ya band
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  {
    // createdAt aur updatedAt khud ban jayenge
    timestamps: true,
  },
);

// TypeScript type schema se khud ban jayegi
export type User = InferSchemaType<typeof userSchema>;

// Model isi se database me user save/read hoga
export const UserModel = model("User", userSchema);
