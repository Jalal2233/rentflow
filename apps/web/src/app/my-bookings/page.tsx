"use client";

// Compact premium My Bookings page
// Kaam: login customer ki bookings dikhana

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import AuthStatus from "@/components/auth/AuthStatus";
import { getMyBookings } from "@/lib/booking-api";
import type { Booking } from "@/types/booking";

type StatusFilter = "all" | Booking["status"];

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function statusClass(status: Booking["status"]) {
  switch (status) {
    case "confirmed":
      return "border-emerald-400/25 bg-emerald-400/10 text-emerald-300";
    case "pending":
      return "border-amber-400/25 bg-amber-400/10 text-amber-300";
    case "rejected":
    case "cancelled":
      return "border-red-400/25 bg-red-400/10 text-red-300";
    default:
      return "border-white/10 bg-white/[0.06] text-slate-300";
  }
}

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<StatusFilter>("all");

  useEffect(() => {
    let isActive = true;

    getMyBookings()
      .then((data) => {
        if (isActive) setBookings(data);
      })
      .catch((caughtError: unknown) => {
        if (isActive) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Could not load your bookings. Please try again.",
          );
        }
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, []);

  const filteredBookings = useMemo(
    () =>
      filter === "all"
        ? bookings
        : bookings.filter((booking) => booking.status === filter),
    [bookings, filter],
  );

  const confirmedRentalTotal = bookings
    .filter((booking) => booking.status === "confirmed")
    .reduce((total, booking) => total + booking.rentalAmount, 0);

  const stats = [
    {
      label: "Total bookings",
      value: bookings.length.toString(),
      accent: "text-blue-300",
    },
    {
      label: "Confirmed",
      value: bookings
        .filter((booking) => booking.status === "confirmed")
        .length.toString(),
      accent: "text-emerald-300",
    },
    {
      label: "Pending",
      value: bookings
        .filter((booking) => booking.status === "pending")
        .length.toString(),
      accent: "text-amber-300",
    },
    {
      label: "Confirmed rental",
      value: `Rs ${confirmedRentalTotal.toLocaleString("en-PK")}`,
      accent: "text-orange-300",
    },
  ];

  const filters: { label: string; value: StatusFilter }[] = [
    { label: "All bookings", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Confirmed", value: "confirmed" },
    { label: "Rejected", value: "rejected" },
    { label: "Cancelled", value: "cancelled" },
    { label: "Expired", value: "expired" },
  ];

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#070b14] text-white">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -left-48 top-10 h-[420px] w-[420px] rounded-full bg-blue-600/[0.12] blur-[130px]" />
        <div className="absolute -right-40 top-1/4 h-[420px] w-[420px] rounded-full bg-orange-500/[0.10] blur-[130px]" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-4 pb-16 pt-4 sm:px-6">
        {/* Navigation */}
        <header className="sticky top-3 z-50 flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-[#0c1220]/85 px-4 py-3 shadow-2xl shadow-black/20 backdrop-blur-2xl sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <Link href="/" className="flex w-fit items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 to-amber-600 text-lg font-black text-white shadow-lg shadow-orange-500/20">
              R
            </span>
            <span>
              <span className="block text-lg font-black tracking-tight">
                Rent<span className="text-orange-400">Flow</span>
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                Premium car rentals
              </span>
            </span>
          </Link>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <Link
              href="/"
              className="hidden text-sm font-semibold text-slate-400 transition hover:text-white sm:inline-flex"
            >
              Home
            </Link>
            <AuthStatus />
          </div>
        </header>

        {/* Heading */}
        <section className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-400/20 bg-orange-400/[0.07] px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.22em] text-orange-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-orange-400" />
              Customer dashboard
            </span>

            <h1 className="mt-4 text-4xl font-black tracking-tight">
              My <span className="text-orange-400">Bookings.</span>
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-6 text-slate-400">
              Track your rental requests, booking dates and rental
              summaries in one place.
            </p>
          </div>

          <Link
            href="/#fleet"
            className="inline-flex w-fit items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-3 text-sm font-black text-white shadow-xl shadow-orange-500/20 transition hover:-translate-y-0.5"
          >
            Book another car →
          </Link>
        </section>

        {/* Summary */}
        <section className="mt-9 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/[0.07] bg-[#101827]/75 p-4 shadow-xl shadow-black/10 backdrop-blur-xl transition hover:-translate-y-1 hover:border-orange-400/20 sm:p-5"
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-slate-500 sm:text-xs">
                {stat.label}
              </p>
              <p
                className={`mt-3 break-words text-xl font-black tracking-tight sm:text-2xl ${stat.accent}`}
              >
                {stat.value}
              </p>
              <div className="mt-4 h-0.5 w-8 rounded-full bg-orange-400/70" />
            </div>
          ))}
        </section>

        {/* Filters */}
        <section className="mt-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-black tracking-tight">
                Booking activity
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Review your rental history.
              </p>
            </div>

            <span className="w-fit rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-xs font-bold text-slate-400">
              {filteredBookings.length}{" "}
              {filteredBookings.length === 1 ? "booking" : "bookings"}
            </span>
          </div>

          <div className="mt-5 flex gap-2 overflow-x-auto pb-2">
            {filters.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                aria-pressed={filter === item.value}
                className={`shrink-0 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                  filter === item.value
                    ? "border-orange-400/30 bg-orange-500 text-white shadow-lg shadow-orange-500/15"
                    : "border-white/[0.08] bg-white/[0.035] text-slate-400 hover:border-white/20 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </section>

        {/* Loading */}
        {isLoading && (
          <div
            className="mt-6 grid gap-4 md:grid-cols-2"
            role="status"
            aria-label="Loading bookings"
          >
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-64 animate-pulse rounded-2xl border border-white/[0.06] bg-[#101827]/70 p-5"
              >
                <div className="h-4 w-40 rounded bg-white/[0.07]" />
                <div className="mt-4 h-3 w-28 rounded bg-white/[0.05]" />
                <div className="mt-10 h-20 rounded-xl bg-white/[0.04]" />
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!isLoading && error && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-red-400/20 bg-red-500/[0.07] p-6"
          >
            <h2 className="font-black">Could not load bookings</h2>
            <p className="mt-1 text-sm leading-6 text-red-200/70">
              {error}
            </p>
            <Link
              href="/login"
              className="mt-4 inline-flex rounded-xl bg-white px-5 py-2.5 text-sm font-black text-slate-950 transition hover:bg-orange-100"
            >
              Go to login →
            </Link>
          </div>
        )}

        {/* Empty */}
        {!isLoading && !error && filteredBookings.length === 0 && (
          <div className="mt-6 rounded-3xl border border-white/[0.07] bg-[#101827]/65 px-5 py-14 text-center backdrop-blur-xl">
            <h2 className="text-2xl font-black">No bookings here yet</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-400">
              {filter === "all"
                ? "Explore our cars and send your first booking request."
                : `You do not have any ${filter} bookings at the moment.`}
            </p>
            <Link
              href="/#fleet"
              className="mt-6 inline-flex rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-3 text-sm font-black text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5"
            >
              Browse available cars →
            </Link>
          </div>
        )}

        {/* Booking cards */}
        {!isLoading && !error && filteredBookings.length > 0 && (
          <section className="mt-6 grid gap-4 md:grid-cols-2">
            {filteredBookings.map((booking) => (
              <article
                key={booking.id}
                className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101827]/80 shadow-xl shadow-black/20 backdrop-blur-xl transition hover:-translate-y-1 hover:border-orange-400/25"
              >
                <div className="flex items-start justify-between gap-3 border-b border-white/[0.06] p-5">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-orange-400/15 bg-gradient-to-br from-slate-800 to-[#18263d] text-lg font-black text-orange-300">
                      {booking.vehicleName.charAt(0)}
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate text-lg font-black tracking-tight">
                        {booking.vehicleName}
                      </h3>
                      <p className="mt-1 text-[11px] font-semibold tracking-wider text-slate-500">
                        {booking.registrationNumber}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-black capitalize tracking-wide ${statusClass(
                      booking.status,
                    )}`}
                  >
                    <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-current" />
                    {booking.status}
                  </span>
                </div>

                <div className="p-5">
                  <div className="rounded-xl border border-white/[0.05] bg-black/10 p-4">
                    <p className="mb-4 text-[10px] font-black uppercase tracking-[0.17em] text-slate-500">
                      Rental schedule
                    </p>

                    <div className="relative space-y-5">
                      <div className="absolute bottom-4 left-[5px] top-4 w-px bg-gradient-to-b from-orange-400/80 to-emerald-400/80" />

                      <div className="relative flex items-start gap-4">
                        <span className="relative z-10 mt-0.5 h-3 w-3 shrink-0 rounded-full border-2 border-[#101827] bg-orange-400" />
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-[0.15em] text-orange-300">
                            Pickup
                          </p>
                          <p className="mt-1 text-sm font-bold text-slate-200">
                            {formatDate(booking.pickupAt)}
                          </p>
                        </div>
                      </div>

                      <div className="relative flex items-start gap-4">
                        <span className="relative z-10 mt-0.5 h-3 w-3 shrink-0 rounded-full border-2 border-[#101827] bg-emerald-400" />
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-[0.15em] text-emerald-300">
                            Return
                          </p>
                          <p className="mt-1 text-sm font-bold text-slate-200">
                            {formatDate(booking.returnAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <div className="rounded-xl border border-white/[0.05] bg-white/[0.025] p-3">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                        Duration
                      </p>
                      <p className="mt-2 text-sm font-black">
                        {booking.rentalDays}{" "}
                        {booking.rentalDays === 1 ? "day" : "days"}
                      </p>
                    </div>

                    <div className="rounded-xl border border-orange-400/10 bg-orange-400/[0.045] p-3">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                        Rental
                      </p>
                      <p className="mt-2 break-words text-sm font-black text-orange-300">
                        Rs {booking.rentalAmount.toLocaleString("en-PK")}
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/[0.05] bg-white/[0.025] p-3">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                        Deposit
                      </p>
                      <p className="mt-2 break-words text-sm font-black">
                        Rs{" "}
                        {booking.securityDeposit.toLocaleString("en-PK")}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}

        <footer className="mt-14 border-t border-white/[0.06] pt-6 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600">
            RentFlow · Premium car rental experience
          </p>
        </footer>
      </div>
    </main>
  );
}