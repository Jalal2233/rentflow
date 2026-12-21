// RentFlow booking controller
// Kaam: Booking banana aur customer ki bookings dikhana

import { randomUUID } from "node:crypto";
import type { Response } from "express";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import type { AuthenticatedRequest } from "../../middleware/auth.middleware.js";
import { VehicleModel } from "../vehicles/vehicle.model.js";
import { BookingModel } from "./booking.model.js";
import { UserModel } from "../users/user.model.js";

// Frontend se sirf ye information qabool hogi
const createBookingSchema = z.object({
  vehicleId: z.string().trim().min(1, "Vehicle is required"),
  pickupAt: z.string().trim().min(1, "Pickup date and time are required"),
  returnAt: z.string().trim().min(1, "Return date and time are required"),
  idempotencyKey: z
    .string()
    .trim()
    .min(8, "Invalid booking request")
    .max(100, "Invalid booking request"),
  customerNote: z
    .string()
    .trim()
    .max(500, "Note must be 500 characters or less")
    .optional(),
});

type BookingDocument = InstanceType<typeof BookingModel>;

// Database booking ko saaf API response me badlo
function formatBooking(booking: BookingDocument) {
  return {
    id: booking._id,
    businessId: booking.businessId,
    branchId: booking.branchId,
    vehicleId: booking.vehicleId,
    vehicleName: booking.vehicleNameSnapshot,
    registrationNumber: booking.registrationNumberSnapshot,
    pickupAt: booking.pickupAt,
    returnAt: booking.returnAt,
    rentalDays: booking.rentalDays,
    dailyRate: booking.dailyRateSnapshot,
    securityDeposit: booking.securityDepositSnapshot,
    rentalAmount: booking.rentalAmount,
    status: booking.status,
    holdExpiresAt: booking.holdExpiresAt,
    customerNote: booking.customerNote,
    createdAt: booking.createdAt,
    updatedAt: booking.updatedAt,
  };
}

