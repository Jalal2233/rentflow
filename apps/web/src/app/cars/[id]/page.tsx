// Compact premium dark car detail page
// Kaam: car gallery, details aur booking form dikhana

import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AuthStatus from "@/components/auth/AuthStatus";
import BookingForm from "@/components/bookings/BookingForm";
import { getVehicleImageUrl } from "@/lib/vehicle-api";
import type { Vehicle } from "@/types/vehicle";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

type VehicleResponse = {
  success: boolean;
  message?: string;
  data?: Vehicle;
};

async function getVehicle(id: string) {
  try {
    const response = await fetch(
      `${API_URL}/api/v1/vehicles/${encodeURIComponent(id)}`,
      { cache: "no-store" },
    );

    if (response.status === 404) return null;
    if (!response.ok) return undefined;

    const result = (await response.json()) as VehicleResponse;
    return result.success ? result.data : undefined;
  } catch {
    return undefined;
  }
}

function CarDetailLoading() {
  return (
    <div className="space-y-6">
      <div className="h-16 animate-pulse rounded-2xl bg-white/[0.05]" />
      <div className="grid gap-6 lg:grid-cols-[1.12fr_0.88fr]">
        <div className="h-[30rem] animate-pulse rounded-[2rem] bg-white/[0.05]" />
        <div className="h-[30rem] animate-pulse rounded-[2rem] bg-white/[0.05]" />
      </div>
    </div>
  );
}

