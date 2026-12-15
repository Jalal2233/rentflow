// RentFlow branch model
// Kaam: Rental company ki branch ki information ke rules

// Mongoose se Schema aur model banane wale tools import karo
import { Schema, model, type InferSchemaType } from "mongoose";

// Branch schema: har branch me ye fields hongi
const branchSchema = new Schema(
  {
    // Ye branch kis business ki hai
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    // Branch ka naam, maslan Lahore Main Branch
    name: { type: String, required: true, trim: true },

    // Branch ka chhota code, maslan LHR-MAIN
    code: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },

    // Branch kis sheher me hai
    city: { type: String, required: true, trim: true },

    // Branch ka address
    address: { type: String, required: true, trim: true },

    // Branch ka contact number
    phone: { type: String, required: true, trim: true },

    // Branch active hai ya band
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

// Ek business me ek code sirf ek dafa use ho sakta hai
branchSchema.index({ businessId: 1, code: 1 }, { unique: true });

// TypeScript type schema se khud banao
export type Branch = InferSchemaType<typeof branchSchema>;

// Model banao, collection ka naam "branches" hoga
export const BranchModel = model("Branch", branchSchema);
