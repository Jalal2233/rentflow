// RentFlow booking API
// Kaam: Frontend se booking backend ko call karna

import type {
  Booking,
  BusinessBooking,
  CreateBookingInput,
} from "@/types/booking";

// API ka address public hai, secret nahi
const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

// Backend response ki aam shape
type BookingResponse<T> = {
  success: boolean;
  message?: string;
  count?: number;
  data?: T;
};

// Har booking request ke liye common function
async function bookingRequest<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      // Login cookie backend tak bhejna zaroori hai
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
    });
  } catch {
    throw new Error("Could not connect to the server. Please try again.");
  }

  const result = (await response
    .json()
    .catch(() => null)) as BookingResponse<T> | null;

  // Backend ka English error user ko dikhayenge
  if (!response.ok || !result?.success || result.data === undefined) {
    throw new Error(
      result?.message ?? "Something went wrong. Please try again.",
    );
  }

  return result.data;
}

// Nayi booking request banana
export function createBooking(input: CreateBookingInput) {
  return bookingRequest<Booking>("/api/v1/bookings", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

// Login customer ki apni bookings lana
export function getMyBookings() {
  return bookingRequest<Booking[]>("/api/v1/bookings/my");
}
// Owner apni business ki bookings lata hai
export function getBusinessBookings() {
  return bookingRequest<BusinessBooking[]>("/api/v1/bookings/business");
}

// Owner pending booking confirm ya reject karta hai
export function updateBookingStatus(
  bookingId: string,
  status: "confirmed" | "rejected",
) {
  return bookingRequest<BusinessBooking>(
    `/api/v1/bookings/${bookingId}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
  );
}