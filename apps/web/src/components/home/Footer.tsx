// Homepage ka footer
// Kaam: RentFlow links aur copyright dikhana

import Link from "next/link";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Our fleet", href: "/#fleet" },
  { label: "Experience", href: "/#experience" },
  { label: "How it works", href: "/#how-it-works" },
];

const accountLinks = [
  { label: "Log in", href: "/login" },
  { label: "Create account", href: "/register" },
  { label: "My bookings", href: "/my-bookings" },
];

export default function Footer() {
  return (
    <footer className="mt-14 border-t border-white/10 bg-black/20 backdrop-blur-xl">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-12 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr] lg:px-8">
        {/* RentFlow introduction */}
        <div>
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-orange-400 to-amber-600 text-lg font-black text-white shadow-lg shadow-orange-500/20">
              R
            </span>

            <span>
              <span className="block text-lg font-black leading-none tracking-tight">
                Rent<span className="text-orange-400">Flow</span>
              </span>
              <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.24em] text-slate-500">
                Premium car rentals
              </span>
            </span>
          </Link>

          <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">
            Explore available vehicles, compare clear rental details and book
            your next journey with confidence.
          </p>
        </div>

        {/* Quick links */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-[0.18em] text-white">
            Quick links
          </h3>

          <div className="mt-5 space-y-3">
            {quickLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="block text-sm text-slate-400 transition hover:text-orange-300"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Account links */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-[0.18em] text-white">
            Your account
          </h3>

          <div className="mt-5 space-y-3">
            {accountLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="block text-sm text-slate-400 transition hover:text-orange-300"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-white/8">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-5 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© 2026 RentFlow. All rights reserved.</p>
          <p>Discover. Request. Drive.</p>
        </div>
      </div>
    </footer>
  );
}