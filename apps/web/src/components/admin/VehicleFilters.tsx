// Admin vehicles ke search, status filter aur sorting controls
// Kaam: parent page ko selected values bhejna

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Vehicle } from "@/types/vehicle";

export type VehicleStatusFilter = "all" | Vehicle["status"];
export type VehicleSortOption =
  | "default"
  | "price-low"
  | "price-high"
  | "name";

type VehicleFiltersProps = {
  search: string;
  statusFilter: VehicleStatusFilter;
  sort: VehicleSortOption;
  visibleCount: number;
  totalCount: number;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: VehicleStatusFilter) => void;
  onSortChange: (value: VehicleSortOption) => void;
};

const statusOptions = [
  "all",
  "available",
  "maintenance",
  "inactive",
] as const;

export default function VehicleFilters({
  search,
  statusFilter,
  sort,
  visibleCount,
  totalCount,
  onSearchChange,
  onStatusFilterChange,
  onSortChange,
}: VehicleFiltersProps) {
  return (
    <Card className="mt-8 rounded-3xl border-white/7 bg-[#111a2b] p-4 text-white shadow-xl shadow-black/10 backdrop-blur-xl sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search name, brand, model or registration..."
            className="h-auto rounded-2xl border-white/8 bg-[#080f1d] px-4 py-3.5 pr-16 text-sm text-white placeholder:text-slate-600 hover:border-white/15 focus-visible:border-orange-400/60 focus-visible:ring-orange-500/10"
          />

          {search && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => onSearchChange("")}
              className="absolute right-2 top-1/2 h-auto -translate-y-1/2 px-2 py-1 text-xs font-bold text-slate-500 hover:bg-transparent hover:text-white"
            >
              Clear
            </Button>
          )}
        </div>

        {/* Status filters */}
        <div className="flex flex-wrap gap-2">
          {statusOptions.map((status) => (
            <Button
              key={status}
              type="button"
              variant="outline"
              onClick={() => onStatusFilterChange(status)}
              className={`h-auto rounded-xl px-3.5 py-2.5 text-xs font-bold capitalize ${
                statusFilter === status
                  ? "border-orange-400/20 bg-orange-400/10 text-orange-300 hover:bg-orange-400/10 hover:text-orange-300"
                  : "border-white/6 bg-white/3 text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              {status === "all" ? "All vehicles" : status}
            </Button>
          ))}
        </div>

        {/* Sorting */}
        <select
          value={sort}
          onChange={(event) =>
            onSortChange(event.target.value as VehicleSortOption)
          }
          className="rounded-xl border border-white/8 bg-[#080f1d] px-4 py-3 text-xs font-bold text-slate-300 outline-none [color-scheme:dark] focus:border-orange-400/50"
        >
          <option value="default">Default order</option>
          <option value="price-low">Price: low to high</option>
          <option value="price-high">Price: high to low</option>
          <option value="name">Name A-Z</option>
        </select>
      </div>

      <p className="mt-4 border-t border-white/6 pt-4 text-xs text-slate-500">
        Showing{" "}
        <span className="font-bold text-white">{visibleCount}</span> of{" "}
        <span className="font-bold text-white">{totalCount}</span> vehicles
      </p>
    </Card>
  );
}