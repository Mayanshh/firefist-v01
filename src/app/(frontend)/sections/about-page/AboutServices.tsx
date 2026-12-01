"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/aboutGsap";
import { Rule } from "@/components/motion/WordReveal";
import type { ServiceItem } from "@/types/about-page";

function Service({ s, n }: { s: ServiceItem; n: number }) {
  const ref = useRef<HTMLElement>(null);
  const vid = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const ctx = gsap.context(() => {
      gsap.from("[data-t]", { yPercent: 110, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 80%", once: true } });
      gsap.from("[data-li]", { opacity: 0, y: 14, duration: 0.9, stagger: 0.04, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 78%", once: true } });
      gsap.fromTo("[data-box]", { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 70%", once: true } });
      gsap.from("[data-n]", { opacity: 0, yPercent: 30, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 60%", once: true } });
    }, el);
    // play only while visible
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? vid.current?.play().catch(() => {}) : vid.current?.pause()), { threshold: 0.2 });
    io.observe(el);
    return () => { ctx.revert(); io.disconnect(); };
  }, []);

  return (
    <article ref={ref} className="relative pb-[clamp(5rem,9vw,8rem)]">
      <Rule />
      <div className="grid gap-6 pt-2 md:grid-cols-2">
        <h2 className="overflow-hidden pb-1 text-[clamp(1.5rem,2.1vw,2.2rem)] leading-none tracking-[-0.025em]"><span data-t className="inline-block">{s.title}</span></h2>
        <div>
          <ul className="columns-2 gap-[2.5vw] text-[0.92rem] leading-[1.55] tracking-[-0.01em]">
            {s.items.map((x) => <li key={x} data-li className="break-inside-avoid">{x}</li>)}
          </ul>
          <div data-box className="relative mt-5 aspect-[1.45/1] overflow-hidden bg-black">
            <video ref={vid} src={s.video} muted loop playsInline preload="none" className="absolute inset-0 h-full w-full object-cover" />
            <button type="button" aria-label="Expand video" className="absolute bottom-3 right-3 grid size-9 place-items-center bg-white text-black transition-transform duration-300 hover:scale-110">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1"><path d="M7 1v3M7 10v3M1 7h3M10 7h3" /></svg>
            </button>
          </div>
        </div>
      </div>
      <span data-n aria-hidden className="pointer-events-none absolute bottom-[clamp(5rem,9vw,8rem)] left-0 select-none text-[clamp(4rem,6vw,5.5rem)] leading-none text-ink/[0.06]">{n}</span>
    </article>
  );
}

export default function AboutServices({ services }: { services: ServiceItem[] }) {
  return (
    <section className="layout-container pt-[clamp(4rem,8vw,7rem)]">
      <p className="mb-3 text-[0.82rem] text-ink-muted">Services</p>
      {services.map((s, i) => <Service key={s.title} s={s} n={i + 1} />)}
    </section>
  );
}
