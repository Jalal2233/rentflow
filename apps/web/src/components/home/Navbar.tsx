// Homepage ki sticky navigation
// Kaam: logo, page links aur login status dikhana

import Link from "next/link";
import AuthStatus from "@/components/auth/AuthStatus";

const links = [
  { label: "Home", href: "/" },
  { label: "Our fleet", href: "/#fleet" },
  { label: "Experience", href: "/#experience" },
  { label: "How it works", href: "/#how-it-works" },
];

export default function Navbar() {
  return (
    <header className="sticky top-3 z-50 mt-3 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0b0d12]/75 px-4 py-3 shadow-2xl shadow-black/20 backdrop-blur-2xl sm:px-5">
      {/* RentFlow logo */}
      <Link href="/" className="flex shrink-0 items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-orange-400 to-amber-600 text-xl font-black shadow-lg shadow-orange-500/20">
          R
        </span>

        <span>
          <span className="block text-lg font-black tracking-tight">
            Rent<span className="text-orange-400">Flow.</span>
          </span>
          <span className="hidden text-[10px] font-medium tracking-[0.17em] text-slate-400 sm:block">
            PREMIUM CAR RENTALS
          </span>
        </span>
      </Link>

      {/* Desktop links */}
      <nav className="hidden items-center gap-7 text-sm font-medium text-slate-300 lg:flex">
        {links.map((link) => (
          <Link
            key={link.label}
            href={link.href}
            className="transition-colors hover:text-orange-400"
          >
            {link.label}
          </Link>
        ))}
      </nav>

      {/* Login ya user status */}
      <div className="shrink-0">
        <AuthStatus />
      </div>
    </header>
  );
}