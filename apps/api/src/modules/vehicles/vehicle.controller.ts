// RentFlow vehicle controller
// Kaam: customer ko cars dikhana aur owner ko apni cars manage karna

import { unlink } from "node:fs/promises";
import path from "node:path";
import type { Request, Response } from "express";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import type { AuthenticatedRequest } from "../../middleware/auth.middleware.js";
import { vehicleUploadFolder } from "../../middleware/upload.middleware.js";
import { BranchModel } from "../branches/branch.model.js";
import { VehicleModel } from "./vehicle.model.js";

// Customer ko sirf available cars ki list do
export async function getVehicles(_req: Request, res: Response) {
  try {
    const vehicles = await VehicleModel.find({ status: "available" })
      .sort({ dailyRate: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: vehicles.length,
      data: vehicles,
    });
  } catch (error) {
    console.error("Get vehicles error:", error);

    return res.status(500).json({
      success: false,
      message: "Cars load nahi ho sakin",
    });
  }
}

// Customer ko ek available car ki detail do
export async function getVehicleById(req: Request, res: Response) {
  try {
    const vehicleId = req.params.id;

    if (!vehicleId || !isValidObjectId(vehicleId)) {
      return res.status(400).json({
        success: false,
        message: "Car ki ID ghalat hai",
      });
    }

    const vehicle = await VehicleModel.findOne({
      _id: vehicleId,
      status: "available",
    }).lean();

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Car nahi mili",
      });
    }

    return res.status(200).json({
      success: true,
      data: vehicle,
    });
  } catch (error) {
    console.error("Get vehicle error:", error);

    return res.status(500).json({
      success: false,
      message: "Car load nahi ho saki",
    });
  }
}

// Owner ya staff kis business aur branch ki cars manage kar sakta hai
function getVehicleScope(req: AuthenticatedRequest) {
  if (!req.user?.businessId) {
    return null;
  }

  const scope: { businessId: string; branchId?: string } = {
    businessId: req.user.businessId,
  };

  // Branch manager sirf apni branch ki cars manage karega
  if (req.user.role === "branch_manager") {
    if (!req.user.branchId) {
      return null;
    }

    scope.branchId = req.user.branchId;
  }

  return scope;
}

// Upload hui images ko public path me badlo
function getUploadedImagePaths(req: AuthenticatedRequest) {
  const files = (req.files as Express.Multer.File[] | undefined) ?? [];

  return files.map((file) => `/uploads/vehicles/${file.filename}`);
}

// Agar car save na ho to upload hui images delete kar do
async function deleteUploadedImages(req: AuthenticatedRequest) {
  const files = (req.files as Express.Multer.File[] | undefined) ?? [];

  await Promise.all(
    files.map(async (file) => {
      try {
        await unlink(file.path);
      } catch {
        // File pehle se delete hai to koi masla nahi
      }
    }),
  );
}

// Purani car images delete karo jab nayi images aa jayen
async function deleteOldImages(images: string[]) {
  await Promise.all(
    images.map(async (image) => {
      try {
        await unlink(path.join(vehicleUploadFolder, path.basename(image)));
      } catch {
        // Purani image file na mile to update rokna nahi hai
      }
    }),
  );
}

// Car form ke common rules
const vehicleFields = {
  branchId: z.string().trim().optional(),
  name: z.string().trim().min(2, "Car name is required"),
  brand: z.string().trim().min(2, "Brand is required"),
  model: z.string().trim().min(1, "Model is required"),
  year: z.coerce.number().int().min(2000).max(2100),
  registrationNumber: z
    .string()
    .trim()
    .min(3, "Registration number is required")
    .transform((value) => value.toUpperCase()),
  category: z.enum(["economy", "sedan", "suv", "luxury", "van"]),
  transmission: z.enum(["manual", "automatic"]),
  fuelType: z.enum(["petrol", "diesel", "hybrid", "electric"]),
  seats: z.coerce.number().int().min(2).max(15),
  dailyRate: z.coerce.number().positive("Daily rate must be greater than 0"),
  securityDeposit: z.coerce.number().min(0),
  features: z
    .string()
    .optional()
    .transform((value) =>
      value
        ? value
            .split(",")
            .map((feature) => feature.trim())
            .filter(Boolean)
        : [],
    ),
  status: z.enum(["available", "maintenance", "inactive"]).optional(),
};

// Nayi car ke liye tamam zaroori fields
const createVehicleSchema = z.object(vehicleFields);

// Edit me owner jitne fields bheje, sirf wohi update hon
const updateVehicleSchema = z.object(vehicleFields).partial();

// Branch check karo ke woh isi business ki hai
async function getValidBranchId(
  req: AuthenticatedRequest,
  requestedBranchId?: string,
) {
  const businessId = req.user?.businessId;
  const branchId = requestedBranchId || req.user?.branchId;

  if (!businessId || !branchId || !isValidObjectId(branchId)) {
    return null;
  }

  // Branch manager apni branch change nahi kar sakta
  if (
    req.user?.role === "branch_manager" &&
    branchId !== req.user.branchId
  ) {
    return null;
  }

  const branch = await BranchModel.findOne({
    _id: branchId,
    businessId,
    status: "active",
  }).lean();

  return branch ? branchId : null;
}