// POST /api/v1/bookings
export async function createBooking(
  req: AuthenticatedRequest,
  res: Response,
) {
  const customerId = req.user?.id;

  // Route protected hai, phir bhi customer ID lazmi check karo
  if (!customerId) {
    return res.status(401).json({
      success: false,
      message: "Please log in to continue",
    });
  }

  // Aane wali information ki shape check karo
  const parsed = createBookingSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid booking data",
    });
  }

  const { vehicleId, idempotencyKey, customerNote } = parsed.data;
  const pickupAt = new Date(parsed.data.pickupAt);
  const returnAt = new Date(parsed.data.returnAt);
  const now = new Date();

  // Car ki ID sahi format me honi chahiye
  if (!isValidObjectId(vehicleId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid vehicle",
    });
  }

  // Dates asal dates honi chahiyein
  if (
    Number.isNaN(pickupAt.getTime()) ||
    Number.isNaN(returnAt.getTime())
  ) {
    return res.status(400).json({
      success: false,
      message: "Enter valid pickup and return dates",
    });
  }

  // Pickup guzre hue waqt me nahi ho sakta
  if (pickupAt <= now) {
    return res.status(400).json({
      success: false,
      message: "Pickup time must be in the future",
    });
  }

  // Return pickup ke baad hona chahiye
  if (returnAt <= pickupAt) {
    return res.status(400).json({
      success: false,
      message: "Return time must be after pickup time",
    });
  }

  // Har 24 ghante ek rental day gina jayega
  const rentalDays = Math.ceil(
    (returnAt.getTime() - pickupAt.getTime()) / (24 * 60 * 60 * 1000),
  );

  // Ek booking zyada se zyada 30 din ki hogi
  if (rentalDays > 30) {
    return res.status(400).json({
      success: false,
      message: "A booking can be for a maximum of 30 days",
    });
  }

  try {
    // Double-click ya retry par wahi purani booking wapas do
    const existingBooking = await BookingModel.findOne({
      customerId,
      idempotencyKey,
    });

    if (existingBooking) {
      const sameRequest =
        existingBooking.vehicleId.toString() === vehicleId &&
        existingBooking.pickupAt.getTime() === pickupAt.getTime() &&
        existingBooking.returnAt.getTime() === returnAt.getTime();

      if (!sameRequest) {
        return res.status(409).json({
          success: false,
          message: "This booking request was already used",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Booking already created",
        data: formatBooking(existingBooking),
      });
    }

    // Car available hai ya nahi, backend check karega
    const vehicle = await VehicleModel.findOne({
      _id: vehicleId,
      status: "available",
    });

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Car not found or not available",
      });
    }

    // Is request ke liye alag lock token banao
    const lockToken = randomUUID();
    const lockExpiresAt = new Date(now.getTime() + 15 * 1000);

    // Sirf ek request ko car ka lock milega
    const lockedVehicle = await VehicleModel.findOneAndUpdate(
      {
        _id: vehicleId,
        status: "available",
        $or: [
          { bookingLockExpiresAt: null },
          { bookingLockExpiresAt: { $lt: now } },
          { bookingLockToken: null },
        ],
      },
      {
        $set: {
          bookingLockToken: lockToken,
          bookingLockExpiresAt: lockExpiresAt,
        },
      },
      { returnDocument: "after" },
    );

    // Dusri request pehle lock le chuki hai
    if (!lockedVehicle) {
      return res.status(409).json({
        success: false,
        message:
          "This car is currently being booked. Please try again in a few seconds.",
      });
    }

    try {
      // In dates me pehle se booking hai ya nahi
      const overlappingBooking = await BookingModel.findOne({
        vehicleId,
        pickupAt: { $lt: returnAt },
        returnAt: { $gt: pickupAt },
        $or: [
          { status: "confirmed" },
          {
            status: "pending",
            holdExpiresAt: { $gt: now },
          },
        ],
      });

      if (overlappingBooking) {
        return res.status(409).json({
          success: false,
          message: "This car is already booked for the selected dates",
        });
      }

      // Price backend calculate karega, frontend nahi
      const rentalAmount = rentalDays * lockedVehicle.dailyRate;

      // Pending booking 24 ghante car ko hold karegi
      const holdExpiresAt = new Date(
        now.getTime() + 24 * 60 * 60 * 1000,
      );

      const booking = await BookingModel.create({
        businessId: lockedVehicle.businessId,
        branchId: lockedVehicle.branchId,
        vehicleId: lockedVehicle._id,
        customerId,
        vehicleNameSnapshot: lockedVehicle.name,
        registrationNumberSnapshot: lockedVehicle.registrationNumber,
        pickupAt,
        returnAt,
        rentalDays,
        dailyRateSnapshot: lockedVehicle.dailyRate,
        securityDepositSnapshot: lockedVehicle.securityDeposit,
        rentalAmount,
        status: "pending",
        holdExpiresAt,
        idempotencyKey,
        customerNote: customerNote ?? "",
      });

      return res.status(201).json({
        success: true,
        message: "Booking request created successfully",
        data: formatBooking(booking),
      });
    } finally {
      // Kaam ho ya error, apna lock lazmi release karo
      await VehicleModel.updateOne(
        {
          _id: vehicleId,
          bookingLockToken: lockToken,
        },
        {
          $set: {
            bookingLockToken: null,
            bookingLockExpiresAt: null,
          },
        },
      );
    }
  } catch (error) {
    const mongoError = error as { code?: number };

    // Ek hi request do dafa aa jaye to purani booking wapas do
    if (mongoError.code === 11000) {
      const existingBooking = await BookingModel.findOne({
        customerId,
        idempotencyKey,
      });

      if (existingBooking) {
        return res.status(200).json({
          success: true,
          message: "Booking already created",
          data: formatBooking(existingBooking),
        });
      }
    }

    console.error("Create booking error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not create booking. Please try again.",
    });
  }
}

