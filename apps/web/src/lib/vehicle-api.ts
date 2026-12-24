// Vehicle API functions
// Kaam: owner ki cars backend se lana, add karna aur edit karna

import type { Vehicle } from "@/types/vehicle";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

type VehicleListResponse = {
  success: boolean;
  count: number;
  data: Vehicle[];
};

type VehicleResponse = {
  success: boolean;
  message: string;
  data: Vehicle;
};

// Backend se aayi image path ko pura image link banana
export function getVehicleImageUrl(imagePath?: string) {
  if (!imagePath) {
    return null;
  }

  if (imagePath.startsWith("http")) {
    return imagePath;
  }

  return `http://localhost:5000${imagePath}`;
}

// Owner ki tamam cars lana
export async function getBusinessVehicles() {
  const response = await fetch(`${API_URL}/vehicles/business`, {
    credentials: "include",
    cache: "no-store",
  });

  const result = (await response.json()) as VehicleListResponse & {
    message?: string;
  };

  if (!response.ok) {
    throw new Error(result.message ?? "Could not load vehicles");
  }

  return result.data;
}

// Nayi car images ke sath add karna
export async function createBusinessVehicle(formData: FormData) {
  const response = await fetch(`${API_URL}/vehicles/business`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  const result = (await response.json()) as VehicleResponse;

  if (!response.ok) {
    throw new Error(result.message ?? "Could not add the car");
  }

  return result.data;
}

// Mojooda car edit karna
export async function updateBusinessVehicle(
  vehicleId: string,
  formData: FormData,
) {
  const response = await fetch(`${API_URL}/vehicles/business/${vehicleId}`, {
    method: "PATCH",
    credentials: "include",
    body: formData,
  });

  const result = (await response.json()) as VehicleResponse;

  if (!response.ok) {
    throw new Error(result.message ?? "Could not update the car");
  }

  return result.data;
}