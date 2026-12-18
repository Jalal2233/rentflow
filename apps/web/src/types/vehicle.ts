// RentFlow vehicle type
// Kaam: API se aane wale car data ki shape batana

export type Vehicle = {
  // Database wali unique ID
  _id: string;
  // Car ka poora naam, masalan Suzuki Alto VXL
  name: string;
  brand: string;
  model: string;
  year: number;
  registrationNumber: string;
  category: "economy" | "sedan" | "suv" | "luxury" | "van";
  transmission: "manual" | "automatic";
  fuelType: "petrol" | "diesel" | "hybrid" | "electric";
  seats: number;
  // Ek din ka rent, rupees me
  dailyRate: number;
  securityDeposit: number;
  mileageLimitPerDay: number;
  extraKmRate: number;
  images: string[];
  features: string[];
  status: "available" | "maintenance" | "inactive";
};