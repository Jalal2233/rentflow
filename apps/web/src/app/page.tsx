// Premium RentFlow homepage
// Kaam: hero, available cars, booking process aur footer dikhana

import { Suspense } from "react";
import AuthStatus from "@/components/auth/AuthStatus";
import VehicleCard from "@/components/vehicles/VehicleCard";
import type { Vehicle } from "@/types/vehicle";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

type VehiclesResponse = {
  success: boolean;
  count: number;
  data: Vehicle[];
};

// Backend se fresh available cars lena
async function getVehicles(): Promise<Vehicle[] | null> {
  try {
    const response = await fetch(`${API_URL}/api/v1/vehicles`, {
      cache: "no-store",
    });

    if (!response.ok) return null;

    const result = (await response.json()) as VehiclesResponse;
    return result.data;
  } catch {
    return null;
  }
}

// Cars load hote waqt skeleton cards
function VehiclesLoading() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04]"
        >
          <div className="h-44 animate-pulse bg-white/[0.07]" />
          <div className="space-y-3 p-5">
            <div className="h-5 w-2/3 animate-pulse rounded-full bg-white/10" />
            <div className="h-4 w-1/2 animate-pulse rounded-full bg-white/[0.07]" />
            <div className="h-10 animate-pulse rounded-xl bg-white/[0.07]" />
          </div>
        </div>
      ))}
    </div>
  );
}

