// RentFlow vehicle controller
// Kaam: Cars ki list aur ek car ki tafseel API se bhejna

// Express ke Request/Response types, taake TypeScript ghalti pakre
import type { Request, Response } from "express";

// ID sahi shape ki hai ya nahi, ye check karne ke liye
import { isValidObjectId } from "mongoose";

// Kal wala vehicle model, database se cars isi se parhenge
import { VehicleModel } from "./vehicle.model.js";

// Saari available cars ki list bhejo
export async function getVehicles(
  _req: Request,
  res: Response,
): Promise<void> {
  try {
    // Sirf available cars lo, sasti car pehle aaye is liye rent se sort karo
    const vehicles = await VehicleModel.find({ status: "available" })
      .sort({ dailyRate: 1 })
      .lean();

    // 200 matlab request kamyab, sath total count bhi bhejo
    res.status(200).json({
      success: true,
      count: vehicles.length,
      data: vehicles,
    });
  } catch (error) {
    // Asal error sirf server par dikhao, user ko simple message do
    console.error("Cars list lane me error:", error);
    res.status(500).json({
      success: false,
      message: "Cars load nahi ho sakin, dobara try karo",
    });
  }
}

// Ek car ki tafseel bhejo, ID address me aayegi
export async function getVehicleById(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    // Address wali ID nikalo, maslan /vehicles/abc123
    const id = String(req.params.id);

    // ID ki shape hi ghalat ho to database tak jane ki zaroorat nahi
    if (!isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Car ki ID ghalat hai",
      });
      return;
    }

    // Database me is ID wali car dhoondo
    const vehicle = await VehicleModel.findById(id).lean();

    // Car na mile, ya available na ho, dono surat me 404
    if (!vehicle || vehicle.status !== "available") {
      res.status(404).json({
        success: false,
        message: "Car nahi mili",
      });
      return;
    }

    // Car mil gayi, tafseel bhej do
    res.status(200).json({
      success: true,
      data: vehicle,
    });
  } catch (error) {
    console.error("Car lane me error:", error);
    res.status(500).json({
      success: false,
      message: "Car load nahi ho saki, dobara try karo",
    });
  }
}