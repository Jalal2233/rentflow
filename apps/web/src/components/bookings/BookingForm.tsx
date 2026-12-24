"use client";

// Compact luxury booking panel
// Kaam: customer se pickup, return aur note lena

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { createBooking } from "@/lib/booking-api";
import type { Booking } from "@/types/booking";

type BookingFormProps = {
  vehicleId: string;
  vehicleName: string;
  dailyRate: number;
  securityDeposit: number;
};

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#111827] px-3.5 py-3 text-sm font-medium text-white outline-none transition [color-scheme:dark] placeholder:text-slate-500 hover:border-white/20 focus:border-orange-400 focus:ring-4 focus:ring-orange-500/10 disabled:cursor-not-allowed disabled:opacity-50";

// Browser ke local time ko datetime-local format me badalna
function getLocalDateTimeValue(date: Date) {
  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60_000,
  );

  return localDate.toISOString().slice(0, 16);
}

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

  const idempotencyKey = useRef(crypto.randomUUID());

  const minimumPickupDate = useMemo(
    () => getLocalDateTimeValue(new Date()),
    [],
  );

  const rentalDays =
    pickupAt && returnAt
      ? Math.ceil(
          (new Date(returnAt).getTime() -
            new Date(pickupAt).getTime()) /
            (24 * 60 * 60 * 1000),
        )
      : 0;

  const estimatedRent = rentalDays > 0 ? rentalDays * dailyRate : 0;

  function handlePickupChange(value: string) {
    setPickupAt(value);
    setError("");
    setSuccess(null);

    if (returnAt && value && new Date(returnAt) <= new Date(value)) {
      setReturnAt("");
    }
  }

  function handleReturnChange(value: string) {
    setReturnAt(value);
    setError("");
    setSuccess(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess(null);

    if (!pickupAt || !returnAt) {
      setError("Please select both pickup and return dates.");
      return;
    }

    const pickupDate = new Date(pickupAt);
    const returnDate = new Date(returnAt);

    if (
      Number.isNaN(pickupDate.getTime()) ||
      Number.isNaN(returnDate.getTime())
    ) {
      setError("Please select valid pickup and return dates.");
      return;
    }

    if (pickupDate <= new Date()) {
      setError("Pickup date must be in the future.");
      return;
    }

    if (returnDate <= pickupDate) {
      setError("Return date must be after the pickup date.");
      return;
    }

    if (rentalDays > 30) {
      setError("A booking cannot be longer than 30 days.");
      return;
    }

    setIsLoading(true);

    try {
      const booking = await createBooking({
        vehicleId,
        pickupAt: pickupDate.toISOString(),
        returnAt: returnDate.toISOString(),
        idempotencyKey: idempotencyKey.current,
        customerNote: customerNote.trim() || undefined,
      });

      setSuccess(booking);
      idempotencyKey.current = crypto.randomUUID();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Could not create booking. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  const formDisabled = isLoading || Boolean(success);

  return (
    <form
      onSubmit={handleSubmit}
      className="overflow-hidden rounded-[1.75rem] border border-white/[0.09] bg-[#0b1120]/95 shadow-2xl shadow-black/40 backdrop-blur-2xl"
    >
      {/* Header */}
      <div className="relative overflow-hidden border-b border-white/[0.07] bg-gradient-to-br from-white/[0.07] to-transparent p-5">
        <div className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-orange-500/[0.09] blur-3xl" />

        <div className="relative flex items-start justify-between gap-4">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-400/20 bg-orange-500/10 px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.22em] text-orange-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-orange-400" />
              Booking request
            </span>

            <h2 className="mt-3 text-xl font-black tracking-tight text-white">
              Reserve your ride
            </h2>

            <p className="mt-1 truncate text-xs font-medium text-slate-400">
              {vehicleName}
            </p>
          </div>

          <div className="shrink-0 rounded-2xl border border-white/10 bg-black/20 px-3.5 py-3 text-right">
            <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-slate-500">
              Daily rate
            </p>
            <p className="mt-1 text-lg font-black text-white">
              Rs {dailyRate.toLocaleString("en-PK")}
            </p>
            <p className="text-[10px] text-slate-500">Per day</p>
          </div>
        </div>
      </div>

      <div className="space-y-5 p-5">
        {/* Rental schedule */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-black text-white">
              Rental schedule
            </h3>
            <span className="text-[10px] font-semibold text-slate-500">
              Step 01 / 02
            </span>
          </div>

          <div className="relative space-y-5">
            <div className="absolute bottom-7 left-[7px] top-7 w-px bg-gradient-to-b from-orange-400/70 via-white/15 to-emerald-400/70" />

            <label className="relative block pl-7">
              <span className="absolute left-0 top-[30px] h-3.5 w-3.5 rounded-full border-[3px] border-[#0b1120] bg-orange-400 shadow-lg shadow-orange-500/40" />

              <span className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold text-white">
                  Pickup date & time
                </span>
                <span className="text-[9px] font-bold uppercase tracking-wider text-orange-400">
                  Start
                </span>
              </span>

              <input
                type="datetime-local"
                required
                value={pickupAt}
                min={minimumPickupDate}
                disabled={formDisabled}
                onChange={(event) =>
                  handlePickupChange(event.target.value)
                }
                className={inputClass}
              />

              <span className="mt-1.5 block text-[10px] text-slate-500">
                When would you like to collect the vehicle?
              </span>
            </label>

            <label className="relative block pl-7">
              <span className="absolute left-0 top-[30px] h-3.5 w-3.5 rounded-full border-[3px] border-[#0b1120] bg-emerald-400 shadow-lg shadow-emerald-500/30" />

              <span className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold text-white">
                  Return date & time
                </span>
                <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-400">
                  End
                </span>
              </span>

              <input
                type="datetime-local"
                required
                value={returnAt}
                min={pickupAt || undefined}
                disabled={formDisabled || !pickupAt}
                onChange={(event) =>
                  handleReturnChange(event.target.value)
                }
                className={inputClass}
              />

              <span className="mt-1.5 block text-[10px] text-slate-500">
                When will you return the vehicle?
              </span>
            </label>
          </div>
        </div>

        {/* Customer note */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="customerNote"
              className="text-xs font-bold text-white"
            >
              Additional instructions
            </label>
            <span className="text-[10px] text-slate-500">Optional</span>
          </div>

          <textarea
            id="customerNote"
            value={customerNote}
            onChange={(event) => setCustomerNote(event.target.value)}
            maxLength={500}
            rows={3}
            disabled={formDisabled}
            className={`${inputClass} resize-none leading-6`}
            placeholder="Any special requirements or instructions?"
          />

          <p className="mt-1.5 text-right text-[10px] text-slate-600">
            {customerNote.length}/500 characters
          </p>
        </div>

        {/* Price estimate */}
        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#080d19]">
          <div className="border-b border-white/[0.07] px-4 py-3">
            <p className="text-xs font-black text-white">
              Booking estimate
            </p>
            <p className="mt-0.5 text-[10px] text-slate-500">
              Final price is confirmed by the system.
            </p>
          </div>

          <div className="space-y-3 p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">
                Daily rate × {rentalDays > 0 ? rentalDays : 0} day
                {rentalDays === 1 ? "" : "s"}
              </span>
              <span className="font-bold text-white">
                Rs {estimatedRent.toLocaleString("en-PK")}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Security deposit</span>
              <span className="font-bold text-white">
                Rs {securityDeposit.toLocaleString("en-PK")}
              </span>
            </div>

            <div className="flex items-end justify-between border-t border-dashed border-white/10 pt-3">
              <div>
                <p className="text-xs font-black text-white">
                  Estimated rent
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  Excluding security deposit
                </p>
              </div>

              <p className="text-xl font-black tracking-tight text-orange-300">
                Rs {estimatedRent.toLocaleString("en-PK")}
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-400/20 bg-red-500/[0.08] p-4 text-sm text-red-200"
          >
            <p className="font-bold">Booking could not be completed</p>
            <p className="mt-1 text-xs leading-5 text-red-200/75">
              {error}
            </p>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="rounded-2xl border border-emerald-400/20 bg-emerald-500/[0.08] p-4"
          >
            <p className="text-sm font-black text-emerald-200">
              ✓ Booking request created!
            </p>
            <p className="mt-1 text-xs text-emerald-200/70">
              Status:{" "}
              <span className="font-bold capitalize">
                {success.status}
              </span>
            </p>
            <p className="mt-1 text-xs text-emerald-200/70">
              Rental amount:{" "}
              <span className="font-black text-white">
                Rs {success.rentalAmount.toLocaleString("en-PK")}
              </span>
            </p>

            <Link
              href="/my-bookings"
              className="mt-4 flex w-full items-center justify-center rounded-xl bg-emerald-500 px-4 py-3 text-xs font-black text-white transition hover:bg-emerald-400"
            >
              View my bookings →
            </Link>
          </div>
        )}

        <button
          type="submit"
          disabled={formDisabled}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-4 text-sm font-black text-white shadow-xl shadow-orange-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
        >
          {isLoading && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          )}

          {isLoading
            ? "Creating booking..."
            : success
              ? "Booking submitted"
              : "Request booking →"}
        </button>

        <p className="text-center text-[10px] font-medium text-slate-500">
          ✓ No payment is taken at this stage.
        </p>
      </div>
    </form>
  );
}
