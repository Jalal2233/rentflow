// RentFlow auth routes
// Kaam: Auth ke addresses ko controller se jorna

import { Router } from "express";
import { getMe, login, logout, register } from "./auth.controller.js";
import { requireAuth } from "../../middleware/auth.middleware.js";

const authRoutes = Router();

// POST /api/v1/auth/register
authRoutes.post("/register", register);

// POST /api/v1/auth/login
authRoutes.post("/login", login);

// GET /api/v1/auth/me, sirf login user ke liye
authRoutes.get("/me", requireAuth, getMe);

// POST /api/v1/auth/logout
authRoutes.post("/logout", logout);

export default authRoutes;