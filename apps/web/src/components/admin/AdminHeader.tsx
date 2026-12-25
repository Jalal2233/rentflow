// Admin pages ka reusable header
// Kaam: RentFlow logo, page subtitle aur login status dikhana

import Link from "next/link";
import AuthStatus from "@/components/auth/AuthStatus";

type AdminHeaderProps = {
  subtitle: string;
};

export default function AdminHeader({ subtitle }: AdminHeaderProps) {
  return (
    <header className="sticky top-3 z-50 flex flex-col gap-4 rounded-2xl border border-white/8 bg-[#0c1220]/85 px-4 py-3 shadow-2xl shadow-black/20 backdrop-blur-2xl sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <Link href="/" className="flex w-fit items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-orange-400 to-amber-600 text-lg font-black text-white shadow-lg shadow-orange-500/20">
          R
        </span>

        <span>
          <span className="block text-lg font-black tracking-tight">
            Rent<span className="text-orange-400">Flow</span>
          </span>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            {subtitle}
          </span>
        </span>
      </Link>

      <AuthStatus />
    </header>
  );
}