async function CarDetailSection({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const vehicle = await getVehicle(id);

  if (vehicle === null) notFound();

  if (!vehicle) {
    return (
      <div className="mx-auto mt-16 max-w-xl rounded-[2rem] border border-red-400/20 bg-red-500/[0.07] p-8 text-center">
        <h1 className="text-2xl font-black tracking-tight">
          Could not load this car
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Please make sure the backend server is running and refresh
          the page.
        </p>
        <Link
          href="/#fleet"
          className="mt-6 inline-flex rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-orange-400"
        >
          Back to cars
        </Link>
      </div>
    );
  }

  const imageUrls = (vehicle.images ?? [])
    .map((image) => getVehicleImageUrl(image))
    .filter((image): image is string => Boolean(image));

  const coverImage = imageUrls[0] ?? null;
  const isAvailable = vehicle.status === "available";

  const specifications = [
    ["Registration", vehicle.registrationNumber],
    ["Category", vehicle.category],
    ["Seats", `${vehicle.seats} seats`],
    ["Transmission", vehicle.transmission],
    ["Fuel type", vehicle.fuelType],
    ["Model year", vehicle.year.toString()],
  ];

  return (
    <>
      <header className="sticky top-3 z-50 flex flex-col gap-4 rounded-2xl border border-white/[0.09] bg-[#090d19]/85 px-5 py-3 shadow-2xl shadow-black/30 backdrop-blur-2xl md:flex-row md:items-center md:justify-between">
        <Link href="/" className="flex w-fit items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 to-amber-600 text-xl font-black text-white shadow-lg shadow-orange-500/20">
            R
          </span>
          <span>
            <span className="block text-lg font-black tracking-tight">
              RentFlow
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              Premium car rentals
            </span>
          </span>
        </Link>

        <AuthStatus />
      </header>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-orange-400">
            Vehicle collection
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Home / Available cars /{" "}
            <span className="text-slate-300">Vehicle details</span>
          </p>
        </div>

        <Link
          href="/#fleet"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-bold text-slate-300 transition hover:border-orange-400/30 hover:bg-orange-500/10 hover:text-orange-300"
        >
          ← Back to available cars
        </Link>
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.12fr_0.88fr]">
        <section className="min-w-0 overflow-hidden rounded-[2rem] border border-white/[0.09] bg-[#0b1020]/90 shadow-2xl shadow-black/30">
          <div className="group relative h-[20rem] overflow-hidden sm:h-[24rem]">
            {coverImage ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={coverImage}
                  alt={vehicle.name}
                  className="h-full w-full object-cover transition duration-1000 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070b15] via-[#070b15]/15 to-black/20" />
              </>
            ) : (
              <div className="relative flex h-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#111a30] via-[#152541] to-[#3a2119]">
                <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full border border-white/[0.07]" />
                <div className="absolute -bottom-28 -right-16 h-80 w-80 rounded-full border border-orange-400/20" />
                <div className="relative text-center">
                  <p className="text-7xl font-black tracking-tighter text-white/90">
                    {vehicle.brand.slice(0, 2).toUpperCase()}
                  </p>
                  <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400">
                    Owner photos coming soon
                  </p>
                </div>
              </div>
            )}

            <div className="absolute left-5 top-5 flex flex-wrap gap-2">
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[10px] font-black uppercase tracking-wider backdrop-blur-xl ${
                  isAvailable
                    ? "border-emerald-400/20 bg-emerald-500/15 text-emerald-300"
                    : "border-amber-400/20 bg-amber-500/15 text-amber-300"
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {vehicle.status}
              </span>

              <span className="rounded-full border border-white/15 bg-black/35 px-3.5 py-2 text-[10px] font-bold capitalize tracking-wide text-white backdrop-blur-xl">
                {vehicle.category}
              </span>
            </div>

            <div className="absolute bottom-0 left-0 right-0 flex flex-col gap-4 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-7">
              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-300">
                  {vehicle.brand} {vehicle.model}
                </p>
                <h1 className="mt-2 text-3xl font-black leading-tight tracking-tight sm:text-4xl">
                  {vehicle.name}
                </h1>
                <p className="mt-2 text-sm font-medium capitalize text-slate-300">
                  {vehicle.year} · {vehicle.seats} seats ·{" "}
                  {vehicle.transmission} · {vehicle.fuelType}
                </p>
              </div>

              <div className="w-fit shrink-0 rounded-2xl border border-white/15 bg-black/45 px-5 py-3 backdrop-blur-xl">
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-400">
                  Starting from
                </p>
                <p className="mt-1 text-2xl font-black tracking-tight">
                  Rs {vehicle.dailyRate.toLocaleString("en-PK")}
                </p>
                <p className="text-[10px] font-medium text-slate-400">
                  Per day
                </p>
              </div>
            </div>
          </div>

          {imageUrls.length > 1 && (
            <div className="border-b border-white/[0.07] p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                  Vehicle gallery
                </h2>
                <span className="text-[10px] font-semibold text-slate-500">
                  {imageUrls.length} photos
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {imageUrls.map((imageUrl, index) => (
                  <div
                    key={`${imageUrl}-${index}`}
                    className="group overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.03]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imageUrl}
                      alt={`${vehicle.name} photo ${index + 1}`}
                      className="h-24 w-full object-cover transition duration-700 group-hover:scale-110 sm:h-28"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="p-5 sm:p-7">
            <p className="text-[10px] font-black uppercase tracking-[0.25em] text-orange-400">
              Overview
            </p>
            <h2 className="mt-1.5 text-xl font-black tracking-tight">
              Vehicle specifications
            </h2>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {specifications.map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-white/[0.07] bg-[#080d19] p-4 transition hover:-translate-y-1 hover:border-orange-400/25"
                >
                  <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-500">
                    {label}
                  </p>
                  <p className="mt-2 break-words text-sm font-bold capitalize text-slate-100">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            {vehicle.features?.length > 0 && (
              <div className="mt-7">
                <h3 className="text-sm font-black">Included features</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {vehicle.features.map((feature, index) => (
                    <span
                      key={`${feature}-${index}`}
                      className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.035] px-3.5 py-2 text-xs font-semibold text-slate-300"
                    >
                      <span className="text-orange-400">✓</span>
                      {feature}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-7 rounded-2xl border border-orange-400/20 bg-gradient-to-br from-orange-500/[0.10] to-amber-500/[0.03] p-5">
              <h3 className="text-sm font-black text-orange-200">
                Before you book
              </h3>
              <p className="mt-3 text-xs leading-6 text-slate-300">
                Security deposit is{" "}
                <span className="font-bold text-white">
                  Rs {vehicle.securityDeposit.toLocaleString("en-PK")}
                </span>
                . Fuel level will be noted at pickup and should be
                returned at the same level. Final confirmation is given
                by the rental business.
              </p>
            </div>
          </div>
        </section>

        <aside className="min-w-0 lg:sticky lg:top-24">
          <p className="mb-3 px-1 text-[10px] font-bold uppercase tracking-[0.22em] text-slate-400">
            ● Reserve your vehicle
          </p>

          {isAvailable ? (
            <BookingForm
              vehicleId={vehicle._id}
              vehicleName={vehicle.name}
              dailyRate={vehicle.dailyRate}
              securityDeposit={vehicle.securityDeposit}
            />
          ) : (
            <div className="rounded-[1.75rem] border border-amber-400/20 bg-amber-500/[0.07] p-6 text-center">
              <h2 className="text-lg font-black text-amber-200">
                This vehicle is not available
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Please choose another vehicle from the available fleet.
              </p>
              <Link
                href="/#fleet"
                className="mt-5 inline-flex rounded-xl bg-orange-500 px-5 py-3 text-sm font-black text-white transition hover:bg-orange-400"
              >
                View available cars →
              </Link>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}

export default function CarDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#060914] text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-blue-600/[0.12] blur-[120px]" />
        <div className="absolute -right-40 top-64 h-[28rem] w-[28rem] rounded-full bg-orange-500/[0.12] blur-[130px]" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-4 pb-12 pt-4 sm:px-6">
        <Suspense fallback={<CarDetailLoading />}>
          <CarDetailSection params={params} />
        </Suspense>
      </div>
    </main>
  );
}