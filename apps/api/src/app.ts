// cors: frontend ko backend se baat karne ki ijazat dene wala package
import cors from "cors";

// Auth ke routes import karo
import authRoutes from "./modules/auth/auth.routes.js";

// Cars ke routes import karo
import vehicleRoutes from "./modules/vehicles/vehicle.routes.js";

// express: backend server banane wala main framework
import express from "express";

// Cookies parhne ke liye
import cookieParser from "cookie-parser";

import bookingRoutes from "./modules/bookings/booking.routes.js";

import path from "node:path";
import { vehicleUploadFolder } from "./middleware/upload.middleware.js";

// Express app banao. Saare routes aur settings isi par lageinge
const app = express();

// CORS setting: sirf hamari frontend website backend ko call kar sakti hai
// process.env.CORS_ORIGIN ka matlab hai .env file se value lo
// Agar .env me value na ho to ?? ke baad wali default value use karo
app.use(
  cors({
    origin: process.env.CORS_ORIGIN ?? "http://localhost:3000",

    // credentials true ka matlab: cookies bhi bhejni hain
    // Login system me JWT cookie ke liye ye zaroori hoga
    credentials: true,
  })
);

// Frontend jo data JSON format me bheje, usay parhne ke qabil banao
// Maslan booking form ka data isi se req.body me aayega
app.use(express.json());

// Aane wali cookies ko req.cookies me rakho
app.use(cookieParser());

// Upload hui car images ko website par show karo
app.use(
  "/uploads",
  express.static(path.dirname(vehicleUploadFolder)),
);

// Health check route: ye sirf ye batata hai ke backend zinda hai
// Browser me http://localhost:5000/api/v1/health khol kar test hoga
// _req ka matlab: request ka data yahan use nahi ho raha
// res ka matlab: jo jawab hum wapas bhejeinge

app.get("/api/v1/health", (_req, res) => {
  // 200 ka matlab hai: sab theek hai, request kamyab hui
  res.status(200).json({
    success: true,
    service: "rentflow-api",
    status: "ok",

    // Jawab ke sath current time bhi bhejo
    // Is se pata chalta hai jawab fresh hai, purana cache nahi
    timestamp: new Date().toISOString(),
  });
});

// Cars wale saare addresses /api/v1/vehicles se shuru honge
app.use("/api/v1/vehicles", vehicleRoutes);
// Auth wale saare addresses /api/v1/auth se shuru honge
app.use("/api/v1/auth", authRoutes);

app.use("/api/v1/bookings", bookingRoutes);

// App ko dusri files me use karne ke liye bahar bhejo
// server.ts isi app ko chalayega
export default app;