// GET /api/v1/bookings/my
export async function getMyBookings(
  req: AuthenticatedRequest,
  res: Response,
) {
  const customerId = req.user?.id;

  if (!customerId) {
    return res.status(401).json({
      success: false,
      message: "Please log in to continue",
    });
  }

  try {
    // Customer sirf apni bookings dekhega
    const bookings = await BookingModel.find({ customerId }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings.map(formatBooking),
    });
  } catch (error) {
    console.error("Get my bookings error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not load your bookings. Please try again.",
    });
  }
}
// Owner ya branch manager ka mehfooz business scope
function getBusinessScope(req: AuthenticatedRequest) {
  if (!req.user?.businessId) {
    return null;
  }

  const scope: Record<string, unknown> = {
    businessId: req.user.businessId,
  };

  // Branch manager sirf apni branch dekh sakta hai
  if (req.user.role === "branch_manager") {
    if (!req.user.branchId) {
      return null;
    }

    scope.branchId = req.user.branchId;
  }

  return scope;
}

// Owner ke liye booking ke sath customer ki basic maloomat
function formatBusinessBooking(booking: any) {
  const customer =
    booking.customerId && typeof booking.customerId === "object"
      ? booking.customerId
      : null;

  return {
    ...formatBooking({
      ...booking,
      customerId: customer?._id ?? booking.customerId,
    }),
    customer: customer
      ? {
          id: customer._id,
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
        }
      : null,
  };
}

// Business ki saari bookings lena
export async function getBusinessBookings(
  req: AuthenticatedRequest,
  res: Response,
) {
  try {
    const scope = getBusinessScope(req);

    if (!scope) {
      return res.status(403).json({
        success: false,
        message: "Your account is not linked to a business",
      });
    }

    const bookings = await BookingModel.find(scope)
      .populate({
        path: "customerId",
        model: UserModel,
        select: "name email phone",
      })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings.map(formatBusinessBooking),
    });
  } catch (error) {
    console.error("Get business bookings error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not load business bookings. Please try again.",
    });
  }
}

// Booking confirm ya reject karne ke rules
const updateBookingStatusSchema = z.object({
  status: z.enum(["confirmed", "rejected"], {
    message: "Status must be confirmed or rejected",
  }),
  reason: z.string().trim().max(500).optional(),
});

// Pending booking ko confirm ya reject karna
export async function updateBookingStatus(
  req: AuthenticatedRequest,
  res: Response,
) {
  try {
    const scope = getBusinessScope(req);

    if (!scope) {
      return res.status(403).json({
        success: false,
        message: "Your account is not linked to a business",
      });
    }

    const bookingId = req.params.id;

    if (!bookingId || !isValidObjectId(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking",
      });
    }

    const parsed = updateBookingStatusSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message ?? "Invalid booking status",
      });
    }

    // Booking sirf isi business ya branch ke andar dhoondni hai
    const existingBooking = await BookingModel.findOne({
      _id: bookingId,
      ...scope,
    });

    if (!existingBooking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (existingBooking.status !== "pending") {
      return res.status(409).json({
        success: false,
        message: "Only pending bookings can be confirmed or rejected",
      });
    }

    // Hold khatam ho chuka ho to booking expire kar do
    if (existingBooking.holdExpiresAt <= new Date()) {
      existingBooking.status = "expired";
      existingBooking.statusReason = "Booking hold expired";
      await existingBooking.save();

      return res.status(409).json({
        success: false,
        message: "This booking request has expired",
      });
    }

    // Status sirf tab badlo jab booking abhi bhi pending ho
    const updatedBooking = await BookingModel.findOneAndUpdate(
      {
        _id: bookingId,
        ...scope,
        status: "pending",
      },
      {
        $set: {
          status: parsed.data.status,
          statusReason: parsed.data.reason ?? "",
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    ).populate({
      path: "customerId",
      model: UserModel,
      select: "name email phone",
    });

    if (!updatedBooking) {
      return res.status(409).json({
        success: false,
        message: "This booking was already updated",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        parsed.data.status === "confirmed"
          ? "Booking confirmed successfully"
          : "Booking rejected successfully",
      data: formatBusinessBooking(updatedBooking.toObject()),
    });
  } catch (error) {
    console.error("Update booking status error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not update booking. Please try again.",
    });
  }
}