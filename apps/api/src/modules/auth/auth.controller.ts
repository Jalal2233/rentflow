// RentFlow auth controller
// Kaam: Register aur login ki requests handle karna

import type { AuthenticatedRequest } from "../../middleware/auth.middleware.js";
import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { UserModel } from "../users/user.model.js";
import jwt from "jsonwebtoken";


// Register par aane wale data ka rule
const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  phone: z.string().trim().min(10, "Enter a valid phone number"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function register(req: Request, res: Response) {
  try {
    // Pehle data check karo, ghalat ho to wahin rok do
    const parsed = registerSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message ?? "Invalid data",
      });
    }

    const { name, email, phone, password } = parsed.data;

    // Is email se pehle account hai to dobara nahi banega
    const existingUser = await UserModel.findOne({ email }).lean();

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists. Please log in.",
      });
    }

    // Password ka hash banao, asal password save nahi hoga
    const passwordHash = await bcrypt.hash(password, 12);

    // Public register se hamesha sirf customer bane ga
    // Role user ke bheje hue data se kabhi nahi lena
    const user = await UserModel.create({
      name,
      email,
      phone,
      passwordHash,
      role: "customer",
    });

    // Jawab me passwordHash kabhi nahi bhejna
    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    // Asal error sirf server par dikhao, user ko saaf message do
    console.error("Register error:", error);
    return res.status(500).json({
      success: false,
      message: "Could not create account. Please try again.",
    });
  }
}

// Login par aane wale data ka rule
const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export async function login(req: Request, res: Response) {
  try {
    // Pehle data check karo
    const parsed = loginSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message ?? "Invalid data",
      });
    }

    const { email, password } = parsed.data;

    // User dhoondo, passwordHash khaas tor par mangna pare ga
    // kyunki model me select: false laga hai
    const user = await UserModel.findOne({ email }).select("+passwordHash");

    // Email ghalat ho ya password, message ek hi rakho
    // taake koi ye na jaan sake ke email registered hai ya nahi
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Band account login nahi kar sakta
    if (user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive. Please contact support.",
      });
    }

    // Diya gaya password hash se match karo
    const isPasswordCorrect = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // JWT secret .env se lo, code me kabhi mat likho
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      throw new Error("JWT_SECRET is missing in .env");
    }

    // Token me sirf pehchan rakho, password kabhi nahi
    const accessToken = jwt.sign(
      {
        sub: user._id.toString(),
        role: user.role,
        businessId: user.businessId?.toString() ?? null,
        branchId: user.branchId?.toString() ?? null,
      },
      jwtSecret,
      { expiresIn: "1h" },
    );

    // Token httpOnly cookie me do, frontend JS isay parh nahi sakta
    res.cookie("access_token", accessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 1000,
      path: "/",
    });

    // Jawab me user ki safe information do, hash nahi
    return res.status(200).json({
      success: true,
      message: "Logged in successfully",
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      success: false,
      message: "Could not log in. Please try again.",
    });
  }
}

export async function getMe(req: AuthenticatedRequest, res: Response) {
  try {
    // Token se user ki ID lo, frontend se kabhi nahi
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please log in to continue",
      });
    }

    // Database se taza information lo
    const user = await UserModel.findById(userId).lean();

    if (!user || user.status !== "active") {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please log in again.",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        businessId: user.businessId,
        branchId: user.branchId,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Could not load profile. Please try again.",
    });
  }
}

export function logout(_req: Request, res: Response) {
  // Token wali cookie khatam kar do
  res.clearCookie("access_token", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });

  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
}