// RentFlow booking types
// Kaam: Backend se anay wali booking ki shape batana

// Booking ki mumkin halatain
export type BookingStatus =
  | "pending"
  | "confirmed"
  | "rejected"
  | "cancelled"
  | "expired";

// Ek booking ka data jo backend bhejta hai
export type Booking = {
  id: string;
  businessId: string;
  branchId: string;
  vehicleId: string;
  vehicleName: string;
  registrationNumber: string;
  pickupAt: string;
  returnAt: string;
  rentalDays: number;
  dailyRate: number;
  securityDeposit: number;
  rentalAmount: number;
  status: BookingStatus;
  holdExpiresAt: string;
  customerNote: string;
  createdAt: string;
  updatedAt: string;
};

// Booking banatay waqt frontend sirf ye bhejega
// Price aur availability backend khud check karega
export type CreateBookingInput = {
  vehicleId: string;
  pickupAt: string;
  returnAt: string;
  idempotencyKey: string;
  customerNote?: string;
};

// Owner ko booking ke sath customer ki basic maloomat milti hain
export type BusinessBooking = Booking & {
  customer: {
    id: string;
    name: string;
    email: string;
    phone: string;
  } | null;
};