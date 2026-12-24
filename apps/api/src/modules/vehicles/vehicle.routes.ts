// RentFlow vehicle routes
// Kaam: car API addresses ko controller se jorna

import {
  Router,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import multer from "multer";
import {
  requireAuth,
  requireRole,
} from "../../middleware/auth.middleware.js";
import { uploadVehicleImages } from "../../middleware/upload.middleware.js";
import {
  createBusinessVehicle,
  getBusinessVehicles,
  getVehicleById,
  getVehicles,
  updateBusinessVehicle,
} from "./vehicle.controller.js";

const vehicleRoutes = Router();

// Sirf ye roles cars manage kar sakte hain
const vehicleManagerRoles = [
  "business_owner",
  "branch_manager",
  "fleet_manager",
];

// Image upload ka error customer-friendly English me do
function handleVehicleImages(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  uploadVehicleImages(req, res, (error) => {
    if (!error) {
      next();
      return;
    }

    let message = "Could not upload car images";

    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        message = "Each car image must be 5 MB or smaller";
      } else if (
        error.code === "LIMIT_FILE_COUNT" ||
        error.code === "LIMIT_UNEXPECTED_FILE"
      ) {
        message = "You can upload a maximum of 8 car images";
      }
    } else if (error instanceof Error) {
      message = error.message;
    }

    return res.status(400).json({
      success: false,
      message,
    });
  });
}

// Customer ke liye available cars
vehicleRoutes.get("/", getVehicles);

// Owner ke liye apni business ki tamam cars
vehicleRoutes.get(
  "/business",
  requireAuth,
  requireRole(...vehicleManagerRoles),
  getBusinessVehicles,
);

// Owner nayi car images ke sath add karega
vehicleRoutes.post(
  "/business",
  requireAuth,
  requireRole(...vehicleManagerRoles),
  handleVehicleImages,
  createBusinessVehicle,
);

// Owner apni car edit ya status change karega
vehicleRoutes.patch(
  "/business/:id",
  requireAuth,
  requireRole(...vehicleManagerRoles),
  handleVehicleImages,
  updateBusinessVehicle,
);

// Customer ke liye ek car ki detail
vehicleRoutes.get("/:id", getVehicleById);

export default vehicleRoutes;