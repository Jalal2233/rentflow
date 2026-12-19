// RentFlow auth API functions
// Kaam: frontend se backend auth API ko call karna

import type { AuthResponse, AuthUser } from "@/types/auth";

// Backend ka address — ye secret nahi hai, sirf API ka pata hai
const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

// Register form se aane wala data
export type RegisterInput = {
  name: string;
  email: string;
  phone: string;
  password: string;
};

// Login form se aane wala data
export type LoginInput = {
  email: string;
  password: string;
};

// Har auth request ke liye common function
async function authRequest(
  path: string,
  options: RequestInit = {},
): Promise<AuthResponse> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      // Cookie bhejna aur lena lazmi hai, warna login yaad nahi rahega
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch {
    // Backend band ho to user ko saaf English message milega
    throw new Error(
      "Could not connect to the server. Please try again.",
    );
  }

  // Backend ka JSON jawab parho
  const result = (await response
    .json()
    .catch(() => null)) as AuthResponse | null;

  // Error ho to backend ka message hi user ko dikhayenge
  if (!response.ok || !result?.success) {
    throw new Error(
      result?.message ?? "Something went wrong. Please try again.",
    );
  }

  return result;
}

// Naya customer account banana
export async function registerCustomer(
  input: RegisterInput,
): Promise<AuthUser> {
  const result = await authRequest("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });

  if (!result.data) {
    throw new Error("Account created, but user data was missing.");
  }

  return result.data;
}

// Customer ko login karna — backend httpOnly cookie set karega
export async function loginCustomer(
  input: LoginInput,
): Promise<AuthUser> {
  const result = await authRequest("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });

  if (!result.data) {
    throw new Error("Login succeeded, but user data was missing.");
  }

  return result.data;
}

// Cookie se current logged-in user lena
export async function getCurrentUser(): Promise<AuthUser> {
  const result = await authRequest("/api/v1/auth/me");

  if (!result.data) {
    throw new Error("Please log in to continue");
  }

  return result.data;
}

// Logout karna — backend cookie khatam kar dega
export async function logoutCustomer(): Promise<void> {
  await authRequest("/api/v1/auth/logout", {
    method: "POST",
  });
}