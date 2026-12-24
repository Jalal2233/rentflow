"use client";

// Admin vehicles page
// Kaam: owner ki tamam cars professional dashboard me dikhana

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import AuthStatus from "@/components/auth/AuthStatus";
import VehicleForm from "@/components/vehicles/VehicleForm";
import {
  getBusinessVehicles,
  getVehicleImageUrl,
} from "@/lib/vehicle-api";
import type { Vehicle } from "@/types/vehicle";

type StatusFilter = "all" | Vehicle["status"];
type SortOption = "default" | "price-low" | "price-high" | "name";

const statusStyles: Record<Vehicle["status"], string> = {
  available:
    "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
  maintenance:
    "border-amber-400/20 bg-amber-400/10 text-amber-300",
  inactive:
    "border-slate-400/20 bg-slate-400/10 text-slate-300",
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-PK").format(price);
}

export default function AdminVehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");
  const [sort, setSort] = useState<SortOption>("default");
  const [showForm, setShowForm] = useState(false);
  const [editingVehicle, setEditingVehicle] =
    useState<Vehicle | null>(null);

 async function loadVehicles() {
  try {
    const data = await getBusinessVehicles();
    setVehicles(data);
    setError("");
  } catch (caughtError) {
    setError(
      caughtError instanceof Error
        ? caughtError.message
        : "Could not load vehicles. Please try again.",
    );
  } finally {
    setLoading(false);
  }
}

