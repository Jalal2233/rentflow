// RentFlow upload middleware
// Kaam: owner ki car images ko safely receive aur save karna

import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import multer from "multer";

// Car images backend ke uploads folder me save hongi
export const vehicleUploadFolder = path.resolve(
  __dirname,
  "../../uploads/vehicles",
);

// Agar folder mojood nahi hai to bana do
mkdirSync(vehicleUploadFolder, { recursive: true });

// Sirf ye image types allowed hain
const imageExtensions: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

// Multer ko batao image kahan aur kis naam se save karni hai
const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, vehicleUploadFolder);
  },

  filename: (_req, file, callback) => {
    // Har image ka unique naam banao taake purani image overwrite na ho
    const extension = imageExtensions[file.mimetype] ?? ".jpg";
    callback(null, `${randomUUID()}${extension}`);
  },
});

// Upload ke rules: type, size aur total images
export const uploadVehicleImages = multer({
  storage,

  limits: {
    // Ek image zyada se zyada 5 MB
    fileSize: 5 * 1024 * 1024,

    // Ek request me zyada se zyada 8 images
    files: 8,
  },

  fileFilter: (_req, file, callback) => {
    // Image ke ilawa koi file accept mat karo
    if (!imageExtensions[file.mimetype]) {
      callback(new Error("Only JPG, PNG or WebP images are allowed"));
      return;
    }

    callback(null, true);
  },
}).array("images", 8);