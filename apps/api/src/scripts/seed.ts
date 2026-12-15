// RentFlow seed script
// Kaam: Dummy business, branch aur cars database me dalna

// .env file ki settings sab se pehle load karo
import "dotenv/config";

// Database band karne ke liye mongoose import karo
import mongoose from "mongoose";

// Database connect karne wala function import karo
import { connectDatabase } from "../config/database.js";

// Teeno models import karo jin me data dalna hai
import { BusinessModel } from "../modules/businesses/business.model.js";
import { BranchModel } from "../modules/branches/branch.model.js";
import { VehicleModel } from "../modules/vehicles/vehicle.model.js";

// Dummy cars ki list, asal business aane par ye badal jayengi
const dummyVehicles = [
  {
    name: "Suzuki Alto VXL",
    brand: "Suzuki",
    model: "Alto",
    year: 2023,
    registrationNumber: "LEA-1001",
    category: "economy",
    transmission: "automatic",
    fuelType: "petrol",
    seats: 4,
    dailyRate: 4500,
    securityDeposit: 20000,
    mileageLimitPerDay: 200,
    extraKmRate: 25,
    images: [],
    features: ["AC", "Power Steering"],
    status: "available",
  },
  {
    name: "Suzuki Cultus VXL",
    brand: "Suzuki",
    model: "Cultus",
    year: 2022,
    registrationNumber: "LEA-1002",
    category: "economy",
    transmission: "manual",
    fuelType: "petrol",
    seats: 5,
    dailyRate: 5500,
    securityDeposit: 25000,
    mileageLimitPerDay: 200,
    extraKmRate: 30,
    images: [],
    features: ["AC", "Bluetooth"],
    status: "available",
  },
  {
    name: "Toyota Corolla GLi",
    brand: "Toyota",
    model: "Corolla",
    year: 2023,
    registrationNumber: "LEA-1003",
    category: "sedan",
    transmission: "automatic",
    fuelType: "petrol",
    seats: 5,
    dailyRate: 9000,
    securityDeposit: 50000,
    mileageLimitPerDay: 250,
    extraKmRate: 45,
    images: [],
    features: ["AC", "Cruise Control", "Reverse Camera"],
    status: "available",
  },
  {
    name: "Honda Civic RS",
    brand: "Honda",
    model: "Civic",
    year: 2024,
    registrationNumber: "LEA-1004",
    category: "sedan",
    transmission: "automatic",
    fuelType: "petrol",
    seats: 5,
    dailyRate: 14000,
    securityDeposit: 80000,
    mileageLimitPerDay: 250,
    extraKmRate: 60,
    images: [],
    features: ["AC", "Sunroof", "Leather Seats"],
    status: "available",
  },
  {
    name: "Toyota Fortuner Sigma",
    brand: "Toyota",
    model: "Fortuner",
    year: 2023,
    registrationNumber: "LEA-1005",
    category: "suv",
    transmission: "automatic",
    fuelType: "diesel",
    seats: 7,
    dailyRate: 25000,
    securityDeposit: 150000,
    mileageLimitPerDay: 300,
    extraKmRate: 90,
    images: [],
    features: ["AC", "4x4", "7 Seats"],
    status: "available",
  },
  {
    name: "Toyota Hiace Grand Cabin",
    brand: "Toyota",
    model: "Hiace",
    year: 2022,
    registrationNumber: "LEA-1006",
    category: "van",
    transmission: "manual",
    fuelType: "diesel",
    seats: 12,
    dailyRate: 18000,
    securityDeposit: 100000,
    mileageLimitPerDay: 300,
    extraKmRate: 70,
    images: [],
    features: ["AC", "12 Seats", "Extra Luggage Space"],
    status: "available",
  },
] as const;

// Seed chalane wala main function
async function seedDatabase(): Promise<void> {
  // Pehle database se connect karo
  await connectDatabase();

  // Dummy business banao, pehle se ho to usi ko update karo
  const business = await BusinessModel.findOneAndUpdate(
    { slug: "rentflow-demo" },
    {
      name: "RentFlow Demo Rentals",
      slug: "rentflow-demo",
      email: "demo@rentflow.local",
      phone: "0300-0000000",
      city: "Lahore",
      status: "active",
    },
    { upsert: true, returnDocument: "after" },
  );

  // Dummy branch banao, pehle se ho to usi ko update karo
  const branch = await BranchModel.findOneAndUpdate(
    { businessId: business._id, code: "LHR-MAIN" },
    {
      businessId: business._id,
      name: "Lahore Main Branch",
      code: "LHR-MAIN",
      city: "Lahore",
      address: "Main Boulevard, Gulberg, Lahore",
      phone: "0300-0000000",
      status: "active",
    },
    { upsert: true, returnDocument: "after" },
  );

  // Har dummy car ko number plate se pehchan kar save/update karo
  for (const vehicle of dummyVehicles) {
    await VehicleModel.findOneAndUpdate(
      { registrationNumber: vehicle.registrationNumber },
      {
        ...vehicle,
        businessId: business._id,
        branchId: branch._id,
      },
      { upsert: true, returnDocument: "after" },
    );
  }

  // Database me kul cars gin kar batao
  const totalVehicles = await VehicleModel.countDocuments({
    businessId: business._id,
  });

  // Seed complete hone ka message print karo
  console.log(`Seed complete: 1 business, 1 branch, ${totalVehicles} vehicles`);
}

// Seed chalao, aakhir me database connection band kar do
seedDatabase()
  .catch((error: unknown) => {
    console.error("Seed fail ho gaya:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });