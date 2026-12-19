// RentFlow login page
// Kaam: customer ko email aur password se login karwana

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";

import { loginCustomer } from "@/lib/auth-api";

export default function LoginPage() {
  // Login ke baad dusre page par jane ke liye router
  const router = useRouter();

  // Form ki values React state me rakhi jati hain
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Error aur loading ki halat user ko dikhane ke liye
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Form submit hone par backend login API call hogi
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Browser ka default page refresh roko
    event.preventDefault();

    setError("");
    setIsLoading(true);

    try {
      // Backend sahi login par httpOnly cookie set karega
      await loginCustomer({ email, password });

      // Login ho gaya, homepage par le jao
      router.push("/");
      router.refresh();
    } catch (loginError) {
      // Backend ka English error message user ko dikhao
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
    <main className="mx-auto flex min-h-screen max-w-md items-center px-4 py-10">
      <section className="w-full rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-zinc-900">
          Welcome back
        </h1>
        <p className="mt-1 text-sm text-zinc-600">
          Log in to manage your RentFlow bookings.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="email"
              className="mb-1 block text-sm font-medium text-zinc-800"
            >
              Email address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-900"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1 block text-sm font-medium text-zinc-800"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-900"
              placeholder="Enter your password"
            />
          </div>

          {error ? (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg bg-zinc-900 px-4 py-2 font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Logging in..." : "Log in"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-zinc-600">
          New to RentFlow?{" "}
          <Link href="/register" className="font-medium text-zinc-900 underline">
            Create an account
          </Link>
        </p>
      </section>
    </main>
  );
}