// Backend se aane wali available cars
async function VehiclesSection() {
  const vehicles = await getVehicles();

  if (vehicles === null) {
    return (
      <div className="rounded-3xl border border-red-400/20 bg-red-500/10 p-6 text-red-200">
        <p className="font-bold">Unable to load vehicles</p>
        <p className="mt-2 text-sm text-red-200/70">
          Please start the backend server and refresh the page.
        </p>
      </div>
    );
  }

  if (vehicles.length === 0) {
    return (
      <div className="rounded-3xl border border-white/10 bg-white/[0.04] px-6 py-14 text-center">
        <h3 className="text-xl font-bold">No vehicles available</h3>
        <p className="mt-2 text-sm text-slate-400">
          Our fleet is being updated. Please check again soon.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-orange-400">
            Our collection
          </p>
          <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
            Find your perfect <span className="text-orange-400">ride.</span>
          </h2>
          <p className="mt-2 max-w-lg text-sm leading-6 text-slate-400">
            Explore available vehicles and compare clear rental details.
          </p>
        </div>

        <span className="w-fit rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-4 py-2 text-xs font-semibold text-emerald-300">
          {vehicles.length} vehicles available
        </span>
      </div>

      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {vehicles.map((vehicle, index) => (
          <div
            key={vehicle._id}
            className="rentflow-reveal min-w-0"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <VehicleCard vehicle={vehicle} />
          </div>
        ))}
      </section>
    </>
  );
}

const experienceSteps = [
  {
    number: "01",
    title: "Explore the fleet",
    description: "Discover vehicles and compare rental details.",
  },
  {
    number: "02",
    title: "Request your booking",
    description: "Choose your pickup and return dates.",
  },
  {
    number: "03",
    title: "Get confirmation",
    description: "The business reviews and confirms your request.",
  },
];

const benefits = [
  {
    number: "01",
    title: "Transparent pricing",
    description: "See rental charges and security deposits clearly.",
  },
  {
    number: "02",
    title: "Easy booking",
    description: "Send your booking request through a simple process.",
  },
  {
    number: "03",
    title: "Booking visibility",
    description: "Stay informed about your booking request status.",
  },
];

export default function HomePage() {
  return (
    <main className="rentflow-page relative min-h-screen overflow-hidden bg-[#07090d] text-white selection:bg-orange-500/30">
      <style>{`
        @keyframes rf-fade-up {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes rf-zoom {
          from { transform: scale(1.08); }
          to { transform: scale(1); }
        }

        @keyframes rf-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        .rentflow-reveal {
          opacity: 0;
          animation: rf-fade-up .7s ease forwards;
        }

        .rentflow-hero-image {
          animation: rf-zoom 12s ease both;
        }

        .rentflow-float {
          animation: rf-float 6s ease-in-out infinite;
        }

        .rentflow-link {
          transition: color .25s ease;
        }

        .rentflow-link:hover {
          color: #fb923c;
        }

        .rentflow-button {
          transition: transform .3s ease, box-shadow .3s ease;
        }

        .rentflow-button:hover {
          transform: translateY(-3px);
          box-shadow: 0 16px 45px rgba(249,115,22,.25);
        }

        .rentflow-card {
          transition: transform .3s ease, border-color .3s ease, background .3s ease;
        }

        .rentflow-card:hover {
          transform: translateY(-5px);
          border-color: rgba(251,146,60,.35);
          background: rgba(255,255,255,.055);
        }

        @media (prefers-reduced-motion: reduce) {
          .rentflow-page *,
          .rentflow-page *::before,
          .rentflow-page *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
          }

          .rentflow-reveal {
            opacity: 1;
          }
        }
      `}</style>

      {/* Car image main background me */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[680px] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/hero-car.webp"
          alt=""
          aria-hidden="true"
          className="rentflow-hero-image h-full w-full object-cover object-[64%_58%] brightness-110 contrast-110"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07090d] via-[#07090d]/60 to-[#07090d]/10" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#07090d]/30 via-transparent to-[#07090d]" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6">
        {/* Navigation */}
        <header className="sticky top-3 z-50 mt-3 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0b0d12]/75 px-4 py-3 shadow-2xl shadow-black/20 backdrop-blur-2xl sm:px-5">
          <a href="#" className="flex shrink-0 items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 to-amber-600 text-xl font-black shadow-lg shadow-orange-500/20">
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
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-300 lg:flex">
            <a href="#" className="rentflow-link">Home</a>
            <a href="#fleet" className="rentflow-link">Our fleet</a>
            <a href="#experience" className="rentflow-link">Experience</a>
            <a href="#how-it-works" className="rentflow-link">How it works</a>
          </nav>

          <div className="shrink-0">
            <AuthStatus />
          </div>
        </header>

        {/* Hero */}
        <section className="grid min-h-[560px] items-center gap-10 py-16 lg:grid-cols-[1.1fr_.9fr] lg:py-20">
          <div className="rentflow-reveal max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-400/25 bg-orange-500/[0.09] px-4 py-2 backdrop-blur-xl">
              <span className="h-2 w-2 rounded-full bg-orange-400 shadow-[0_0_12px_#fb923c]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-orange-200">
                Your journey starts here
              </span>
            </div>

            <h1 className="mt-6 text-5xl font-black leading-[0.98] tracking-tight [text-shadow:0_8px_35px_rgba(0,0,0,.5)] sm:text-6xl lg:text-7xl">
              More than
              <br />
              just a
              <span className="block bg-gradient-to-r from-orange-300 via-orange-500 to-amber-200 bg-clip-text pb-2 text-transparent">
                car rental.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
              Explore our collection of vehicles, compare rental details and
              book your next journey with confidence.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#fleet"
                className="rentflow-button inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3.5 text-sm font-bold shadow-xl shadow-orange-500/20"
              >
                Explore our fleet <span aria-hidden="true">↗</span>
              </a>

              <a
                href="#how-it-works"
                className="inline-flex items-center gap-3 rounded-xl border border-white/15 bg-white/[0.06] px-6 py-3.5 text-sm font-semibold backdrop-blur-xl transition hover:border-white/30 hover:bg-white/10"
              >
                How it works <span aria-hidden="true">→</span>
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 border-t border-white/10 pt-6">
              {[
                ["01", "Explore vehicles"],
                ["02", "Clear rental details"],
                ["03", "Easy booking request"],
              ].map(([number, label]) => (
                <div key={number} className="flex items-center gap-2.5">
                  <span className="text-xs font-black text-orange-400">
                    {number}
                  </span>
                  <span className="text-xs font-medium text-slate-300">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* RentFlow experience panel */}
          <aside className="rentflow-reveal relative hidden lg:block [animation-delay:160ms]">
            <div className="rentflow-float relative overflow-hidden rounded-[28px] border border-white/15 bg-[#11141b]/65 p-6 shadow-2xl shadow-black/40 backdrop-blur-2xl">
              <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-orange-500/[0.12] blur-[80px]" />

              <div className="relative">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-orange-300">
                    The RentFlow experience
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-[10px] text-slate-300">
                    SIMPLE & CLEAR
                  </span>
                </div>

                <h2 className="mt-6 text-3xl font-bold leading-tight tracking-tight">
                  Your next journey,
                  <span className="block text-orange-400">
                    made effortless.
                  </span>
                </h2>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  A simple experience from exploring vehicles to sending your
                  booking request.
                </p>

                <div className="mt-7 space-y-3">
                  {experienceSteps.map((step) => (
                    <div
                      key={step.number}
                      className="rentflow-card flex items-center gap-4 rounded-2xl border border-white/[0.08] bg-black/20 p-4"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-orange-400/15 bg-orange-500/[0.10] text-xs font-black text-orange-300">
                        {step.number}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-bold">{step.title}</h3>
                        <p className="mt-1 text-xs leading-5 text-slate-400">
                          {step.description}
                        </p>
                      </div>

                      <span className="text-slate-500">→</span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
                  <span className="text-xs text-slate-400">
                    Discover. Request. Drive.
                  </span>
                  <span className="text-xs font-bold tracking-wider text-orange-300">
                    RENTFLOW
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </section>

        {/* Available cars */}
        <section id="fleet" className="scroll-mt-28 py-16">
          <Suspense fallback={<VehiclesLoading />}>
            <VehiclesSection />
          </Suspense>
        </section>

        {/* Benefits */}
        <section id="experience" className="scroll-mt-28 py-14">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-orange-400">
              Why RentFlow
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
              Designed around your{" "}
              <span className="text-orange-400">experience.</span>
            </h2>
            <p className="mt-4 text-sm leading-7 text-slate-400">
              Everything you need for a simple and transparent rental
              experience.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {benefits.map((benefit) => (
              <article
                key={benefit.number}
                className="rentflow-card rounded-3xl border border-white/[0.08] bg-white/[0.025] p-6"
              >
                <span className="text-sm font-black tracking-widest text-orange-400">
                  {benefit.number}
                </span>
                <div className="my-6 h-px w-12 bg-gradient-to-r from-orange-500 to-transparent" />
                <h3 className="text-lg font-bold">{benefit.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-400">
                  {benefit.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Booking process */}
        <section
          id="how-it-works"
          className="scroll-mt-28 overflow-hidden rounded-[28px] border border-white/[0.09] bg-gradient-to-br from-[#171a20] to-[#0d0f14] p-6 shadow-2xl shadow-black/20 sm:p-9"
        >
          <div className="grid gap-9 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-orange-400">
                Simple process
              </p>
              <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl">
                Booking your next drive{" "}
                <span className="text-orange-400">made simple.</span>
              </h2>
              <p className="mt-4 text-sm leading-7 text-slate-400">
                A straightforward booking journey designed to keep things
                clear at every step.
              </p>

              <a
                href="#fleet"
                className="rentflow-button mt-7 inline-flex items-center gap-3 rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-bold"
              >
                Find your car <span aria-hidden="true">↗</span>
              </a>
            </div>

            <div className="space-y-4">
              {[
                {
                  title: "Choose your dates",
                  description:
                    "Select pickup and return dates that suit your plans.",
                },
                {
                  title: "Owner reviews your request",
                  description:
                    "Your booking request is reviewed by the rental business.",
                },
                {
                  title: "Get ready to drive",
                  description:
                    "Receive confirmation before your rental is finalized.",
                },
              ].map((step, index) => (
                <div
                  key={step.title}
                  className="rentflow-card flex items-start gap-4 rounded-2xl border border-white/[0.08] bg-black/20 p-5"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 text-xs font-black text-orange-300">
                    0{index + 1}
                  </div>

                  <div>
                    <span className="text-[10px] font-bold tracking-widest text-orange-400">
                      STEP 0{index + 1}
                    </span>
                    <h3 className="mt-1 font-bold">{step.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-slate-400">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-16 border-t border-white/[0.08] pt-8">
          <div className="flex flex-col gap-7 sm:flex-row sm:items-center sm:justify-between">
            <a href="#" className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 to-amber-600 font-black">
                R
              </span>
              <span>
                <span className="block text-lg font-black">
                  Rent<span className="text-orange-400">Flow.</span>
                </span>
                <span className="text-[10px] tracking-widest text-slate-500">
                  PREMIUM CAR RENTALS
                </span>
              </span>
            </a>

            <div className="flex flex-wrap gap-6 text-xs font-medium text-slate-400">
              <a href="#fleet" className="rentflow-link">Our fleet</a>
              <a href="#experience" className="rentflow-link">Experience</a>
              <a href="#how-it-works" className="rentflow-link">
                Booking process
              </a>
            </div>
          </div>

          <div className="mt-7 flex flex-col gap-2 border-t border-white/[0.06] py-6 text-xs text-slate-500 sm:flex-row sm:justify-between">
            <p>© 2026 RentFlow. All rights reserved.</p>
            <p>Built for better rental experiences.</p>
          </div>
        </footer>
      </div>
    </main>
  );
}