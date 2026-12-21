// RentFlow demo owner script
// Kaam: demo business ke liye owner account banana ya update karna

import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "../config/database.js";
import { BranchModel } from "../modules/branches/branch.model.js";
import { BusinessModel } from "../modules/businesses/business.model.js";
import { UserModel } from "../modules/users/user.model.js";

// Owner banane ka asal kaam
async function createDemoOwner() {
  // Password sirf .env se lena hai, code me nahi likhna
  const ownerPassword = process.env.DEMO_OWNER_PASSWORD;

  if (!ownerPassword || ownerPassword.length < 8) {
    throw new Error(
      "DEMO_OWNER_PASSWORD must be set in apps/api/.env and be at least 8 characters",
    );
  }

  await connectDatabase();

  // Pehle demo business aur branch dhoondna hai
  const business = await BusinessModel.findOne({ slug: "rentflow-demo" });
  const branch = business
    ? await BranchModel.findOne({
        businessId: business._id,
        code: "LHR-MAIN",
      })
    : null;

  if (!business || !branch) {
    throw new Error("Demo business or branch not found. Run the seed first.");
  }

  // Password ko hash karke save karna hai
  const passwordHash = await bcrypt.hash(ownerPassword, 12);

  // Owner pehle se ho to update, na ho to naya create
  await UserModel.findOneAndUpdate(
    { email: "owner@rentflow.local" },
    {
      $set: {
        name: "Demo Business Owner",
        email: "owner@rentflow.local",
        phone: "03000000001",
        passwordHash,
        role: "business_owner",
        businessId: business._id,
        branchId: branch._id,
        status: "active",
      },
    },
    {
      upsert: true,
      returnDocument: "after",
      runValidators: true,
    },
  );

  console.log("Demo owner ready: owner@rentflow.local");
}

// Script chalana aur akhir me database band karna
createDemoOwner()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });