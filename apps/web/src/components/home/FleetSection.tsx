// Homepage ka available cars section
// Kaam: backend se cars lena aur VehicleCard se dikhana

import { Suspense } from "react";
import VehicleCard from "@/components/vehicles/VehicleCard";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { Vehicle } from "@/types/vehicle";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

type VehiclesResponse = {
  success: boolean;
  count: number;
  data: Vehicle[];
};

// Backend se fresh available cars lena
async function getVehicles(): Promise<Vehicle[] | null> {
  try {
    const response = await fetch(`${API_URL}/api/v1/vehicles`, {
      cache: "no-store",
    });

    if (!response.ok) return null;

    const result = (await response.json()) as VehiclesResponse;
    return result.data;
  } catch {
    return null;
  }
}

// Cars load hote waqt skeleton cards
function VehiclesLoading() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((item) => (
        <Card
          key={item}
          className="overflow-hidden rounded-3xl border-white/10 bg-[#10131a] p-0"
        >
          <div className="h-44 animate-pulse bg-white/7" />
          <div className="space-y-3 p-5">
            <div className="h-5 w-2/3 animate-pulse rounded-full bg-white/10" />
            <div className="h-4 w-1/2 animate-pulse rounded-full bg-white/7" />
            <div className="h-10 animate-pulse rounded-xl bg-white/7" />
          </div>
        </Card>
      ))}
    </div>
  );
}

// Backend se aane wali cars
async function VehiclesGrid() {
  const vehicles = await getVehicles();

  if (vehicles === null) {
    return (
      <Card className="rounded-3xl border-red-400/20 bg-[#2a1115] p-6 text-red-200">
        <p className="font-bold">Unable to load vehicles</p>
        <p className="mt-2 text-sm text-red-200/70">
          Please start the backend server and refresh the page.
        </p>
      </Card>
    );
  }

  if (vehicles.length === 0) {
    return (
      <Card className="rounded-3xl border-white/10 bg-[#10131a] px-6 py-14 text-center text-white">
        <h3 className="text-xl font-bold">No vehicles available</h3>
        <p className="mt-2 text-sm text-slate-400">
          Our fleet is being updated. Please check again soon.
        </p>
      </Card>
    );
  }

  return (
    <>
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-orange-400">
            Our collection
          </p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
            Find your perfect <span className="text-orange-400">ride.</span>
          </h2>
          <p className="mt-2 max-w-lg text-sm leading-6 text-slate-400">
            Explore available vehicles and compare clear rental details.
          </p>
        </div>

        <Badge
          variant="outline"
          className="w-fit rounded-full border-emerald-400/20 bg-emerald-400/7 px-4 py-2 text-xs font-semibold text-emerald-300"
        >
          {vehicles.length} vehicles available
        </Badge>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {vehicles.map((vehicle, index) => (
          <div
            key={vehicle._id}
            className="rentflow-reveal min-w-0"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <VehicleCard vehicle={vehicle} />
          </div>
        ))}
      </div>
    </>
  );
}

export default function FleetSection() {
  return (
    <section id="fleet" className="scroll-mt-28 py-16">
      <Suspense fallback={<VehiclesLoading />}>
        <VehiclesGrid />
      </Suspense>
    </section>
  );
}