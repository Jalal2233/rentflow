// Admin dashboard ka vehicle card
// Kaam: car image, price, details aur edit button dikhana

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getVehicleImageUrl } from "@/lib/vehicle-api";
import type { Vehicle } from "@/types/vehicle";

type AdminVehicleCardProps = {
  vehicle: Vehicle;
  onEdit: (vehicle: Vehicle) => void;
};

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

export default function AdminVehicleCard({
  vehicle,
  onEdit,
}: AdminVehicleCardProps) {
  const imageUrl = getVehicleImageUrl(vehicle.images?.[0]);

  const specifications = [
    [vehicle.transmission, "Transmission"],
    [vehicle.fuelType, "Fuel type"],
    [`${vehicle.seats} seats`, "Capacity"],
  ];

  return (
    <Card className="group gap-0 overflow-hidden rounded-[1.75rem] border-white/7 bg-[#111a2b] p-0 text-white shadow-xl shadow-black/10 transition duration-500 hover:-translate-y-1.5 hover:border-white/15">
      {/* Vehicle image */}
      <div className="relative h-52 overflow-hidden bg-[#080f1d]">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={vehicle.name}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center bg-linear-to-br from-slate-900 via-blue-950 to-orange-950">
            <span className="text-5xl font-black tracking-widest text-orange-400">
              {vehicle.brand.slice(0, 2).toUpperCase()}
            </span>
            <span className="mt-3 text-xs font-semibold uppercase tracking-widest text-slate-400">
              No photo uploaded
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-linear-to-t from-[#080d19] via-transparent to-black/20" />

        <Badge
          variant="outline"
          className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-wider backdrop-blur-xl ${statusStyles[vehicle.status]}`}
        >
          {vehicle.status}
        </Badge>

        {vehicle.images?.length > 0 && (
          <Badge
            variant="outline"
            className="absolute right-4 top-4 rounded-full border-white/10 bg-black/50 px-3 py-1.5 text-[10px] font-bold text-white backdrop-blur-xl"
          >
            {vehicle.images.length}{" "}
            {vehicle.images.length === 1 ? "photo" : "photos"}
          </Badge>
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

      {/* Vehicle details */}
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
          {specifications.map(([value, label]) => (
            <div
              key={label}
              className="rounded-xl border border-white/5 bg-white/2.5 px-2 py-3 text-center"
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

        <div className="mt-4 flex items-center justify-between border-t border-white/6 pt-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Security deposit
            </p>
            <p className="mt-1 text-sm font-black text-slate-200">
              Rs {formatPrice(vehicle.securityDeposit)}
            </p>
          </div>

          <Badge
            variant="outline"
            className="rounded-lg border-transparent bg-white/4 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400"
          >
            {vehicle.category}
          </Badge>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => onEdit(vehicle)}
          className="mt-5 h-auto w-full rounded-xl border-orange-400/20 bg-orange-400/8 py-3.5 text-xs font-black text-orange-300 hover:border-orange-400/40 hover:bg-orange-500 hover:text-white"
        >
          Edit vehicle details
        </Button>
      </div>
    </Card>
  );
}