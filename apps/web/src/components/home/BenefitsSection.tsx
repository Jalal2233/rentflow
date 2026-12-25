// Homepage ka benefits section
// Kaam: RentFlow ke main faide cards me dikhana

import { Card } from "@/components/ui/card";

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

export default function BenefitsSection() {
  return (
    <section id="experience" className="scroll-mt-28 py-14">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-orange-400">
          Why RentFlow
        </p>

        <h2 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">
          Designed around your{" "}
          <span className="text-orange-400">experience.</span>
        </h2>

        <p className="mt-4 text-sm leading-7 text-slate-400">
          Everything you need for a simple and transparent rental experience.
        </p>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {benefits.map((benefit) => (
          <Card
            key={benefit.number}
            className="rentflow-card rounded-3xl border-white/8 bg-[#10131a] p-6 text-white"
          >
            <span className="text-sm font-black tracking-widest text-orange-400">
              {benefit.number}
            </span>

            <div className="my-6 h-px w-12 bg-linear-to-r from-orange-500 to-transparent" />

            <h3 className="text-lg font-bold text-white">{benefit.title}</h3>

            <p className="mt-3 text-sm leading-7 text-slate-400">
              {benefit.description}
            </p>
          </Card>
        ))}
      </div>
    </section>
  );
}