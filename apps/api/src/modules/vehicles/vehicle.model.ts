// RentFlow vehicle model
// Kaam: Car ki information ke rules aur database model

// Mongoose se Schema aur model banane wale tools import karo
import { Schema, model, type InferSchemaType } from "mongoose";

// Vehicle schema: har car me ye fields hongi
const vehicleSchema = new Schema(
  {
    // Ye car kis business ki hai, kal ko multi-business ke liye
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    // Ye car kis branch par khari hai
    branchId: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
      index: true,
    },

    // Car ka display naam, maslan "Toyota Corolla GLi"
    name: { type: String, required: true, trim: true },

    // Company ka naam, maslan Toyota, Honda, Suzuki
    brand: { type: String, required: true, trim: true },

    // Model ka naam, maslan Corolla, Civic, Alto
    model: { type: String, required: true, trim: true },

    // Car ka saal, maslan 2023
    year: { type: Number, required: true, min: 2000, max: 2100 },

    // Number plate, har car ki alag hogi is liye unique hai
    registrationNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },

    // Car ki category, sirf in values me se ek ho sakti hai
    category: {
      type: String,
      required: true,
      enum: ["economy", "sedan", "suv", "luxury", "van"],
    },

    // Gear type, sirf manual ya automatic
    transmission: {
      type: String,
      required: true,
      enum: ["manual", "automatic"],
    },

    // Fuel type, sirf in values me se ek
    fuelType: {
      type: String,
      required: true,
      enum: ["petrol", "diesel", "hybrid", "electric"],
    },

    // Kitne log baith sakte hain
    seats: { type: Number, required: true, min: 2, max: 15 },

    // Roz ka rent PKR me, 0 se kam nahi ho sakta
    dailyRate: { type: Number, required: true, min: 0 },

    // Security deposit PKR me, ye rent se alag hai
    securityDeposit: { type: Number, required: true, min: 0 },

    // Ek din me kitne kilometer rent me shamil hain
    mileageLimitPerDay: { type: Number, required: true, min: 0 },

    // Limit se zyada har kilometer ka charge
    extraKmRate: { type: Number, required: true, min: 0 },

    // Car ki photos ke links, abhi khaali list bhi chalegi
    images: { type: [String], default: [] },

    // Extra features, maslan AC, Bluetooth, Cruise Control
    features: { type: [String], default: [] },

    // Car ki halat: available, maintenance me, ya band
    // Reserved/rented yahan nahi hai, wo booking se pata chalega
    status: {
      type: String,
      required: true,
      enum: ["available", "maintenance", "inactive"],
      default: "available",
      index: true,
    },

    // Booking banate waqt car par lagne wala temporary lock
    bookingLockToken: {
      type: String,
      default: null,
      select: false,
    },

    // Lock kab khatam hoga, taake lock hamesha ke liye na phans jaye
    bookingLockExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },
  },
  {
    // createdAt aur updatedAt khud ban jayenge
    timestamps: true,
  },
);

// TypeScript type schema se khud banao, taake code me ghalti pakri jaye
export type Vehicle = InferSchemaType<typeof vehicleSchema>;

// Model banao, database me collection ka naam "vehicles" hoga
export const VehicleModel = model("Vehicle", vehicleSchema);