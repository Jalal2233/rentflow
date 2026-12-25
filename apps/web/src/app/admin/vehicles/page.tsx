"use client";

// Admin vehicles page
// Kaam: owner ki tamam cars professional dashboard me dikhana

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminVehicleCard from "@/components/admin/AdminVehicleCard";
import StatCard from "@/components/admin/StatCard";
import VehicleFilters, {
  type VehicleSortOption,
  type VehicleStatusFilter,
} from "@/components/admin/VehicleFilters";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import VehicleForm from "@/components/vehicles/VehicleForm";
import { getBusinessVehicles } from "@/lib/vehicle-api";
import type { Vehicle } from "@/types/vehicle";

export default function AdminVehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<VehicleStatusFilter>("all");
  const [sort, setSort] = useState<VehicleSortOption>("default");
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
      colorClass: "text-orange-300",
    },
    {
      label: "Available",
      value: stats.available,
      description: "Ready for booking",
      colorClass: "text-emerald-300",
    },
    {
      label: "Maintenance",
      value: stats.maintenance,
      description: "Temporarily unavailable",
      colorClass: "text-amber-300",
    },
    {
      label: "Inactive",
      value: stats.inactive,
      description: "Hidden from customers",
      colorClass: "text-slate-300",
    },
  ];

  const hasActiveFilters = Boolean(search) || statusFilter !== "all";

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#080d19] text-white">
      <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-blue-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-32 top-64 h-96 w-96 rounded-full bg-orange-500/10 blur-[120px]" />

      <div className="relative mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-8">
        <AdminHeader subtitle="Fleet management" />

        {/* Page heading */}
        <Card className="relative mt-6 overflow-hidden rounded-[2rem] border-white/10 bg-[#101a2d] bg-linear-to-br from-[#172238] via-[#101a2d] to-[#0c1424] p-6 text-white shadow-2xl shadow-black/20 sm:p-8">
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
              <Button
                asChild
                variant="outline"
                className="h-auto rounded-xl border-white/10 bg-white/5 px-5 py-3.5 text-sm font-bold text-slate-200 hover:-translate-y-0.5 hover:bg-white/10 hover:text-white"
              >
                <Link href="/admin/bookings">Admin bookings</Link>
              </Button>

              <Button
                type="button"
                onClick={startAdding}
                className="h-auto rounded-xl bg-linear-to-r from-orange-500 to-amber-500 px-6 py-3.5 text-sm font-black text-white shadow-lg shadow-orange-500/20 hover:-translate-y-0.5 hover:bg-orange-500"
              >
                + Add new vehicle
              </Button>
            </div>
          </div>
        </Card>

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
            <StatCard
              key={stat.label}
              {...stat}
              percentage={
                stats.total ? (stat.value / stats.total) * 100 : 0
              }
            />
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

              <Button
                type="button"
                variant="outline"
                onClick={closeForm}
                className="h-auto rounded-xl border-white/10 bg-white/5 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-white/10 hover:text-white"
              >
                Close form
              </Button>
            </div>

            <VehicleForm
              key={editingVehicle?._id ?? "new-vehicle"}
              vehicle={editingVehicle}
              onSaved={handleSaved}
              onCancel={closeForm}
            />
          </section>
        )}

        <VehicleFilters
          search={search}
          statusFilter={statusFilter}
          sort={sort}
          visibleCount={visibleVehicles.length}
          totalCount={vehicles.length}
          onSearchChange={setSearch}
          onStatusFilterChange={setStatusFilter}
          onSortChange={setSort}
        />

        {/* Loading */}
        {loading && (
          <section className="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <Card
                key={item}
                className="h-96 animate-pulse rounded-3xl border-white/6 bg-[#111a2b] p-5"
              >
                <div className="h-48 rounded-2xl bg-white/6" />
                <div className="mt-5 h-5 w-2/3 rounded bg-white/8" />
                <div className="mt-3 h-3 w-1/2 rounded bg-white/6" />
              </Card>
            ))}
          </section>
        )}

        {/* Error */}
        {!loading && error && (
          <Card className="mt-7 rounded-3xl border-red-400/20 bg-[#1d1018] p-8 text-center text-white">
            <h2 className="text-2xl font-black">
              Could not load your fleet
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-400">
              {error}
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button
                type="button"
                onClick={() => {
                  setLoading(true);
                  loadVehicles();
                }}
                className="h-auto rounded-xl bg-orange-500 px-6 py-3 text-sm font-black text-white hover:bg-orange-400"
              >
                Try again
              </Button>

              <Button
                asChild
                variant="outline"
                className="h-auto rounded-xl border-white/10 bg-transparent px-6 py-3 text-sm font-bold text-slate-300 hover:bg-white/5 hover:text-white"
              >
                <Link href="/login">Login</Link>
              </Button>
            </div>
          </Card>
        )}

        {/* Empty */}
        {!loading && !error && visibleVehicles.length === 0 && (
          <Card className="mt-7 rounded-3xl border-dashed border-white/15 bg-[#111a2b] px-6 py-16 text-center text-white">
            <h2 className="text-2xl font-black">
              {hasActiveFilters
                ? "No matching vehicles"
                : "Your fleet starts here"}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {hasActiveFilters
                ? "Try changing your search or filters."
                : "Add your first vehicle and start managing your rental inventory."}
            </p>

            {hasActiveFilters ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                }}
                className="mt-6 h-auto rounded-xl border-white/10 bg-transparent px-6 py-3 text-sm font-bold text-slate-300 hover:bg-white/5 hover:text-white"
              >
                Clear filters
              </Button>
            ) : (
              <Button
                type="button"
                onClick={startAdding}
                className="mt-6 h-auto rounded-xl bg-linear-to-r from-orange-500 to-amber-500 px-6 py-3 text-sm font-black text-white shadow-lg shadow-orange-500/20 hover:-translate-y-0.5 hover:bg-orange-500"
              >
                + Add your first vehicle
              </Button>
            )}
          </Card>
        )}

        {/* Vehicle cards */}
        {!loading && !error && visibleVehicles.length > 0 && (
          <section className="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleVehicles.map((vehicle) => (
              <AdminVehicleCard
                key={vehicle._id}
                vehicle={vehicle}
                onEdit={startEditing}
              />
            ))}
          </section>
        )}

        <footer className="mt-14 border-t border-white/6 py-6 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-600">
          RentFlow Fleet Management
        </footer>
      </div>
    </main>
  );
}