// RentFlow auth middleware
// Kaam: Protected routes se pehle login token check karna

import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

// Token ke andar rakhi hui pehchan
export type AuthUser = {
  id: string;
  role: string;
  businessId: string | null;
  branchId: string | null;
};

// Request ke sath user jorne ke liye type
export type AuthenticatedRequest = Request & {
  user?: AuthUser;
};

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  // Token cookie se lo
  const token = req.cookies?.access_token as string | undefined;

  // Token hi nahi hai to login lazmi hai
  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Please log in to continue",
    });
  }

  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    throw new Error("JWT_SECRET is missing in .env");
  }

  try {
    // Token ki mohar aur expiry check karo
    const decoded = jwt.verify(token, jwtSecret) as {
      sub: string;
      role: string;
      businessId: string | null;
      branchId: string | null;
    };

    // User ki pehchan request ke sath jor do
    req.user = {
      id: decoded.sub,
      role: decoded.role,
      businessId: decoded.businessId,
      branchId: decoded.branchId,
    };

    // Sab theek hai, asal route ko chalne do
    return next();
  } catch {
    // Token ghalat ya expire ho gaya hai
    return res.status(401).json({
      success: false,
      message: "Session expired. Please log in again.",
    });
  }
}

  // Sirf allowed roles ko aage jane do
export function requireRole(...allowedRoles: string[]) {
  return (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ) => {
    // Login hi nahi hai to pehle login lazmi hai
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Please log in to continue",
      });
    }

    // User ka role allowed list me nahi hai
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to perform this action",
      });
    }

    // Role sahi hai, asal route ko chalne do
    return next();
  };
}