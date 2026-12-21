// RentFlow vehicle card
// Kaam: Ek car ki information card me dikhana

import Link from "next/link";
import type { Vehicle } from "@/types/vehicle";

// Props matlab bahar se aane wala data
type VehicleCardProps = {
  vehicle: Vehicle;
};

export default function VehicleCard({ vehicle }: VehicleCardProps) {
  return (
    // Poora card, halki border aur gol konay
    <article className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
      {/* Photo ki jagah, abhi cars ki photos nahi hain */}
      <div className="flex h-40 items-center justify-center bg-zinc-100 text-4xl font-bold text-zinc-400">
        {vehicle.brand.charAt(0)}
      </div>

      <div className="space-y-3 p-5">
        {/* Car ka naam aur category */}
        <div>
          <h3 className="text-lg font-semibold text-zinc-900">
            {vehicle.name}
          </h3>
          <p className="text-sm capitalize text-zinc-500">
            {vehicle.category} · {vehicle.year}
          </p>
        </div>

        {/* Seats, gear aur fuel ki maloomat */}
        <p className="text-sm text-zinc-600">
          {vehicle.seats} Seats ·{" "}
          <span className="capitalize">{vehicle.transmission}</span> ·{" "}
          <span className="capitalize">{vehicle.fuelType}</span>
        </p>

        {/* Features ki chhoti list */}
        <div className="flex flex-wrap gap-2">
          {vehicle.features.map((feature) => (
            <span
              key={feature}
              className="rounded-full bg-zinc-100 px-3 py-1 text-xs text-zinc-700"
            >
              {feature}
            </span>
          ))}
        </div>

        {/* Rent aur deposit */}
        <div className="flex items-end justify-between border-t border-zinc-100 pt-3">
          <p className="text-zinc-900">
            <span className="text-xl font-bold">
              Rs {vehicle.dailyRate.toLocaleString("en-PK")}
            </span>
            <span className="text-sm text-zinc-500"> / day</span>
          </p>
          <p className="text-xs text-zinc-500">
            Deposit Rs {vehicle.securityDeposit.toLocaleString("en-PK")}
          </p>
        </div>

        {/* Car detail aur booking form ka link */}
        <Link
          href={`/cars/${vehicle._id}`}
          className="block rounded-lg bg-zinc-900 px-4 py-2 text-center font-semibold text-white"
        >
          Book now
        </Link>
      </div>
    </article>
  );
}