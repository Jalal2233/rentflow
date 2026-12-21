"use client";

// RentFlow booking form
// Kaam: Customer se pickup aur return time lena

import Link from "next/link";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { createBooking } from "@/lib/booking-api";
import type { Booking } from "@/types/booking";

type BookingFormProps = {
  vehicleId: string;
  vehicleName: string;
  dailyRate: number;
  securityDeposit: number;
};

export default function BookingForm({
  vehicleId,
  vehicleName,
  dailyRate,
  securityDeposit,
}: BookingFormProps) {
  const [pickupAt, setPickupAt] = useState("");
  const [returnAt, setReturnAt] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<Booking | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Ek booking koshish ke liye ek hi key rakhenge
  // Double click ya retry se duplicate booking nahi banegi
  const idempotencyKey = useRef(crypto.randomUUID());

  // Sirf andaza dikhane ke liye din ginna
  // Asal price backend calculate karega
  const rentalDays =
    pickupAt && returnAt
      ? Math.ceil(
          (new Date(returnAt).getTime() -
            new Date(pickupAt).getTime()) /
            (24 * 60 * 60 * 1000),
        )
      : 0;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess(null);
    setIsLoading(true);

    try {
      const booking = await createBooking({
        vehicleId,
        pickupAt: new Date(pickupAt).toISOString(),
        returnAt: new Date(returnAt).toISOString(),
        idempotencyKey: idempotencyKey.current,
        customerNote: customerNote.trim() || undefined,
      });

      setSuccess(booking);

      // Agli nayi booking ke liye nayi key
      idempotencyKey.current = crypto.randomUUID();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not create booking. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
    >
      <h2 className="text-xl font-bold text-gray-900">
        Book {vehicleName}
      </h2>
      <p className="mt-1 text-sm text-gray-600">
        Rs {dailyRate.toLocaleString()} per day · Security deposit Rs{" "}
        {securityDeposit.toLocaleString()}
      </p>

      <label className="mt-5 block text-sm font-medium text-gray-700">
        Pickup date and time
        <input
          type="datetime-local"
          required
          value={pickupAt}
          onChange={(event) => setPickupAt(event.target.value)}
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
        />
      </label>

      <label className="mt-4 block text-sm font-medium text-gray-700">
        Return date and time
        <input
          type="datetime-local"
          required
          value={returnAt}
          onChange={(event) => setReturnAt(event.target.value)}
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
        />
      </label>

      <label className="mt-4 block text-sm font-medium text-gray-700">
        Note (optional)
        <textarea
          value={customerNote}
          onChange={(event) => setCustomerNote(event.target.value)}
          maxLength={500}
          rows={3}
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
          placeholder="Anything we should know?"
        />
      </label>

      {rentalDays > 0 && (
        <p className="mt-4 rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
          Estimated rental: {rentalDays} day
          {rentalDays === 1 ? "" : "s"} · Rs{" "}
          {(rentalDays * dailyRate).toLocaleString()}
        </p>
      )}

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {success && (
        <div className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">
          <p>
            Booking request created. Status: {success.status}. Rental
            amount: Rs {success.rentalAmount.toLocaleString()}.
          </p>
          <Link href="/my-bookings" className="font-semibold underline">
            View my bookings
          </Link>
        </div>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="mt-5 w-full rounded-lg bg-gray-900 px-4 py-2 font-semibold text-white disabled:opacity-60"
      >
        {isLoading ? "Creating booking..." : "Request booking"}
      </button>
    </form>
  );
}