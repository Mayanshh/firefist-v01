"use client";

import Link from "next/link";
import type { FooterData } from "@/types/footer";
import { LocationClockDial } from "./LocationClockDial";

interface FooterClientProps {
  data: FooterData;
}

export function FooterClient({ data }: FooterClientProps) {
  return (
    <footer id="contact" className="w-full min-h-screen bg-[#050505] text-[#FFFFFF] px-6 sm:px-8 md:px-10 pt-12 pb-8">
      {/* Top Band: Locations Label + City Columns & 24-Hour Dials */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 pb-16 md:pb-24">
        <div className="lg:col-span-6">
          <h2 className="font-display text-2xl sm:text-3xl tracking-[-0.04em] text-white">
            {data.locationsHeading}
          </h2>
        </div>

        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-12 sm:gap-8">
          {data.locations.map((loc) => (
            <div key={loc.id} className="flex flex-col items-start">
              <h3 className="font-sans text-sm font-medium text-white tracking-tight">
                {loc.city}
              </h3>
              <p className="mt-2 font-sans text-xs leading-relaxed text-[#8E8E93]">
                {loc.addressLine1}
                <br />
                {loc.addressLine2}
              </p>

              <div className="mt-8 w-36 sm:w-56">
                <LocationClockDial city={loc.city} timeZone={loc.timeZone} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Middle Band: Tagline + Navigation & Social Columns */}
      <div className="border-t border-white/15 pb-20 md:pb-28 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8">
        <div className="lg:col-span-6">
          <p className="font-display text-xl sm:text-2xl leading-[1.15] tracking-[-0.03em] text-white">
            {data.taglinePrimary}
          </p>
          <p className="font-display text-xl sm:text-2xl leading-[1.15] tracking-[-0.03em] text-[#78787D]">
            {data.taglineSecondary}
          </p>
        </div>

        <div className="lg:col-span-6 grid grid-cols-2 gap-8">
          {/* Site Navigation */}
          <ul className="flex flex-col gap-1.5">
            {data.navLinks.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className="inline-block font-sans text-xs sm:text-sm text-white/90 hover:text-white transition-colors duration-200"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* External / Social Links */}
          <ul className="flex flex-col gap-1.5">
            {data.socialLinks.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="group inline-flex items-center gap-1 font-sans text-xs sm:text-sm text-white/90 hover:text-white transition-colors duration-200"
                >
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className="text-[11px] text-white/70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  >
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom Band: Contact & Legal Links */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-end gap-6 lg:gap-8">
        <div className="lg:col-span-6">
          <p className="font-sans text-xs text-[#8E8E93]">{data.contactLabel}</p>
          <a
            href={`mailto:${data.contactEmail}`}
            className="mt-0.5 inline-block font-sans text-xs sm:text-sm text-white hover:underline underline-offset-4"
          >
            {data.contactEmail}
          </a>
        </div>

        <div className="lg:col-span-6 grid grid-cols-2 gap-8">
          <div>
            {data.legalLinks[0] && (
              <Link
                href={data.legalLinks[0].href}
                className="font-sans text-xs text-white/85 hover:text-white transition-colors duration-200"
              >
                {data.legalLinks[0].label}
              </Link>
            )}
          </div>
          <div>
            {data.legalLinks[1] && (
              <Link
                href={data.legalLinks[1].href}
                className="font-sans text-xs text-white/85 hover:text-white transition-colors duration-200"
              >
                {data.legalLinks[1].label}
              </Link>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}