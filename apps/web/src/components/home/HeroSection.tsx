// Homepage ka main hero section
// Kaam: heading, buttons aur RentFlow experience panel dikhana

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const highlights = [
  ["01", "Explore vehicles"],
  ["02", "Clear rental details"],
  ["03", "Easy booking request"],
];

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

export default function HeroSection() {
  return (
    <section className="grid min-h-[560px] items-center gap-10 py-16 lg:grid-cols-[1.1fr_.9fr] lg:py-20">
      {/* Left side heading aur buttons */}
      <div className="rentflow-reveal max-w-2xl">
        <Badge
          variant="outline"
          className="gap-2 rounded-full border-orange-400/25 bg-orange-500/9 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-orange-200 backdrop-blur-xl"
        >
          <span className="h-2 w-2 rounded-full bg-orange-400 shadow-[0_0_12px_#fb923c]" />
          Your journey starts here
        </Badge>

        <h1 className="mt-6 text-5xl font-black leading-[0.98] tracking-tight [text-shadow:0_8px_35px_rgba(0,0,0,.5)] sm:text-6xl lg:text-7xl">
          More than
          <br />
          just a
          <span className="block bg-linear-to-r from-orange-300 via-orange-500 to-amber-200 bg-clip-text pb-2 text-transparent">
            car rental.
          </span>
        </h1>

        <p className="mt-6 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
          Explore our collection of vehicles, compare rental details and book
          your next journey with confidence.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button
            asChild
            className="rentflow-button h-auto rounded-xl bg-linear-to-r from-orange-500 to-amber-500 px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-orange-500/20 hover:bg-orange-500"
          >
            <Link href="/#fleet">
              Explore our fleet <span aria-hidden="true">↗</span>
            </Link>
          </Button>

          <Button
            asChild
            variant="outline"
            className="h-auto rounded-xl border-white/15 bg-white/6 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-xl hover:border-white/30 hover:bg-white/10 hover:text-white"
          >
            <Link href="/#how-it-works">
              How it works <span aria-hidden="true">→</span>
            </Link>
          </Button>
        </div>

        <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 border-t border-white/10 pt-6">
          {highlights.map(([number, label]) => (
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

      {/* Right side experience panel */}
      <aside className="rentflow-reveal relative hidden lg:block [animation-delay:160ms]">
        <Card className="rentflow-float relative overflow-hidden rounded-[28px] border-white/15 bg-[#11141b]/65 p-6 text-white shadow-2xl shadow-black/40 backdrop-blur-2xl">
          <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-orange-500/12 blur-[80px]" />

          <div className="relative">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-orange-300">
                The RentFlow experience
              </span>
              <Badge
                variant="outline"
                className="rounded-full border-white/10 bg-white/5 px-3 py-1 text-[10px] text-slate-300"
              >
                SIMPLE & CLEAR
              </Badge>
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
                  className="rentflow-card flex items-center gap-4 rounded-2xl border border-white/8 bg-black/20 p-4"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-orange-400/15 bg-orange-500/10 text-xs font-black text-orange-300">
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
        </Card>
      </aside>
    </section>
  );
}