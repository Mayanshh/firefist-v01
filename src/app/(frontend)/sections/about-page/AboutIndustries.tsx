"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { WordReveal, Rule } from "@/components/motion/WordReveal";
import type { Segment } from "@/types/about-page";

export default function AboutIndustries({ intro, items }: { intro: Segment[]; items: { label: string; src: string }[] }) {
  const [active, setActive] = useState(0);
  const rows = useRef<(HTMLLIElement | null)[]>([]);

  // activate the row crossing the middle of the viewport (works for scroll AND hover)
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: "-48% 0px -48% 0px" }
    );
    rows.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, []);

  return (
    <section className="layout-container pt-[clamp(6rem,14vw,13rem)]">
      <Rule />
      <div className="grid gap-8 pt-4 md:grid-cols-2">
        <p className="text-[0.82rem] text-ink-muted">Industries</p>
        <WordReveal segments={intro} className="text-[clamp(1.4rem,2.15vw,2.3rem)] leading-[1.08] tracking-[-0.025em]" />
      </div>

      <div className="mt-[clamp(5rem,10vw,9rem)] grid gap-10 md:grid-cols-2">
        <div className="md:sticky md:top-24 md:self-start">
          <div className="relative aspect-[3/4] w-full max-w-[min(100%,24vw)] overflow-hidden max-md:max-w-[60%]">
            {items.map((it, i) => (
              <Image key={i} src={it.src} alt={it.label} fill sizes="25vw"
                className="object-cover transition-[clip-path,transform] duration-[900ms] [transition-timing-function:var(--curve-editorial)]"
                style={{ clipPath: active === i ? "inset(0 0 0 0)" : "inset(0 0 100% 0)", transform: active === i ? "scale(1)" : "scale(1.12)", zIndex: active === i ? 2 : 1 }} />
            ))}
          </div>
        </div>
        <ul className="pb-24 pt-[8vh]">
          {items.map((it, i) => (
            <li key={it.label} ref={(el) => { rows.current[i] = el; }} data-i={i} onMouseEnter={() => setActive(i)}
              className="cursor-default py-[0.95rem] text-[0.92rem] tracking-[-0.01em]">
              <span className={`transition-colors duration-500 ${active === i ? "text-ink" : "text-ink-muted"}`}>{it.label}</span>
              <Rule className="mt-[0.95rem]" delay={i * 0.08} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
