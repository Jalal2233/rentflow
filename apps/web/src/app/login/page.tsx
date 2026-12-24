"use client";

// Premium RentFlow login page
// Kaam: customer aur business owner ko login karwana

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { loginCustomer } from "@/lib/auth-api";

const inputClass =
  "w-full rounded-2xl border border-white/10 bg-[#111a2d]/80 px-4 py-3.5 text-sm font-medium text-white outline-none transition placeholder:text-slate-500 hover:border-white/20 focus:border-orange-400 focus:bg-[#162137] focus:ring-4 focus:ring-orange-500/10 disabled:cursor-not-allowed disabled:opacity-60";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const user = await loginCustomer({
        email: email.trim().toLowerCase(),
        password,
      });

      if (
        user.role === "business_owner" ||
        user.role === "branch_manager"
      ) {
        router.push("/admin/bookings");
      } else if (user.role === "fleet_manager") {
        router.push("/admin/vehicles");
      } else {
        router.push("/my-bookings");
      }

      router.refresh();
    } catch (loginError) {
      setError(
        loginError instanceof Error
          ? loginError.message
          : "Could not log in. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050816] px-4 py-8 text-white">
      {/* Background car */}
      <div className="pointer-events-none absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/hero-car.webp"
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover object-[64%_58%] brightness-110"
        />
        <div className="absolute inset-0 bg-[#050816]/75" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#050816]/40 via-transparent to-[#050816]" />
      </div>

      <div className="pointer-events-none absolute -left-40 top-1/4 h-80 w-80 rounded-full bg-orange-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-80 w-80 rounded-full bg-blue-500/10 blur-[120px]" />

      <section className="relative w-full max-w-[460px]">
        <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-[#091120]/85 shadow-2xl shadow-black/60 backdrop-blur-2xl">
          <div className="h-1 w-full bg-gradient-to-r from-transparent via-orange-400 to-transparent" />

          <div className="p-6 sm:p-8">
            <Link
              href="/"
              className="mx-auto flex w-fit items-center gap-3 transition hover:scale-[1.03]"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-amber-600 text-xl font-black text-white shadow-lg shadow-orange-500/25">
                R
              </span>
              <span>
                <span className="block text-xl font-black tracking-tight">
                  RentFlow
                </span>
                <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                  Premium car rentals
                </span>
              </span>
            </Link>

            <div className="mt-8 text-center">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-400">
                Welcome back
              </p>
              <h1 className="mt-2 text-3xl font-black tracking-tight">
                Sign in to <span className="text-orange-400">RentFlow</span>
              </h1>
              <p className="mx-auto mt-3 max-w-xs text-sm leading-6 text-slate-400">
                Access your account and manage your rental experience.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <label className="block">
                <span className="mb-2 block text-xs font-bold text-slate-200">
                  Email address
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  required
                  disabled={isLoading}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-xs font-bold text-slate-200">
                  Password
                </span>
                <span className="relative block">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    required
                    disabled={isLoading}
                    placeholder="Enter your password"
                    className={`${inputClass} pr-16`}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((current) => !current)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black text-orange-300 hover:text-orange-200"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </span>
              </label>

              {error && (
                <div
                  role="alert"
                  className="rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-200"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-4 text-sm font-black text-white shadow-xl shadow-orange-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {isLoading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Signing you in...
                  </>
                ) : (
                  "Sign in to your account →"
                )}
              </button>
            </form>

            <div className="mt-7 border-t border-white/[0.07] pt-6 text-center">
              <p className="text-sm text-slate-400">
                New to RentFlow?{" "}
                <Link
                  href="/register"
                  className="font-black text-orange-300 underline decoration-orange-400/50 decoration-2 underline-offset-4 hover:text-orange-200"
                >
                  Create an account
                </Link>
              </p>
            </div>

            <Link
              href="/"
              className="mt-5 flex items-center justify-center text-xs font-bold text-slate-500 transition hover:text-white"
            >
              ← Back to homepage
            </Link>
          </div>
        </div>

        <p className="mt-6 text-center text-[10px] font-medium tracking-wide text-slate-500">
          © 2026 RentFlow. Premium mobility, simplified.
        </p>
      </section>
    </main>
  );
}