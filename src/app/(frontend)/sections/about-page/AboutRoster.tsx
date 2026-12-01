"use client";

import { useState } from "react";
import Image from "next/image";
import type { RosterItem } from "@/types/about-page";

export default function AboutRoster({ title, bg, items }: { title: string[]; bg: string; items: RosterItem[] }) {
  const [a, setA] = useState(0);
  return (
    <section className="relative isolate min-h-svh overflow-hidden bg-black text-white">
      <Image src={bg} alt="" fill sizes="100vw" className="-z-20 object-cover opacity-70 [filter:grayscale(.6)_contrast(1.05)]" />
      <div className="absolute inset-0 -z-10 bg-[#6d6a85]/40 mix-blend-multiply" />
      <div className="layout-container grid min-h-svh gap-10 py-[1.1rem] md:grid-cols-2">
        <div className="flex flex-col justify-between">
          <p className="text-[0.78rem]">Talent Roster</p>
          <div className="relative aspect-[4/5] w-[min(70%,23vw)] overflow-hidden max-md:w-[55%]">
            {items.map((it, i) => (
              <Image key={i} src={it.src} alt={it.label} fill sizes="25vw" className="object-cover grayscale transition-[clip-path,transform] duration-[900ms] [transition-timing-function:var(--curve-editorial)]"
                style={{ clipPath: a === i ? "inset(0 0 0 0)" : "inset(100% 0 0 0)", transform: a === i ? "scale(1)" : "scale(1.1)", zIndex: a === i ? 2 : 1 }} />
            ))}
          </div>
        </div>
        <div className="flex flex-col pt-[8vh]">
          <h2 className="text-[clamp(2rem,3.4vw,3.6rem)] leading-[1.02] tracking-[-0.03em]">{title.map((l) => <span key={l} className="block">{l}</span>)}</h2>
          <ul className="mt-auto pb-2 pt-[14vh]" onMouseLeave={() => setA(a)}>
            {items.map((it, i) => (
              <li key={it.label} onMouseEnter={() => setA(i)} className="relative cursor-default border-t border-white/30 py-[0.7rem] text-[0.9rem] tracking-[-0.01em]">
                <span className={`inline-block transition-[opacity,transform] duration-500 ${a === i ? "translate-x-2 opacity-100" : "opacity-70"}`}>{it.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