// Owner ko apni business ki tamam cars do
export async function getBusinessVehicles(
  req: AuthenticatedRequest,
  res: Response,
) {
  try {
    const scope = getVehicleScope(req);

    if (!scope) {
      return res.status(403).json({
        success: false,
        message: "Your account is not linked to a business",
      });
    }

    const vehicles = await VehicleModel.find(scope)
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: vehicles.length,
      data: vehicles,
    });
  } catch (error) {
    console.error("Get business vehicles error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not load vehicles. Please try again.",
    });
  }
}

// Owner nayi car images ke sath add karega
export async function createBusinessVehicle(
  req: AuthenticatedRequest,
  res: Response,
) {
  try {
    const scope = getVehicleScope(req);

    if (!scope) {
      await deleteUploadedImages(req);
      return res.status(403).json({
        success: false,
        message: "Your account is not linked to a business",
      });
    }

    const parsed = createVehicleSchema.safeParse(req.body);

    if (!parsed.success) {
      await deleteUploadedImages(req);
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message ?? "Invalid vehicle data",
      });
    }

    const images = getUploadedImagePaths(req);

    if (images.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please upload at least one car image",
      });
    }

    const branchId = await getValidBranchId(req, parsed.data.branchId);

    if (!branchId) {
      await deleteUploadedImages(req);
      return res.status(400).json({
        success: false,
        message: "Please select a valid branch",
      });
    }

    const existingVehicle = await VehicleModel.findOne({
      registrationNumber: parsed.data.registrationNumber,
    }).lean();

    if (existingVehicle) {
      await deleteUploadedImages(req);
      return res.status(409).json({
        success: false,
        message: "A car with this registration number already exists",
      });
    }

    const vehicle = await VehicleModel.create({
      ...parsed.data,
      businessId: scope.businessId,
      branchId,
      images,
      status: parsed.data.status ?? "available",
    });

    return res.status(201).json({
      success: true,
      message: "Car added successfully",
      data: vehicle,
    });
  } catch (error) {
    await deleteUploadedImages(req);
    console.error("Create vehicle error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not add car. Please try again.",
    });
  }
}

// Owner apni car edit karega, status change bhi yahin se hoga
export async function updateBusinessVehicle(
  req: AuthenticatedRequest,
  res: Response,
) {
  try {
    const scope = getVehicleScope(req);
    const vehicleId = req.params.id;

    if (!scope) {
      await deleteUploadedImages(req);
      return res.status(403).json({
        success: false,
        message: "Your account is not linked to a business",
      });
    }

    if (!vehicleId || !isValidObjectId(vehicleId)) {
      await deleteUploadedImages(req);
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle",
      });
    }

    const parsed = updateVehicleSchema.safeParse(req.body);

    if (!parsed.success) {
      await deleteUploadedImages(req);
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message ?? "Invalid vehicle data",
      });
    }

    const existingVehicle = await VehicleModel.findOne({
      _id: vehicleId,
      ...scope,
    }).lean();

    if (!existingVehicle) {
      await deleteUploadedImages(req);
      return res.status(404).json({
        success: false,
        message: "Car not found",
      });
    }

    let branchId = existingVehicle.branchId.toString();

    if (parsed.data.branchId) {
      const validBranchId = await getValidBranchId(
        req,
        parsed.data.branchId,
      );

      if (!validBranchId) {
        await deleteUploadedImages(req);
        return res.status(400).json({
          success: false,
          message: "Please select a valid branch",
        });
      }

      branchId = validBranchId;
    }

    if (parsed.data.registrationNumber) {
      const duplicateVehicle = await VehicleModel.findOne({
        registrationNumber: parsed.data.registrationNumber,
        _id: { $ne: vehicleId },
      }).lean();

      if (duplicateVehicle) {
        await deleteUploadedImages(req);
        return res.status(409).json({
          success: false,
          message: "A car with this registration number already exists",
        });
      }
    }

    const newImages = getUploadedImagePaths(req);

    const updatedVehicle = await VehicleModel.findOneAndUpdate(
      {
        _id: vehicleId,
        ...scope,
      },
      {
        ...parsed.data,
        branchId,
        ...(newImages.length > 0 ? { images: newImages } : {}),
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    ).lean();

    if (!updatedVehicle) {
      await deleteUploadedImages(req);
      return res.status(404).json({
        success: false,
        message: "Car not found",
      });
    }

    // Nayi images save ho gayi hain, ab purani delete kar do
    if (newImages.length > 0) {
      await deleteOldImages(existingVehicle.images);
    }

    return res.status(200).json({
      success: true,
      message: "Car updated successfully",
      data: updatedVehicle,
    });
  } catch (error) {
    await deleteUploadedImages(req);
    console.error("Update vehicle error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not update car. Please try again.",
    });
  }
}