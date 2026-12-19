// RentFlow homepage
// Kaam: Backend API se cars la kar cards me dikhana

import { Suspense } from "react";
import VehicleCard from "@/components/vehicles/VehicleCard";
import AuthStatus from "@/components/auth/AuthStatus";
import type { Vehicle } from "@/types/vehicle";

// Backend ka address, env se aaye to wo, warna localhost
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

// API jawab ki shape
type VehiclesResponse = {
  success: boolean;
  count: number;
  data: Vehicle[];
};

// Cars lane wala function, error aaye to null
async function getVehicles(): Promise<Vehicle[] | null> {
  try {
    const response = await fetch(`${API_URL}/api/v1/vehicles`, {
      // Har dafa fresh data lao, purana cache nahi
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const result = (await response.json()) as VehiclesResponse;
    return result.data;
  } catch {
    // Backend band ho to yahan aayega
    return null;
  }
}

// Cars wala hissa alag component me, taake Suspense me lapeta ja sake
async function VehiclesSection() {
  const vehicles = await getVehicles();

  // Backend band ho to error message
  if (vehicles === null) {
    return (
      <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
        Cars load nahi ho sakin. Backend server chala kar page refresh karo.
      </p>
    );
  }

  // Cars na hon to ye message
  if (vehicles.length === 0) {
    return (
      <p className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-zinc-600">
        Abhi koi car available nahi hai.
      </p>
    );
  }

  // Cars ki grid, har car ka ek card
  return (
    <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {vehicles.map((vehicle) => (
        <VehicleCard key={vehicle._id} vehicle={vehicle} />
      ))}
    </section>
  );
}

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10">
      {/* Page ka title, ye foran dikhega */}
     <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
  <div>
    <h1 className="text-3xl font-bold text-zinc-900">RentFlow</h1>
    <p className="mt-1 text-zinc-600">
      Rent a car with ease and confidence.
    </p>
  </div>

  {/* Login halat aur logout button */}
  <AuthStatus />
</header>

      {/* Data aane tak loading, phir cars */}
      <Suspense
        fallback={
          <p className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-zinc-600">
            Cars load ho rahi hain...
          </p>
        }
      >
        <VehiclesSection />
      </Suspense>
    </main>
  );
}