// RentFlow car detail page
// Kaam: Ek car ki detail aur booking form dikhana

import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AuthStatus from "@/components/auth/AuthStatus";
import BookingForm from "@/components/bookings/BookingForm";
import type { Vehicle } from "@/types/vehicle";

// Backend ka address public hai, secret nahi
const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

type VehicleResponse = {
  success: boolean;
  message?: string;
  data?: Vehicle;
};

// Backend se ek car ki detail lana
async function getVehicle(id: string) {
  try {
    const response = await fetch(`${API_URL}/api/v1/vehicles/${id}`, {
      cache: "no-store",
    });

    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      return undefined;
    }

    const result = (await response.json()) as VehicleResponse;
    return result.success ? result.data : undefined;
  } catch {
    return undefined;
  }
}

// Car data wala hissa alag hai taake Suspense me chal sakay
async function CarDetailSection({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const vehicle = await getVehicle(id);

  // Car na mile to Next.js ka not found page
  if (vehicle === null) {
    notFound();
  }

  // Backend band ho to saaf English message
  if (!vehicle) {
    return (
      <div>
        <p className="rounded-lg bg-red-50 p-4 text-red-700">
          Could not load this car. Please make sure the backend server is
          running and refresh the page.
        </p>
        <Link href="/" className="mt-4 inline-block font-semibold underline">
          Back to cars
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/" className="text-sm font-semibold underline">
            Back to cars
          </Link>
          <h1 className="mt-3 text-3xl font-bold text-gray-900">
            {vehicle.name}
          </h1>
          <p className="mt-1 text-gray-600">
            {vehicle.year} · {vehicle.category} · {vehicle.seats} seats ·{" "}
            {vehicle.transmission} · {vehicle.fuelType}
          </p>
        </div>

        <AuthStatus />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex h-56 items-center justify-center rounded-xl bg-gray-100 text-7xl font-bold text-gray-400">
            {vehicle.brand.charAt(0)}
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-gray-500">Registration</dt>
              <dd className="font-semibold">{vehicle.registrationNumber}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Daily rate</dt>
              <dd className="font-semibold">
                Rs {vehicle.dailyRate.toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500">Security deposit</dt>
              <dd className="font-semibold">
                Rs {vehicle.securityDeposit.toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500">Mileage limit</dt>
              <dd className="font-semibold">
                {vehicle.mileageLimitPerDay} km/day
              </dd>
            </div>
          </dl>

          {vehicle.features.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {vehicle.features.map((feature) => (
                <span
                  key={feature}
                  className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700"
                >
                  {feature}
                </span>
              ))}
            </div>
          )}
        </section>

        <BookingForm
          vehicleId={vehicle._id}
          vehicleName={vehicle.name}
          dailyRate={vehicle.dailyRate}
          securityDeposit={vehicle.securityDeposit}
        />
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
    <main className="mx-auto max-w-6xl px-4 py-10">
      {/* Data load hotay waqt loading message */}
      <Suspense fallback={<p className="text-gray-600">Loading car...</p>}>
        <CarDetailSection params={params} />
      </Suspense>
    </main>
  );
}