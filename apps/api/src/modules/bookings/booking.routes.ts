// RentFlow booking routes
// Kaam: Booking ke API addresses ko controller se jorna

import { Router } from "express";
import {
  requireAuth,
  requireRole,
} from "../../middleware/auth.middleware.js";
import {
  createBooking,
  getMyBookings,
} from "./booking.controller.js";

const bookingRoutes = Router();

// POST /api/v1/bookings
// Sirf login customer booking bana sakta hai
bookingRoutes.post(
  "/",
  requireAuth,
  requireRole("customer"),
  createBooking,
);

// GET /api/v1/bookings/my
// Sirf login customer apni bookings dekh sakta hai
bookingRoutes.get(
  "/my",
  requireAuth,
  requireRole("customer"),
  getMyBookings,
);

export default bookingRoutes;