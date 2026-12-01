"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "@/lib/aboutGsap";
import { WordReveal } from "@/components/motion/WordReveal";
import type { Person, Segment } from "@/types/about-page";

export default function AboutTeam({ intro, team }: { intro: Segment[]; team: Person[] }) {
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-p]").forEach((p, i) => {
        gsap.fromTo(p, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.2, ease: "expo.out", delay: (i % 2) * 0.1, scrollTrigger: { trigger: p, start: "top 92%", once: true } });
        gsap.fromTo(p.querySelector("[data-img]"), { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 1.3, ease: "expo.out", delay: (i % 2) * 0.1, scrollTrigger: { trigger: p, start: "top 92%", once: true } });
      });
    }, grid);
    return () => ctx.revert();
  }, []);

  return (
    <section className="layout-container pt-[clamp(6rem,12vw,11rem)] pb-[clamp(5rem,9vw,8rem)]">
      <div className="grid md:grid-cols-2"><span /><WordReveal segments={intro} className="text-[clamp(1.4rem,2.15vw,2.3rem)] leading-[1.08] tracking-[-0.025em]" /></div>
      <div ref={grid} className="mt-[clamp(5rem,9vw,8rem)] grid md:grid-cols-2">
        <span />
        <div className="grid grid-cols-2 gap-x-[0.6vw] gap-y-10 max-md:gap-x-3">
          {team.map((p) => (
            <a key={p.name} data-p href={p.href} target="_blank" rel="noreferrer" className="group block">
              <div data-img className="relative aspect-[4/5] overflow-hidden bg-border">
                <Image src={p.src} alt={p.name} fill sizes="(min-width:768px) 25vw, 50vw" className="object-cover grayscale transition-transform duration-[1200ms] [transition-timing-function:var(--curve-editorial)] group-hover:scale-[1.04]" />
              </div>
              <p className="mt-3 text-[0.85rem] leading-tight">{p.name}</p>
              <p className="text-[0.85rem] leading-tight text-ink-muted">{p.role}</p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
