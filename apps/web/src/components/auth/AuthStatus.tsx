"use client";

// Dark premium auth navigation
// Kaam: user ke role ke hisab se sahi links dikhana

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getCurrentUser, logoutCustomer } from "@/lib/auth-api";
import type { AuthUser } from "@/types/auth";

const linkClass =
  "inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.05] px-4 py-2.5 text-xs font-bold text-slate-200 backdrop-blur transition hover:-translate-y-0.5 hover:border-orange-400/40 hover:bg-white/[0.1] hover:text-orange-300 sm:text-sm";

const primaryLinkClass =
  "inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2.5 text-xs font-black text-white shadow-lg shadow-orange-500/25 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-orange-500/30 sm:px-5 sm:text-sm";

const roleLabels: Record<AuthUser["role"], string> = {
  super_admin: "Super Admin",
  business_owner: "Business Owner",
  branch_manager: "Branch Manager",
  rental_agent: "Rental Agent",
  accountant: "Accountant",
  fleet_manager: "Fleet Manager",
  customer: "Customer",
};

export default function AuthStatus() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  // Page khulte hi login user check karna
  useEffect(() => {
    let isActive = true;

    async function loadUser() {
      try {
        const currentUser = await getCurrentUser();
        if (isActive) setUser(currentUser);
      } catch {
        if (isActive) setUser(null);
      } finally {
        if (isActive) setIsLoading(false);
      }
    }

    loadUser();

    return () => {
      isActive = false;
    };
  }, []);

  async function handleLogout() {
    setLogoutError("");
    setIsLoggingOut(true);

    try {
      await logoutCustomer();
      setUser(null);
      router.push("/");
      router.refresh();
    } catch {
      setLogoutError("Could not log out. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center gap-2" aria-label="Loading account">
        <div className="h-10 w-20 animate-pulse rounded-full bg-white/[0.08]" />
        <div className="h-10 w-28 animate-pulse rounded-full bg-orange-500/20" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <Link href="/login" className={linkClass}>
          Log in
        </Link>

        <Link href="/register" className={primaryLinkClass}>
          Create account →
        </Link>
      </div>
    );
  }

  const canManageBookings =
    user.role === "business_owner" ||
    user.role === "branch_manager";

  const canManageVehicles =
    canManageBookings || user.role === "fleet_manager";

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {/* User profile */}
      <div className="hidden items-center gap-3 rounded-full border border-white/10 bg-white/[0.05] py-1.5 pl-1.5 pr-4 backdrop-blur-xl lg:flex">
        <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-amber-600 text-sm font-black text-white shadow-lg shadow-orange-500/25">
          {user.name.charAt(0).toUpperCase()}
          <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#101827] bg-emerald-400" />
        </span>

        <div className="min-w-0">
          <p className="max-w-[130px] truncate text-xs font-extrabold text-white">
            {user.name}
          </p>
          <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.13em] text-slate-400">
            {roleLabels[user.role]}
          </p>
        </div>
      </div>

      {user.role === "customer" && (
        <Link href="/my-bookings" className={linkClass}>
          My bookings
        </Link>
      )}

      {canManageBookings && (
        <Link href="/admin/bookings" className={linkClass}>
          Admin bookings
        </Link>
      )}

      {canManageVehicles && (
        <Link href="/admin/vehicles" className={primaryLinkClass}>
          Admin vehicles →
        </Link>
      )}

      <button
        type="button"
        onClick={handleLogout}
        disabled={isLoggingOut}
        className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-bold text-slate-300 transition hover:border-red-400/30 hover:bg-red-500/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
      >
        {isLoggingOut ? (
          <>
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/20 border-t-white" />
            Logging out...
          </>
        ) : (
          "Log out"
        )}
      </button>

      {logoutError && (
        <p role="alert" className="w-full text-right text-xs text-red-300">
          {logoutError}
        </p>
      )}
    </div>
  );
}