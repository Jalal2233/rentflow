"use client";

// Premium dark vehicle form
// Kaam: owner se car ki details aur images lena

import { useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  createBusinessVehicle,
  getVehicleImageUrl,
  updateBusinessVehicle,
} from "@/lib/vehicle-api";
import type { Vehicle } from "@/types/vehicle";

type VehicleFormProps = {
  vehicle?: Vehicle | null;
  onSaved: () => void;
  onCancel: () => void;
};

const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-medium text-white outline-none transition placeholder:text-slate-500 hover:border-white/20 focus:border-orange-400 focus:bg-white/[0.06] focus:ring-4 focus:ring-orange-500/10 [color-scheme:dark]";

const allowedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </span>
      {children}
    </label>
  );
}

function SectionHeading({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-5 flex items-start gap-3.5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-400/20 bg-orange-500/10 text-sm font-black text-orange-300">
        {number}
      </div>
      <div>
        <h3 className="text-lg font-black tracking-tight text-white">
          {title}
        </h3>
        <p className="mt-0.5 text-sm text-slate-400">{description}</p>
      </div>
    </div>
  );
}

export default function VehicleForm({
  vehicle,
  onSaved,
  onCancel,
}: VehicleFormProps) {
  const [form, setForm] = useState({
    name: vehicle?.name ?? "",
    brand: vehicle?.brand ?? "",
    model: vehicle?.model ?? "",
    year: vehicle?.year?.toString() ?? "2024",
    registrationNumber: vehicle?.registrationNumber ?? "",
    category: vehicle?.category ?? "sedan",
    transmission: vehicle?.transmission ?? "automatic",
    fuelType: vehicle?.fuelType ?? "petrol",
    seats: vehicle?.seats?.toString() ?? "5",
    dailyRate: vehicle?.dailyRate?.toString() ?? "",
    securityDeposit: vehicle?.securityDeposit?.toString() ?? "",
    features: vehicle?.features?.join(", ") ?? "AC",
    status: vehicle?.status ?? "available",
  });

  const [images, setImages] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [dragging, setDragging] = useState(false);

  // Select ki hui images ka preview banana
  const imagePreviews = useMemo(
    () =>
      images.map((image) => ({
        name: image.name,
        url: URL.createObjectURL(image),
      })),
    [images],
  );

  // Preview links memory se saaf karna
  useEffect(() => {
    return () => {
      imagePreviews.forEach((preview) =>
        URL.revokeObjectURL(preview.url),
      );
    };
  }, [imagePreviews]);

  function updateField(name: string, value: string) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  // Images ki type, size aur count check karna
  function selectImages(files: FileList | null) {
    if (!files) return;

    const selectedFiles = Array.from(files);
    setError("");

    if (selectedFiles.length > 8) {
      setError("You can upload a maximum of 8 photos.");
      return;
    }

    const invalidType = selectedFiles.find(
      (file) => !allowedImageTypes.includes(file.type),
    );

    if (invalidType) {
      setError("Only JPG, JPEG, PNG and WebP images are allowed.");
      return;
    }

    const oversizedFile = selectedFiles.find(
      (file) => file.size > 5 * 1024 * 1024,
    );

    if (oversizedFile) {
      setError("Each photo must be 5 MB or smaller.");
      return;
    }

    setImages(selectedFiles);
  }

  // Form backend ko bhejna
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value.trim());
      });

      images.forEach((image) => {
        formData.append("images", image);
      });

      if (vehicle) {
        await updateBusinessVehicle(vehicle._id, formData);
      } else {
        await createBusinessVehicle(formData);
      }

      onSaved();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Could not save the car. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0b1120] shadow-2xl shadow-black/40"
    >
      {/* Form header */}
      <div className="relative overflow-hidden border-b border-white/10 bg-[#101827] px-6 py-7 text-white sm:px-8">
        <div className="pointer-events-none absolute -right-20 -top-28 h-64 w-64 rounded-full bg-orange-500/20 blur-[90px]" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-56 w-56 rounded-full bg-blue-500/10 blur-[90px]" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-400/20 bg-orange-400/10 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.22em] text-orange-300">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
              Fleet management
            </span>

            <h2 className="mt-4 text-3xl font-black tracking-tight">
              {vehicle ? "Edit vehicle" : "Add a new vehicle"}
            </h2>

            <p className="mt-2 max-w-lg text-sm leading-6 text-slate-400">
              {vehicle
                ? "Keep your vehicle information accurate and up to date."
                : "Create a complete vehicle profile and get it ready for bookings."}
            </p>
          </div>

          <div className="w-fit rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 backdrop-blur-xl">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              {vehicle ? "Registration" : "Fleet status"}
            </p>
            <p className="mt-1 text-sm font-bold text-white">
              {vehicle ? vehicle.registrationNumber : "New vehicle"}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-9 p-5 sm:p-7">
        {error && (
          <div className="rounded-2xl border border-red-400/20 bg-red-500/10 px-5 py-4 text-sm font-semibold text-red-200">
            {error}
          </div>
        )}

        {/* Vehicle details */}
        <section>
          <SectionHeading
            number="01"
            title="Vehicle details"
            description="Start with the basic identity of your vehicle."
          />

          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Car name">
              <input
                className={inputClass}
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                placeholder="Toyota Corolla GLi"
                required
              />
            </Field>

            <Field label="Registration number">
              <input
                className={inputClass}
                value={form.registrationNumber}
                onChange={(event) =>
                  updateField("registrationNumber", event.target.value)
                }
                placeholder="LEA-2002"
                required
              />
            </Field>

            <Field label="Brand">
              <input
                className={inputClass}
                value={form.brand}
                onChange={(event) => updateField("brand", event.target.value)}
                placeholder="Toyota"
                required
              />
            </Field>

            <Field label="Model">
              <input
                className={inputClass}
                value={form.model}
                onChange={(event) => updateField("model", event.target.value)}
                placeholder="Corolla"
                required
              />
            </Field>

            <Field label="Manufacturing year">
              <input
                className={inputClass}
                type="number"
                min="2000"
                max="2100"
                value={form.year}
                onChange={(event) => updateField("year", event.target.value)}
                required
              />
            </Field>

            <Field label="Passenger seats">
              <input
                className={inputClass}
                type="number"
                min="2"
                max="15"
                value={form.seats}
                onChange={(event) => updateField("seats", event.target.value)}
                required
              />
            </Field>
          </div>
        </section>

        <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

        {/* Specifications */}
        <section>
          <SectionHeading
            number="02"
            title="Specifications"
            description="Define the vehicle category and technical details."
          />

          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Vehicle category">
              <select
                className={inputClass}
                value={form.category}
                onChange={(event) =>
                  updateField("category", event.target.value)
                }
              >
                <option value="economy">Economy</option>
                <option value="sedan">Sedan</option>
                <option value="suv">SUV</option>
                <option value="luxury">Luxury</option>
                <option value="van">Van</option>
              </select>
            </Field>

            <Field label="Transmission">
              <select
                className={inputClass}
                value={form.transmission}
                onChange={(event) =>
                  updateField("transmission", event.target.value)
                }
              >
                <option value="manual">Manual</option>
                <option value="automatic">Automatic</option>
              </select>
            </Field>

            <Field label="Fuel type">
              <select
                className={inputClass}
                value={form.fuelType}
                onChange={(event) =>
                  updateField("fuelType", event.target.value)
                }
              >
                <option value="petrol">Petrol</option>
                <option value="diesel">Diesel</option>
                <option value="hybrid">Hybrid</option>
                <option value="electric">Electric</option>
              </select>
            </Field>

            <Field label="Booking status">
              <select
                className={inputClass}
                value={form.status}
                onChange={(event) => updateField("status", event.target.value)}
              >
                <option value="available">Available</option>
                <option value="maintenance">Maintenance</option>
                <option value="inactive">Inactive</option>
              </select>
            </Field>
          </div>
        </section>

        <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

        {/* Pricing */}
        <section>
          <SectionHeading
            number="03"
            title="Pricing & features"
            description="Set your rental price and vehicle facilities."
          />

          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Daily rent (PKR)">
              <input
                className={inputClass}
                type="number"
                min="1"
                value={form.dailyRate}
                onChange={(event) =>
                  updateField("dailyRate", event.target.value)
                }
                placeholder="8000"
                required
              />
            </Field>

            <Field label="Security deposit (PKR)">
              <input
                className={inputClass}
                type="number"
                min="0"
                value={form.securityDeposit}
                onChange={(event) =>
                  updateField("securityDeposit", event.target.value)
                }
                placeholder="40000"
                required
              />
            </Field>
          </div>

          <div className="mt-5">
            <Field label="Vehicle features">
              <input
                className={inputClass}
                value={form.features}
                onChange={(event) =>
                  updateField("features", event.target.value)
                }
                placeholder="AC, Reverse Camera, Bluetooth"
              />
            </Field>
            <p className="mt-2 text-xs text-slate-500">
              Separate multiple features with commas.
            </p>
          </div>
        </section>

        <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

        {/* Saved photos */}
        {vehicle?.images?.length ? (
          <section>
            <SectionHeading
              number="04"
              title="Current photos"
              description="These photos are already saved for this vehicle."
            />

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {vehicle.images.map((image) => {
                const imageUrl = getVehicleImageUrl(image);

                return imageUrl ? (
                  <div
                    key={image}
                    className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imageUrl}
                      alt={vehicle.name}
                      className="h-32 w-full object-cover transition duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 pb-3 pt-8">
                      <span className="text-xs font-bold text-white">
                        Saved photo
                      </span>
                    </div>
                  </div>
                ) : null;
              })}
            </div>
          </section>
        ) : null}

        {/* Image upload */}
        <section>
          <SectionHeading
            number={vehicle?.images?.length ? "05" : "04"}
            title={vehicle ? "Replace photos" : "Vehicle photos"}
            description="Upload high-quality photos to showcase your vehicle."
          />

          <label
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              selectImages(event.dataTransfer.files);
            }}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-[1.5rem] border-2 border-dashed px-5 py-10 text-center transition ${
              dragging
                ? "border-orange-400 bg-orange-500/10"
                : "border-white/15 bg-white/[0.03] hover:border-orange-400/60 hover:bg-orange-500/[0.04]"
            }`}
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500 text-3xl font-light text-white shadow-xl shadow-orange-500/20">
              +
            </span>

            <span className="mt-4 text-lg font-black text-white">
              {dragging ? "Drop your photos here" : "Upload vehicle photos"}
            </span>

            <span className="mt-2 text-sm text-slate-400">
              Drag and drop your images or{" "}
              <span className="font-bold text-orange-300">browse files</span>
            </span>

            <span className="mt-4 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              JPG, JPEG, PNG or WebP · Maximum 8 photos · 5 MB each
            </span>

            <input
              className="hidden"
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              multiple
              onChange={(event) => selectImages(event.target.files)}
            />
          </label>

          {vehicle && images.length === 0 && (
            <p className="mt-3 text-xs text-slate-400">
              Leave this empty if you want to keep the current photos.
            </p>
          )}

          {imagePreviews.length > 0 && (
            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                  Selected photos
                </p>
                <span className="rounded-full bg-orange-500/10 px-3 py-1 text-xs font-bold text-orange-300">
                  {imagePreviews.length} / 8 selected
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {imagePreviews.map((preview) => (
                  <figure
                    key={preview.url}
                    className="group overflow-hidden rounded-2xl border border-white/10 bg-[#101827]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={preview.url}
                      alt={preview.name}
                      className="h-32 w-full object-cover transition duration-700 group-hover:scale-110"
                    />
                    <figcaption className="truncate px-3 py-3 text-xs font-semibold text-white">
                      {preview.name}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Buttons */}
        <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="hidden text-xs text-slate-500 sm:block">
            Please review all details before saving.
          </p>

          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onCancel}
              disabled={saving}
              className="rounded-full border border-white/10 bg-white/[0.04] px-7 py-3 text-sm font-bold text-slate-300 transition hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-3 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-8 py-3 text-sm font-black text-white shadow-lg shadow-orange-500/25 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Saving vehicle...
                </>
              ) : vehicle ? (
                "Update vehicle →"
              ) : (
                "Add vehicle →"
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}