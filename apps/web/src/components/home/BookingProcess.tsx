// Homepage ka booking process section
// Kaam: customer ko booking ke simple steps samjhana

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const steps = [
  {
    number: "01",
    title: "Explore vehicles",
    description: "Browse available cars and compare daily rental details.",
  },
  {
    number: "02",
    title: "Choose your dates",
    description: "Select your pickup and return schedule.",
  },
  {
    number: "03",
    title: "Send booking request",
    description: "Submit your request for business review.",
  },
  {
    number: "04",
    title: "Receive confirmation",
    description: "Get your booking status after approval.",
  },
];

export default function BookingProcess() {
  return (
    <section id="how-it-works" className="scroll-mt-28 py-14">
      <Card className="relative overflow-hidden rounded-[32px] border-white/10 bg-[#10131a] bg-linear-to-br from-white/7 via-white/2.5 to-orange-500/7 p-6 text-white sm:p-10">
        <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-orange-500/12 blur-[90px]" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-orange-400">
              How it works
            </p>

            <h2 className="mt-3 max-w-xl text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl">
              Booking your next drive,{" "}
              <span className="text-orange-400">made simple.</span>
            </h2>
          </div>

          <Button
            asChild
            className="rentflow-button h-auto w-fit rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-500/20 hover:bg-orange-400"
          >
            <Link href="/#fleet">
              Start exploring <span aria-hidden="true">↗</span>
            </Link>
          </Button>
        </div>

        <div className="relative mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <div
              key={step.number}
              className="rentflow-card rounded-3xl border border-white/8 bg-black/30 p-5"
            >
              <span className="text-sm font-black tracking-widest text-orange-400">
                {step.number}
              </span>

              <h3 className="mt-8 text-base font-bold text-white">
                {step.title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </section>
  );
}