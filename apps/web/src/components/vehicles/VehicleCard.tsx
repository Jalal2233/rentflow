// Premium luxury vehicle card
// Kaam: homepage par car ki image, details aur booking button dikhana

import Link from "next/link";
import { getVehicleImageUrl } from "@/lib/vehicle-api";
import type { Vehicle } from "@/types/vehicle";

type VehicleCardProps = {
  vehicle: Vehicle;
};

const statusStyles = {
  available:
    "border-emerald-300/20 bg-[#071a13]/85 text-emerald-300",
  maintenance:
    "border-amber-300/20 bg-[#1d1607]/85 text-amber-300",
  inactive:
    "border-red-300/20 bg-[#1d0a0a]/85 text-red-300",
};

export default function VehicleCard({ vehicle }: VehicleCardProps) {
  const coverImage = vehicle.images?.[0]
    ? getVehicleImageUrl(vehicle.images[0])
    : null;

  const isAvailable = vehicle.status === "available";

  return (
    <article className="group relative h-full overflow-hidden rounded-[24px] border border-white/[0.09] bg-[#101319] shadow-xl shadow-black/20 transition duration-500 hover:-translate-y-1.5 hover:border-orange-400/35 hover:shadow-2xl hover:shadow-orange-500/[0.08]">
      {/* Car image */}
      <div className="relative h-48 overflow-hidden">
        {coverImage ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverImage}
              alt={vehicle.name}
              loading="lazy"
              className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101319] via-black/5 to-black/20" />
          </>
        ) : (
          <div className="relative flex h-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#171d29] via-[#111827] to-[#392113]">
            <div className="absolute -left-10 top-8 h-32 w-32 rounded-full border border-white/[0.08]" />
            <div className="absolute -right-8 bottom-4 h-40 w-40 rounded-full border border-orange-400/20" />

            <div className="relative text-center">
              <p className="text-5xl font-black tracking-tight text-white/90">
                {vehicle.brand.slice(0, 2).toUpperCase()}
              </p>
              <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.2em] text-slate-400">
                Photo coming soon
              </p>
            </div>
          </div>
        )}

        {/* Asal vehicle status */}
        <span
          className={`absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider shadow-lg backdrop-blur-xl ${statusStyles[vehicle.status]}`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          {vehicle.status}
        </span>

        <span className="absolute right-4 top-4 rounded-full border border-white/15 bg-black/45 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-xl">
          {vehicle.category}
        </span>

        {/* Daily rent */}
        <div className="absolute bottom-4 left-4 rounded-2xl border border-white/15 bg-black/55 px-4 py-2.5 text-white shadow-xl backdrop-blur-xl">
          <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-300">
            Starting from
          </p>
          <p className="mt-0.5 text-xl font-black tracking-tight">
            Rs {vehicle.dailyRate.toLocaleString("en-PK")}
            <span className="ml-1 text-xs font-medium text-slate-300">
              / day
            </span>
          </p>
        </div>
      </div>

      {/* Car details */}
      <div className="space-y-4 p-5">
        <div>
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-lg font-bold leading-snug tracking-tight text-white transition group-hover:text-orange-200">
              {vehicle.name}
            </h3>

            <span className="shrink-0 rounded-lg border border-orange-400/15 bg-orange-500/[0.08] px-3 py-1.5 text-xs font-bold text-orange-300">
              {vehicle.year}
            </span>
          </div>

          <p className="mt-2 text-xs font-medium capitalize tracking-wide text-slate-400">
            {vehicle.brand} {vehicle.model}
            <span className="mx-1.5 text-slate-600">·</span>
            {vehicle.registrationNumber}
          </p>
        </div>

        {/* Specifications */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { value: vehicle.seats.toString(), label: "Seats" },
            { value: vehicle.transmission, label: "Gear" },
            { value: vehicle.fuelType, label: "Fuel" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-white/[0.06] bg-white/[0.025] px-2 py-3 text-center transition group-hover:bg-white/[0.05]"
            >
              <p className="truncate text-sm font-bold capitalize text-white">
                {item.value}
              </p>
              <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.15em] text-slate-500">
                {item.label}
              </p>
            </div>
          ))}
        </div>

        {/* Features */}
        {vehicle.features?.length > 0 && (
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
              Key features
            </p>

            <div className="flex flex-wrap gap-2">
              {vehicle.features.slice(0, 3).map((feature, index) => (
                <span
                  key={`${feature}-${index}`}
                  className="rounded-full border border-white/[0.08] bg-white/[0.035] px-3 py-1.5 text-[10px] font-semibold text-slate-300"
                >
                  {feature}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Deposit aur booking */}
        <div className="flex items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
          <div className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-500">
              Security deposit
            </p>
            <p className="mt-1 text-base font-black tracking-tight text-white">
              Rs {vehicle.securityDeposit.toLocaleString("en-PK")}
            </p>
          </div>

          {isAvailable ? (
            <Link
              href={`/cars/${vehicle._id}`}
              aria-label={`View details and book ${vehicle.name}`}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-3 text-sm font-black text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-orange-500/30 active:scale-95"
            >
              Book now →
            </Link>
          ) : (
            <span className="shrink-0 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-bold text-slate-400">
              Not available
            </span>
          )}
        </div>
      </div>
    </article>
  );
}