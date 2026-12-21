// RentFlow auth status component
// Kaam: homepage par login halat aur logout button dikhana

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { getCurrentUser, logoutCustomer } from "@/lib/auth-api";
import type { AuthUser } from "@/types/auth";

export default function AuthStatus() {
  const router = useRouter();

  // Current user — null ka matlab login nahi hai
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Page khulte hi cookie se current user check karo
  useEffect(() => {
    let isActive = true;

    async function loadUser() {
      try {
        const currentUser = await getCurrentUser();

        if (isActive) {
          setUser(currentUser);
        }
      } catch {
        // Login na ho to ye normal hai, error nahi dikhayenge
        if (isActive) {
          setUser(null);
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadUser();

    // Component band ho jaye to purana jawab ignore karo
    return () => {
      isActive = false;
    };
  }, []);

  // Logout par backend cookie khatam karega
  async function handleLogout() {
    setIsLoggingOut(true);

    try {
      await logoutCustomer();
      setUser(null);
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  }

  // User check hone tak chhota loading text dikhao
  if (isLoading) {
    return <p className="text-sm text-zinc-500">Checking account...</p>;
  }

  // Login user ko naam, bookings link aur logout button dikhao
  if (user) {
    return (
      <div className="flex items-center gap-3">
        <p className="text-sm text-zinc-700">
          Welcome, <span className="font-medium">{user.name}</span>
        </p>
       {user.role === "customer" ? (
  <Link href="/my-bookings" className="font-medium text-blue-700">
    My bookings
  </Link>
) : null}

      {user.role === "business_owner" ||
      user.role === "branch_manager" ? (
      <Link href="/admin/bookings" className="font-medium text-blue-700">
       Admin bookings
  </Link>
) : null}
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium disabled:opacity-60"
        >
          {isLoggingOut ? "Logging out..." : "Log out"}
        </button>
      </div>
    );
  }

  // Login na ho to login/register links dikhao
  return (
    <div className="flex items-center gap-3">
      <Link href="/login" className="text-sm font-medium underline">
        Log in
      </Link>
      <Link
        href="/register"
        className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white"
      >
        Create account
      </Link>
    </div>
  );
}