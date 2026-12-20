// RentFlow booking model
// Kaam: customer ki booking ka record database me save karna

import { Schema, model, type InferSchemaType } from "mongoose";

// Booking ki mumkin halatain
export const BOOKING_STATUSES = [
  "pending",
  "confirmed",
  "rejected",
  "cancelled",
  "expired",
] as const;

const bookingSchema = new Schema(
  {
    // Ye booking kis rental business ki hai
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    // Booking kis branch se hai
    branchId: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
      index: true,
    },

    // Customer ne konsi car book ki
    vehicleId: {
      type: Schema.Types.ObjectId,
      ref: "Vehicle",
      required: true,
      index: true,
    },

    // Booking karne wala customer
    customerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Booking ke waqt car ka naam save rahega
    vehicleNameSnapshot: {
      type: String,
      required: true,
      trim: true,
    },

    // Booking ke waqt car ka number save rahega
    registrationNumberSnapshot: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    // Customer car kab lega
    pickupAt: {
      type: Date,
      required: true,
    },

    // Customer car kab wapas karega
    returnAt: {
      type: Date,
      required: true,
    },

    // Backend ke hisaab se kul rental din
    rentalDays: {
      type: Number,
      required: true,
      min: 1,
    },

    // Booking ke waqt ka daily rate
    dailyRateSnapshot: {
      type: Number,
      required: true,
      min: 0,
    },

    // Booking ke waqt ki security deposit
    securityDepositSnapshot: {
      type: Number,
      required: true,
      min: 0,
    },

    // Sirf rent ki kul raqam, deposit is me shamil nahi
    rentalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    // Booking ki mojooda halat
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: "pending",
      index: true,
    },

    // Pending booking car ko 24 ghante hold karegi
    holdExpiresAt: {
      type: Date,
      required: true,
    },

    // Double-click ya retry par duplicate booking rokne ke liye
    idempotencyKey: {
      type: String,
      required: true,
      trim: true,
    },

    // Customer ki optional note
    customerNote: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },

    // Reject ya cancel ki wajah, agar ho
    statusReason: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },
  },
  {
    // createdAt aur updatedAt khud save honge
    timestamps: true,
  },
);

// Ek car ki dates par overlap check tez karne ke liye
bookingSchema.index({
  vehicleId: 1,
  pickupAt: 1,
  returnAt: 1,
  status: 1,
});

// Customer ki apni bookings jaldi lane ke liye
bookingSchema.index({ customerId: 1, createdAt: -1 });

// Ek customer ki ek hi idempotency key dobara use nahi hogi
bookingSchema.index(
  { customerId: 1, idempotencyKey: 1 },
  { unique: true },
);

export type Booking = InferSchemaType<typeof bookingSchema>;
export const BookingModel = model<Booking>("Booking", bookingSchema);
