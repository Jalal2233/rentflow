// Admin dashboard ka reusable statistic card
// Kaam: label, value, description aur progress bar dikhana

import { Card } from "@/components/ui/card";

type StatCardProps = {
  label: string;
  value: number | string;
  description: string;
  colorClass: string;
  percentage?: number;
};

export default function StatCard({
  label,
  value,
  description,
  colorClass,
  percentage,
}: StatCardProps) {
  return (
    <Card className="rounded-3xl border-white/7 bg-[#111a2b] p-5 text-white shadow-xl shadow-black/10 backdrop-blur-xl transition hover:-translate-y-1 hover:border-white/15">
      <p className="text-sm font-semibold text-slate-400">{label}</p>

      <p className={`mt-3 text-4xl font-black ${colorClass}`}>
        {value}
      </p>

      <p className="mt-2 text-xs text-slate-500">{description}</p>

      {percentage !== undefined && (
        <div className="mt-5 h-1 overflow-hidden rounded-full bg-white/6">
          <div
            className="h-full rounded-full bg-orange-400 transition-all duration-700"
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
      )}
    </Card>
  );
}