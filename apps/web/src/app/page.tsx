// RentFlow homepage
// Kaam: tamam homepage components ko ek page par jorna

import Navbar from "@/components/home/Navbar";
import HeroSection from "@/components/home/HeroSection";
import FleetSection from "@/components/home/FleetSection";
import BenefitsSection from "@/components/home/BenefitsSection";
import BookingProcess from "@/components/home/BookingProcess";
import Footer from "@/components/home/Footer";

export default function HomePage() {
  return (
    <main className="rentflow-page relative min-h-screen overflow-hidden bg-[#07090d] text-white selection:bg-orange-500/30">
      {/* Car image main background me */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[680px] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/hero-car.webp"
          alt=""
          aria-hidden="true"
          className="rentflow-hero-image h-full w-full object-cover object-[64%_58%] brightness-110 contrast-110"
        />

        <div className="absolute inset-0 bg-linear-to-r from-[#07090d] via-[#07090d]/60 to-[#07090d]/10" />
        <div className="absolute inset-0 bg-linear-to-b from-[#07090d]/30 via-transparent to-[#07090d]" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6">
        <Navbar />
        <HeroSection />
        <FleetSection />
        <BenefitsSection />
        <BookingProcess />
      </div>

      <div className="relative">
        <Footer />
      </div>
    </main>
  );
}