"use client";

// RentFlow my bookings page
// Kaam: Login customer ki bookings dikhana

import Link from "next/link";
import { useEffect, useState } from "react";
import AuthStatus from "@/components/auth/AuthStatus";
import { getMyBookings } from "@/lib/booking-api";
import type { Booking } from "@/types/booking";

// Date ko asaan English format me dikhana
function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Page khultay hi backend se bookings lana
  useEffect(() => {
    let isActive = true;

    getMyBookings()
      .then((data) => {
        if (isActive) {
          setBookings(data);
        }
      })
      .catch((err: unknown) => {
        if (isActive) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load your bookings. Please try again.",
          );
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    // Page band ho jaye to purana jawab ignore karo
    return () => {
      isActive = false;
    };
  }, []);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/" className="text-sm font-semibold underline">
            Back to cars
          </Link>
          <h1 className="mt-3 text-3xl font-bold text-gray-900">
            My bookings
          </h1>
          <p className="mt-1 text-gray-600">
            Your booking requests and their current status.
          </p>
        </div>

        <AuthStatus />
      </div>

      {isLoading && (
        <p className="mt-8 text-gray-600">Loading your bookings...</p>
      )}

      {error && (
        <div className="mt-8 rounded-lg bg-red-50 p-4 text-red-700">
          <p>{error}</p>
          <Link href="/login" className="mt-2 inline-block font-semibold underline">
            Go to login
          </Link>
        </div>
      )}

      {!isLoading && !error && bookings.length === 0 && (
        <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6">
          <p className="text-gray-700">You have no bookings yet.</p>
          <Link href="/" className="mt-2 inline-block font-semibold underline">
            Browse cars
          </Link>
        </div>
      )}

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {bookings.map((booking) => (
          <article
            key={booking.id}
            className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {booking.vehicleName}
                </h2>
                <p className="text-sm text-gray-500">
                  {booking.registrationNumber}
                </p>
              </div>

              <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold capitalize text-amber-800">
                {booking.status}
              </span>
            </div>

            <dl className="mt-5 space-y-2 text-sm text-gray-700">
              <div className="flex justify-between gap-4">
                <dt>Pickup</dt>
                <dd className="text-right font-medium">
                  {formatDate(booking.pickupAt)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>Return</dt>
                <dd className="text-right font-medium">
                  {formatDate(booking.returnAt)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>Rental days</dt>
                <dd className="font-medium">{booking.rentalDays}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>Rental amount</dt>
                <dd className="font-semibold">
                  Rs {booking.rentalAmount.toLocaleString()}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>Security deposit</dt>
                <dd className="font-medium">
                  Rs {booking.securityDeposit.toLocaleString()}
                </dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </main>
  );
}