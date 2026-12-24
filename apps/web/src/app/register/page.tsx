"use client";

// Premium RentFlow register page
// Kaam: naya customer account banana

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { registerCustomer } from "@/lib/auth-api";

const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/[0.045] px-4 py-3.5 text-sm font-medium text-white outline-none transition placeholder:text-slate-500 hover:border-white/20 focus:border-orange-400/70 focus:ring-4 focus:ring-orange-500/10 disabled:cursor-not-allowed disabled:opacity-60";

const labelClass =
  "mb-2 block text-[11px] font-extrabold uppercase tracking-[0.13em] text-slate-300";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match. Please check and try again.");
      return;
    }

    setIsLoading(true);

    try {
      await registerCustomer({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
      });

      router.push("/login");
      router.refresh();
    } catch (registerError) {
      setError(
        registerError instanceof Error
          ? registerError.message
          : "Could not create account. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050816] px-4 py-8 text-white sm:py-12">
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
        <div className="absolute inset-0 bg-gradient-to-b from-[#050816]/60 via-[#050816]/65 to-[#050816]" />
      </div>

      <div className="pointer-events-none absolute -left-40 top-1/4 h-80 w-80 rounded-full bg-orange-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-80 w-80 rounded-full bg-blue-500/10 blur-[120px]" />

      {/* Centered register form */}
      <section className="relative w-full max-w-[460px] overflow-hidden rounded-[2rem] border border-white/[0.12] bg-[#0b1120]/90 p-6 shadow-2xl shadow-black/60 backdrop-blur-2xl sm:p-8">
        <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-orange-400/70 to-transparent" />

        <Link
          href="/"
          className="mx-auto flex w-fit items-center gap-3 transition hover:scale-[1.03]"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-amber-600 text-lg font-black text-white shadow-xl shadow-orange-500/25">
            R
          </span>
          <span>
            <span className="block text-xl font-black tracking-tight">
              RentFlow
            </span>
            <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
              Premium car rentals
            </span>
          </span>
        </Link>

        <div className="my-6 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-orange-400/20 bg-orange-400/[0.08] px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.22em] text-orange-300">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
            Join RentFlow
          </span>

          <h1 className="mt-4 text-3xl font-black tracking-tight">
            Create account
          </h1>

          <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-slate-400">
            Book premium cars and manage your rentals in one place.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <label className="block">
            <span className={labelClass}>Full name</span>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              required
              disabled={isLoading}
              placeholder="Your full name"
              className={inputClass}
            />
          </label>

          <label className="block">
            <span className={labelClass}>Email address</span>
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
            <span className={labelClass}>Mobile number</span>
            <input
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              autoComplete="tel"
              required
              disabled={isLoading}
              placeholder="03XX XXXXXXX"
              className={inputClass}
            />
          </label>

          <label className="block">
            <span className={labelClass}>Password</span>
            <span className="relative block">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
                required
                minLength={8}
                disabled={isLoading}
                placeholder="Create a password"
                className={`${inputClass} pr-16`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[11px] font-extrabold text-orange-300 hover:text-orange-200"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </span>
          </label>

          <label className="block">
            <span className={labelClass}>Confirm password</span>
            <input
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(event) =>
                setConfirmPassword(event.target.value)
              }
              autoComplete="new-password"
              required
              minLength={8}
              disabled={isLoading}
              placeholder="Enter password again"
              className={inputClass}
            />
          </label>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-400/20 bg-red-500/[0.08] px-4 py-3.5 text-sm font-medium leading-5 text-red-200"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-4 text-sm font-black text-white shadow-xl shadow-orange-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
          >
            {isLoading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Creating account...
              </>
            ) : (
              "Create account →"
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-black text-orange-300 underline decoration-orange-400/50 decoration-2 underline-offset-4 hover:text-orange-200"
          >
            Log in
          </Link>
        </p>

        <Link
          href="/"
          className="mt-4 flex items-center justify-center text-xs font-bold text-slate-500 transition hover:text-white"
        >
          ← Back to homepage
        </Link>
      </section>
    </main>
  );
}