useEffect(() => {
  let isActive = true;

  getBusinessVehicles()
    .then((data) => {
      if (isActive) {
        setVehicles(data);
        setError("");
      }
    })
    .catch((caughtError: unknown) => {
      if (isActive) {
        setError(
          caughtError instanceof Error
            ? caughtError.message
            : "Could not load vehicles. Please try again.",
        );
      }
    })
    .finally(() => {
      if (isActive) setLoading(false);
    });

  return () => {
    isActive = false;
  };
}, []);

  const stats = useMemo(
    () => ({
      total: vehicles.length,
      available: vehicles.filter(
        (vehicle) => vehicle.status === "available",
      ).length,
      maintenance: vehicles.filter(
        (vehicle) => vehicle.status === "maintenance",
      ).length,
      inactive: vehicles.filter(
        (vehicle) => vehicle.status === "inactive",
      ).length,
    }),
    [vehicles],
  );

  const visibleVehicles = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = vehicles.filter((vehicle) => {
      const matchesStatus =
        statusFilter === "all" || vehicle.status === statusFilter;

      const matchesSearch =
        !query ||
        vehicle.name.toLowerCase().includes(query) ||
        vehicle.brand.toLowerCase().includes(query) ||
        vehicle.model.toLowerCase().includes(query) ||
        vehicle.registrationNumber.toLowerCase().includes(query);

      return matchesStatus && matchesSearch;
    });

    return [...filtered].sort((first, second) => {
      if (sort === "price-low") {
        return first.dailyRate - second.dailyRate;
      }
      if (sort === "price-high") {
        return second.dailyRate - first.dailyRate;
      }
      if (sort === "name") {
        return first.name.localeCompare(second.name);
      }
      return 0;
    });
  }, [vehicles, search, statusFilter, sort]);

  async function handleSaved() {
    setShowForm(false);
    setEditingVehicle(null);
    setSuccess("Vehicle saved successfully.");
    await loadVehicles();
    window.setTimeout(() => setSuccess(""), 3500);
  }

  function startAdding() {
    setEditingVehicle(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startEditing(vehicle: Vehicle) {
    setEditingVehicle(vehicle);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeForm() {
    setShowForm(false);
    setEditingVehicle(null);
  }

  const statCards = [
    {
      label: "Total vehicles",
      value: stats.total,
      description: "Complete fleet",
      color: "text-orange-300",
    },
    {
      label: "Available",
      value: stats.available,
      description: "Ready for booking",
      color: "text-emerald-300",
    },
    {
      label: "Maintenance",
      value: stats.maintenance,
      description: "Temporarily unavailable",
      color: "text-amber-300",
    },
    {
      label: "Inactive",
      value: stats.inactive,
      description: "Hidden from customers",
      color: "text-slate-300",
    },
  ];

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#080d19] text-white">
      <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-blue-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-32 top-64 h-96 w-96 rounded-full bg-orange-500/10 blur-[120px]" />

      <div className="relative mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-8">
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
                Fleet management
              </span>
            </span>
          </Link>

          <AuthStatus />
        </header>

        {/* Page heading */}
        <section className="relative mt-6 overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#172238] via-[#101a2d] to-[#0c1424] p-6 shadow-2xl shadow-black/20 sm:p-8">
          <div className="pointer-events-none absolute -right-20 -top-32 h-72 w-72 rounded-full bg-orange-500/15 blur-[100px]" />

          <div className="relative flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.3em] text-orange-400">
                ● RentFlow Fleet Management
              </p>
              <h1 className="mt-4 text-4xl font-black tracking-tight">
                Manage your <span className="text-orange-400">fleet.</span>
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-7 text-slate-400">
                Manage inventory, update pricing and keep your rental
                fleet organized in one place.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/admin/bookings"
                className="rounded-xl border border-white/10 bg-white/[0.05] px-5 py-3.5 text-sm font-bold text-slate-200 transition hover:-translate-y-0.5 hover:bg-white/10"
              >
                Admin bookings
              </Link>

              <button
                type="button"
                onClick={startAdding}
                className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3.5 text-sm font-black text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5"
              >
                + Add new vehicle
              </button>
            </div>
          </div>
        </section>

        {success && (
          <div
            role="status"
            className="mt-6 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-5 py-4 text-sm font-semibold text-emerald-300"
          >
            ✓ {success}
          </div>
        )}

        {/* Statistics */}
        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => (
            <article
              key={stat.label}
              className="rounded-3xl border border-white/[0.07] bg-[#111a2b]/80 p-5 shadow-xl shadow-black/10 backdrop-blur-xl transition hover:-translate-y-1 hover:border-white/15"
            >
              <p className="text-sm font-semibold text-slate-400">
                {stat.label}
              </p>
              <p className={`mt-3 text-4xl font-black ${stat.color}`}>
                {stat.value}
              </p>
              <p className="mt-2 text-xs text-slate-500">
                {stat.description}
              </p>
              <div className="mt-5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                <div
                  className="h-full rounded-full bg-orange-400 transition-all duration-700"
                  style={{
                    width: `${
                      stats.total
                        ? (stat.value / stats.total) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </article>
          ))}
        </section>

        {/* Add/edit form */}
        {showForm && (
          <section className="mt-7">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.25em] text-orange-400">
                  Fleet inventory
                </p>
                <h2 className="mt-1 text-xl font-black">
                  {editingVehicle
                    ? "Edit vehicle details"
                    : "Add a new vehicle"}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeForm}
                className="rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2 text-xs font-bold text-slate-300 transition hover:bg-white/10"
              >
                Close form
              </button>
            </div>

            <VehicleForm
              key={editingVehicle?._id ?? "new-vehicle"}
              vehicle={editingVehicle}
              onSaved={handleSaved}
              onCancel={closeForm}
            />
          </section>
        )}

        {/* Search and filters */}
        <section className="mt-8 rounded-3xl border border-white/[0.07] bg-[#111a2b]/80 p-4 shadow-xl shadow-black/10 backdrop-blur-xl sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, brand, model or registration..."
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

            <div className="flex flex-wrap gap-2">
              {(
                ["all", "available", "maintenance", "inactive"] as const
              ).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-xl px-3.5 py-2.5 text-xs font-bold capitalize transition ${
                    statusFilter === status
                      ? "border border-orange-400/20 bg-orange-400/10 text-orange-300"
                      : "border border-white/[0.06] bg-white/[0.03] text-slate-400 hover:text-white"
                  }`}
                >
                  {status === "all" ? "All vehicles" : status}
                </button>
              ))}
            </div>

            <select
              value={sort}
              onChange={(event) =>
                setSort(event.target.value as SortOption)
              }
              className="rounded-xl border border-white/[0.08] bg-[#080f1d] px-4 py-3 text-xs font-bold text-slate-300 outline-none [color-scheme:dark] focus:border-orange-400/50"
            >
              <option value="default">Default order</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="name">Name A-Z</option>
            </select>
          </div>

          <p className="mt-4 border-t border-white/[0.06] pt-4 text-xs text-slate-500">
            Showing{" "}
            <span className="font-bold text-white">
              {visibleVehicles.length}
            </span>{" "}
            of{" "}
            <span className="font-bold text-white">
              {vehicles.length}
            </span>{" "}
            vehicles
          </p>
        </section>

        {/* Loading */}
        {loading && (
          <section className="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-96 animate-pulse rounded-3xl border border-white/[0.06] bg-[#111a2b] p-5"
              >
                <div className="h-48 rounded-2xl bg-white/[0.06]" />
                <div className="mt-5 h-5 w-2/3 rounded bg-white/[0.08]" />
                <div className="mt-3 h-3 w-1/2 rounded bg-white/[0.06]" />
              </div>
            ))}
          </section>
        )}

        {/* Error */}
        {!loading && error && (
          <section className="mt-7 rounded-3xl border border-red-400/20 bg-red-400/[0.06] p-8 text-center">
            <h2 className="text-2xl font-black">
              Could not load your fleet
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-400">
              {error}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  loadVehicles();
                }}
                className="rounded-xl bg-orange-500 px-6 py-3 text-sm font-black text-white transition hover:bg-orange-400"
              >
                Try again
              </button>
              <Link
                href="/login"
                className="rounded-xl border border-white/10 px-6 py-3 text-sm font-bold text-slate-300 transition hover:bg-white/5"
              >
                Login
              </Link>
            </div>
          </section>
        )}

        {/* Empty */}
        {!loading && !error && visibleVehicles.length === 0 && (
          <section className="mt-7 rounded-3xl border border-dashed border-white/15 bg-[#111a2b]/60 px-6 py-16 text-center">
            <h2 className="text-2xl font-black">
              {search || statusFilter !== "all"
                ? "No matching vehicles"
                : "Your fleet starts here"}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {search || statusFilter !== "all"
                ? "Try changing your search or filters."
                : "Add your first vehicle and start managing your rental inventory."}
            </p>

            {search || statusFilter !== "all" ? (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                }}
                className="mt-6 rounded-xl border border-white/10 px-6 py-3 text-sm font-bold text-slate-300 transition hover:bg-white/5"
              >
                Clear filters
              </button>
            ) : (
              <button
                type="button"
                onClick={startAdding}
                className="mt-6 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3 text-sm font-black text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5"
              >
                + Add your first vehicle
              </button>
            )}
          </section>
        )}

        {/* Vehicle cards */}
        {!loading && !error && visibleVehicles.length > 0 && (
          <section className="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleVehicles.map((vehicle) => {
              const imageUrl = getVehicleImageUrl(
                vehicle.images?.[0],
              );

              return (
                <article
                  key={vehicle._id}
                  className="group overflow-hidden rounded-[1.75rem] border border-white/[0.07] bg-[#111a2b] shadow-xl shadow-black/10 transition duration-500 hover:-translate-y-1.5 hover:border-white/15"
                >
                  <div className="relative h-52 overflow-hidden bg-[#080f1d]">
                    {imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={imageUrl}
                        alt={vehicle.name}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-orange-950">
                        <span className="text-5xl font-black tracking-widest text-orange-400">
                          {vehicle.brand.slice(0, 2).toUpperCase()}
                        </span>
                        <span className="mt-3 text-xs font-semibold uppercase tracking-widest text-slate-400">
                          No photo uploaded
                        </span>
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-[#080d19] via-transparent to-black/20" />

                    <span
                      className={`absolute left-4 top-4 rounded-full border px-3 py-1.5 text-[10px] font-black uppercase tracking-wider backdrop-blur-xl ${statusStyles[vehicle.status]}`}
                    >
                      {vehicle.status}
                    </span>

                    {vehicle.images?.length > 0 && (
                      <span className="absolute right-4 top-4 rounded-full border border-white/10 bg-black/50 px-3 py-1.5 text-[10px] font-bold text-white backdrop-blur-xl">
                        {vehicle.images.length}{" "}
                        {vehicle.images.length === 1
                          ? "photo"
                          : "photos"}
                      </span>
                    )}

                    <div className="absolute bottom-4 left-5">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-300">
                        Daily rental rate
                      </p>
                      <p className="mt-1 text-2xl font-black">
                        Rs {formatPrice(vehicle.dailyRate)}
                        <span className="ml-1 text-xs font-medium text-slate-400">
                          / day
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="p-5">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-orange-400">
                      {vehicle.brand} {vehicle.model}
                    </p>
                    <h2 className="mt-1 truncate text-xl font-black">
                      {vehicle.name}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      {vehicle.year} · {vehicle.registrationNumber}
                    </p>

                    <div className="mt-5 grid grid-cols-3 gap-2">
                      {[
                        [vehicle.transmission, "Transmission"],
                        [vehicle.fuelType, "Fuel type"],
                        [`${vehicle.seats} seats`, "Capacity"],
                      ].map(([value, label]) => (
                        <div
                          key={label}
                          className="rounded-xl border border-white/[0.05] bg-white/[0.025] px-2 py-3 text-center"
                        >
                          <p className="truncate text-xs font-bold capitalize text-slate-200">
                            {value}
                          </p>
                          <p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                            {label}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-4">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Security deposit
                        </p>
                        <p className="mt-1 text-sm font-black text-slate-200">
                          Rs {formatPrice(vehicle.securityDeposit)}
                        </p>
                      </div>
                      <span className="rounded-lg bg-white/[0.04] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {vehicle.category}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => startEditing(vehicle)}
                      className="mt-5 w-full rounded-xl border border-orange-400/20 bg-orange-400/[0.08] py-3.5 text-xs font-black text-orange-300 transition hover:border-orange-400/40 hover:bg-orange-500 hover:text-white"
                    >
                      Edit vehicle details
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        <footer className="mt-14 border-t border-white/[0.06] py-6 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-600">
          RentFlow Fleet Management
        </footer>
      </div>
    </main>
  );
}