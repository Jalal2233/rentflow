// RentFlow admin bookings page
// Kaam: owner ko business bookings dikhana aur confirm/reject karwana

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AuthStatus from "@/components/auth/AuthStatus";
import {
  getBusinessBookings,
  updateBookingStatus,
} from "@/lib/booking-api";
import type { BusinessBooking } from "@/types/booking";

// Date ko customer ke liye asaan format me dikhata hai
function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<BusinessBooking[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");

  // Page khulte hi owner ki business bookings load hoti hain
  useEffect(() => {
    let isActive = true;

    async function loadBookings() {
      try {
        const data = await getBusinessBookings();

        if (isActive) {
          setBookings(data);
        }
      } catch (loadError) {
        if (isActive) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load bookings. Please try again.",
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadBookings();

    return () => {
      isActive = false;
    };
  }, []);

  // Confirm ya reject ke baad usi booking ka status screen par badal jata hai
  async function handleStatus(
    bookingId: string,
    status: "confirmed" | "rejected",
  ) {
    setError("");
    setUpdatingId(bookingId);

    try {
      const updated = await updateBookingStatus(bookingId, status);

      setBookings((current) =>
        current.map((booking) =>
          booking.id === bookingId ? updated : booking,
        ),
      );
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Could not update booking. Please try again.",
      );
    } finally {
      setUpdatingId("");
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-10">
      <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/" className="text-sm font-medium text-blue-700">
            Back to cars
          </Link>
          <h1 className="mt-2 text-3xl font-bold">Admin bookings</h1>
          <p className="mt-1 text-gray-600">
            Review and approve customer booking requests.
          </p>
        </div>

        <AuthStatus />
      </header>

      {isLoading ? (
        <p className="text-gray-600">Loading bookings...</p>
      ) : null}

      {error ? (
        <div className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-red-700">
          <p>{error}</p>
          <Link href="/login" className="mt-2 inline-block font-medium">
            Go to login
          </Link>
        </div>
      ) : null}

      {!isLoading && !error && bookings.length === 0 ? (
        <p className="text-gray-600">No bookings yet.</p>
      ) : null}

      <div className="grid gap-4">
        {bookings.map((booking) => (
          <article
            key={booking.id}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">
                  {booking.vehicleName}
                </h2>
                <p className="text-sm text-gray-600">
                  {booking.registrationNumber}
                </p>
              </div>

              <span className="rounded-full bg-zinc-100 px-3 py-1 text-sm font-medium capitalize">
                {booking.status}
              </span>
            </div>

            <div className="mt-4 grid gap-2 text-sm text-gray-700 sm:grid-cols-2">
              <p>
                Customer: {booking.customer?.name ?? "Unknown customer"}
              </p>
              <p>Phone: {booking.customer?.phone ?? "-"}</p>
              <p>Email: {booking.customer?.email ?? "-"}</p>
              <p>Pickup: {formatDate(booking.pickupAt)}</p>
              <p>Return: {formatDate(booking.returnAt)}</p>
              <p>Rental days: {booking.rentalDays}</p>
              <p>Rental amount: Rs {booking.rentalAmount.toLocaleString()}</p>
              <p>
                Security deposit: Rs{" "}
                {booking.securityDeposit.toLocaleString()}
              </p>
            </div>

            {booking.customerNote ? (
              <p className="mt-3 text-sm text-gray-600">
                Note: {booking.customerNote}
              </p>
            ) : null}

            {booking.status === "pending" ? (
              <div className="mt-5 flex gap-3">
                <button
                  type="button"
                  disabled={updatingId === booking.id}
                  onClick={() => handleStatus(booking.id, "confirmed")}
                  className="rounded-lg bg-green-600 px-4 py-2 font-semibold text-white disabled:opacity-60"
                >
                  {updatingId === booking.id ? "Updating..." : "Confirm"}
                </button>

                <button
                  type="button"
                  disabled={updatingId === booking.id}
                  onClick={() => handleStatus(booking.id, "rejected")}
                  className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white disabled:opacity-60"
                >
                  {updatingId === booking.id ? "Updating..." : "Reject"}
                </button>
              </div>
            ) : null}
          </article>
        ))}
      </div>
    </main>
  );
}