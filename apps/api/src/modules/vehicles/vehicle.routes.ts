// RentFlow vehicle routes
// Kaam: Cars ke API addresses ko controller se jorna

// Router: routes ka chhota group banane ke liye
import { Router } from "express";

// Dono controller functions import karo
import { getVehicleById, getVehicles } from "./vehicle.controller.js";

// Cars ke routes ka group banao
const vehicleRoutes = Router();

// GET /api/v1/vehicles -> saari cars ki list
vehicleRoutes.get("/", getVehicles);

// GET /api/v1/vehicles/:id -> ek car, :id ki jagah asal ID aayegi
vehicleRoutes.get("/:id", getVehicleById);

// Routes ko app.ts me lagane ke liye bahar bhejo
export default vehicleRoutes;