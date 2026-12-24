"use client";

// Compact premium Admin Bookings page
// Kaam: owner ko bookings dikhana aur confirm/reject karwana

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import AuthStatus from "@/components/auth/AuthStatus";
import {
  getBusinessBookings,
  updateBookingStatus,
} from "@/lib/booking-api";
import type { BusinessBooking } from "@/types/booking";

type StatusFilter = "all" | BusinessBooking["status"];

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatPrice(value: number) {
  return new Intl.NumberFormat("en-PK").format(value);
}

function statusClass(status: BusinessBooking["status"]) {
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

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<BusinessBooking[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let isActive = true;

    async function loadBookings() {
      try {
        const data = await getBusinessBookings();
        if (isActive) setBookings(data);
      } catch (loadError) {
        if (isActive) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load bookings. Please try again.",
          );
        }
      } finally {
        if (isActive) setIsLoading(false);
      }
    }

    loadBookings();

    return () => {
      isActive = false;
    };
  }, []);

  async function handleStatus(
    bookingId: string,
    status: "confirmed" | "rejected",
  ) {
    setError("");
    setSuccess("");
    setUpdatingId(bookingId);

    try {
      const updated = await updateBookingStatus(bookingId, status);

      setBookings((current) =>
        current.map((booking) =>
          booking.id === bookingId ? updated : booking,
        ),
      );

      setSuccess(
        status === "confirmed"
          ? "Booking confirmed successfully."
          : "Booking rejected successfully.",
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

  const filteredBookings = useMemo(() => {
    const query = search.trim().toLowerCase();

    return bookings.filter((booking) => {
      const matchesStatus =
        filter === "all" || booking.status === filter;

      const matchesSearch =
        !query ||
        booking.vehicleName.toLowerCase().includes(query) ||
        booking.registrationNumber.toLowerCase().includes(query) ||
        booking.customer?.name.toLowerCase().includes(query) ||
        booking.customer?.phone.includes(query) ||
        booking.customer?.email.toLowerCase().includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [bookings, filter, search]);

  const pendingCount = bookings.filter(
    (booking) => booking.status === "pending",
  ).length;

  const confirmedCount = bookings.filter(
    (booking) => booking.status === "confirmed",
  ).length;

  const confirmedRevenue = bookings
    .filter((booking) => booking.status === "confirmed")
    .reduce((total, booking) => total + booking.rentalAmount, 0);

  const stats = [
    {
      label: "Total bookings",
      value: bookings.length.toString(),
      description: "All rental requests",
      color: "text-orange-300",
    },
    {
      label: "Pending approval",
      value: pendingCount.toString(),
      description: "Awaiting your decision",
      color: "text-amber-300",
    },
    {
      label: "Confirmed",
      value: confirmedCount.toString(),
      description: "Approved rentals",
      color: "text-emerald-300",
    },
    {
      label: "Confirmed revenue",
      value: `Rs ${formatPrice(confirmedRevenue)}`,
      description: "From confirmed bookings",
      color: "text-blue-300",
    },
  ];

  const filters: { label: string; value: StatusFilter }[] = [
    { label: "All", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Confirmed", value: "confirmed" },
    { label: "Rejected", value: "rejected" },
    { label: "Cancelled", value: "cancelled" },
    { label: "Expired", value: "expired" },
  ];

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#080d19] text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 top-16 h-80 w-80 rounded-full bg-blue-600/10 blur-[120px]" />
        <div className="absolute -right-40 top-56 h-96 w-96 rounded-full bg-orange-500/10 blur-[120px]" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-4 pb-12 pt-4 sm:px-6">
        <header className="sticky top-3 z-50 flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-[#0b1220]/85 px-4 py-3 shadow-2xl shadow-black/20 backdrop-blur-2xl md:flex-row md:items-center md:justify-between">
          <Link href="/" className="flex w-fit items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 to-amber-600 text-lg font-black shadow-lg shadow-orange-500/20">
              R
            </span>
            <span>
              <span className="block text-base font-black tracking-tight">
                RentFlow
              </span>
              <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                Business control panel
              </span>
            </span>
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/admin/vehicles"
              className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-2.5 text-xs font-bold text-slate-300 transition hover:border-orange-400/30 hover:text-orange-300"
            >
              Manage vehicles
            </Link>
            <AuthStatus />
          </div>
        </header>

        <section className="mt-9">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-400">
            ● Owner dashboard
          </p>
          <h1 className="mt-3 text-4xl font-black tracking-tight">
            Booking <span className="text-orange-400">management.</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-7 text-slate-400">
            Review customer requests, manage rental approvals and
            monitor confirmed bookings from one place.
          </p>
        </section>

        <section className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <article
              key={stat.label}
              className="rounded-3xl border border-white/[0.07] bg-[#111a2b]/80 p-5 shadow-xl shadow-black/10 backdrop-blur-xl transition hover:-translate-y-1 hover:border-white/15"
            >
              <p className="text-xs font-bold text-slate-400">
                {stat.label}
              </p>
              <p
                className={`mt-3 break-words text-3xl font-black tracking-tight ${stat.color}`}
              >
                {stat.value}
              </p>
              <p className="mt-2 text-[11px] text-slate-500">
                {stat.description}
              </p>
            </article>
          ))}
        </section>

        <section className="mt-8 rounded-3xl border border-white/[0.07] bg-[#111a2b]/80 p-4 shadow-xl shadow-black/10 backdrop-blur-xl sm:p-5">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              {filters.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setFilter(item.value)}
                  className={`rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                    filter === item.value
                      ? "border border-orange-400/20 bg-orange-400/10 text-orange-300"
                      : "border border-white/[0.06] bg-white/[0.03] text-slate-400 hover:text-white"
                  }`}
                >
                  {item.label}
                  {item.value === "pending" && (
                    <span className="ml-2 rounded-md bg-amber-400/15 px-1.5 py-0.5 text-[10px] text-amber-300">
                      {pendingCount}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:max-w-sm">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search car, customer or phone..."
                className="w-full rounded-2xl border border-white/[0.08] bg-[#080f1d] px-4 py-3.5 pr-16 text-sm text-white outline-none transition placeholder:text-slate-600 hover:border-white/15 focus:border-orange-400/60 focus:ring-4 focus:ring-orange-500/10"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500 hover:text-white"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <p className="mt-4 border-t border-white/[0.06] pt-4 text-xs text-slate-500">
            Showing{" "}
            <span className="font-bold text-white">
              {filteredBookings.length}
            </span>{" "}
            of{" "}
            <span className="font-bold text-white">
              {bookings.length}
            </span>{" "}
            bookings
          </p>
        </section>

        {success && (
          <div
            role="status"
            className="mt-5 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.08] px-5 py-4 text-sm font-bold text-emerald-300"
          >
            ✓ {success}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-red-400/20 bg-red-400/[0.08] px-5 py-4 text-sm text-red-200"
          >
            <p className="font-semibold">{error}</p>
            <Link
              href="/login"
              className="mt-2 inline-block font-black text-orange-300 underline decoration-orange-400/50 underline-offset-4 hover:text-orange-200"
            >
              Go to login
            </Link>
          </div>
        )}

        {isLoading && (
          <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-96 animate-pulse rounded-3xl border border-white/[0.06] bg-[#111a2b] p-5"
              >
                <div className="h-5 w-2/3 rounded bg-white/[0.08]" />
                <div className="mt-6 h-24 rounded-xl bg-white/[0.05]" />
                <div className="mt-5 h-20 rounded-xl bg-white/[0.05]" />
              </div>
            ))}
          </div>
        )}

        {!isLoading && !error && filteredBookings.length === 0 && (
          <div className="mt-7 rounded-3xl border border-dashed border-white/15 bg-[#111a2b]/60 px-6 py-16 text-center">
            <h2 className="text-xl font-black">
              {search || filter !== "all"
                ? "No matching bookings"
                : "No bookings yet"}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {search || filter !== "all"
                ? "Try another search term or status filter."
                : "Customer booking requests will appear here."}
            </p>
          </div>
        )}

        {!isLoading && !error && filteredBookings.length > 0 && (
          <section className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredBookings.map((booking) => (
              <article
                key={booking.id}
                className="overflow-hidden rounded-3xl border border-white/[0.07] bg-[#111a2b] shadow-xl shadow-black/10 transition hover:-translate-y-1 hover:border-white/15"
              >
                <div className="border-b border-white/[0.06] p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-orange-400/15 bg-orange-400/10 text-lg font-black text-orange-300">
                        {booking.vehicleName.charAt(0)}
                      </span>
                      <div className="min-w-0">
                        <h2 className="truncate text-base font-black">
                          {booking.vehicleName}
                        </h2>
                        <p className="mt-1 truncate text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          {booking.registrationNumber}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-1.5 text-[10px] font-black capitalize ${statusClass(
                        booking.status,
                      )}`}
                    >
                      {booking.status}
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <div className="rounded-2xl border border-white/[0.05] bg-white/[0.025] p-4">
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">
                      Customer information
                    </p>
                    <p className="mt-3 text-sm font-black">
                      {booking.customer?.name ?? "Unknown customer"}
                    </p>
                    <p className="mt-2 break-all text-xs text-slate-400">
                      {booking.customer?.phone ?? "-"}
                    </p>
                    <p className="mt-1 break-all text-xs text-slate-400">
                      {booking.customer?.email ?? "-"}
                    </p>
                  </div>

                  <div className="mt-5">
                    <p className="mb-4 text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">
                      Rental schedule
                    </p>

                    <div className="relative space-y-5">
                      <div className="absolute bottom-4 left-[5px] top-3 w-px bg-gradient-to-b from-orange-400/70 to-emerald-400/70" />

                      <div className="relative flex items-start gap-3">
                        <span className="mt-1 h-3 w-3 shrink-0 rounded-full border-2 border-[#111a2b] bg-orange-400" />
                        <div>
                          <p className="text-[9px] font-black uppercase tracking-widest text-orange-400">
                            Pickup
                          </p>
                          <p className="mt-1 text-xs font-bold text-slate-200">
                            {formatDate(booking.pickupAt)}
                          </p>
                        </div>
                      </div>

                      <div className="relative flex items-start gap-3">
                        <span className="mt-1 h-3 w-3 shrink-0 rounded-full border-2 border-[#111a2b] bg-emerald-400" />
                        <div>
                          <p className="text-[9px] font-black uppercase tracking-widest text-emerald-400">
                            Return
                          </p>
                          <p className="mt-1 text-xs font-bold text-slate-200">
                            {formatDate(booking.returnAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-2">
                    <div className="rounded-xl border border-white/[0.05] bg-white/[0.025] p-3 text-center">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                        Days
                      </p>
                      <p className="mt-1.5 text-base font-black">
                        {booking.rentalDays}
                      </p>
                    </div>

                    <div className="rounded-xl border border-orange-400/10 bg-orange-400/[0.04] p-3 text-center">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                        Rent
                      </p>
                      <p className="mt-1.5 break-all text-xs font-black text-orange-300">
                        Rs {formatPrice(booking.rentalAmount)}
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/[0.05] bg-white/[0.025] p-3 text-center">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                        Deposit
                      </p>
                      <p className="mt-1.5 break-all text-xs font-black text-slate-200">
                        Rs {formatPrice(booking.securityDeposit)}
                      </p>
                    </div>
                  </div>

                  {booking.customerNote && (
                    <div className="mt-4 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3.5">
                      <p className="text-[9px] font-black uppercase tracking-wider text-slate-500">
                        Customer note
                      </p>
                      <p className="mt-2 text-xs leading-5 text-slate-300">
                        {booking.customerNote}
                      </p>
                    </div>
                  )}

                  {booking.status === "pending" ? (
                    <div className="mt-5 border-t border-white/[0.06] pt-4">
                      <p className="mb-3 text-[9px] font-black uppercase tracking-[0.18em] text-slate-500">
                        Booking decision
                      </p>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={Boolean(updatingId)}
                          onClick={() =>
                            handleStatus(booking.id, "confirmed")
                          }
                          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-3 py-3 text-xs font-black text-white transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {updatingId === booking.id ? (
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          ) : (
                            "✓"
                          )}
                          {updatingId === booking.id
                            ? "Updating..."
                            : "Confirm"}
                        </button>

                        <button
                          type="button"
                          disabled={Boolean(updatingId)}
                          onClick={() =>
                            handleStatus(booking.id, "rejected")
                          }
                          className="flex items-center justify-center gap-2 rounded-xl border border-red-400/20 bg-red-400/[0.07] px-3 py-3 text-xs font-black text-red-300 transition hover:-translate-y-0.5 hover:bg-red-400/15 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {updatingId === booking.id ? (
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-red-300/30 border-t-red-300" />
                          ) : (
                            "×"
                          )}
                          {updatingId === booking.id
                            ? "Updating..."
                            : "Reject"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-5 border-t border-white/[0.06] pt-4 text-xs font-semibold capitalize text-slate-500">
                      This booking is {booking.status}.
                    </p>
                  )}
                </div>
              </article>
            ))}
          </section>
        )}

        <footer className="mt-14 border-t border-white/[0.06] py-6 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-600">
          RentFlow Business Management
        </footer>
      </div>
    </main>
  );
}