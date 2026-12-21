// RentFlow booking routes
// Kaam: booking API addresses ko controller se jorna

import { Router } from "express";
import {
  requireAuth,
  requireRole,
} from "../../middleware/auth.middleware.js";
import {
  createBooking,
  getBusinessBookings,
  getMyBookings,
  updateBookingStatus,
} from "./booking.controller.js";

const bookingRoutes = Router();

// Customer nayi booking request bhejta hai
bookingRoutes.post(
  "/",
  requireAuth,
  requireRole("customer"),
  createBooking,
);

// Customer apni bookings dekhta hai
bookingRoutes.get(
  "/my",
  requireAuth,
  requireRole("customer"),
  getMyBookings,
);

// Owner ya branch manager business bookings dekhta hai
bookingRoutes.get(
  "/business",
  requireAuth,
  requireRole("business_owner", "branch_manager"),
  getBusinessBookings,
);

// Owner ya branch manager booking confirm ya reject karta hai
bookingRoutes.patch(
  "/:id/status",
  requireAuth,
  requireRole("business_owner", "branch_manager"),
  updateBookingStatus,
);

export default bookingRoutes;