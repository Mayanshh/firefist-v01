"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/aboutGsap";
import type { Segment } from "@/types/about-page";

/** Word-by-word masked rise (words land at slightly different heights, like the reference). */
export function WordReveal({ segments, className = "" }: { segments: Segment[]; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll("[data-w]"),
        { yPercent: 115, rotate: 4 },
        { yPercent: 0, rotate: 0, duration: 1.15, ease: "expo.out", stagger: 0.022, scrollTrigger: { trigger: el, start: "top 90%", once: true } }
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <p ref={ref} className={className}>
      {segments.map((s, i) =>
        s.t.split(" ").filter(Boolean).map((w, j) => (
          <span key={`${i}-${j}`} className={`inline-block overflow-hidden pb-[0.14em] -mb-[0.14em] align-top ${s.muted ? "text-ink-muted" : ""}`}>
            <span data-w className="inline-block origin-bottom-left will-change-transform">{w}&nbsp;</span>
          </span>
        ))
      )}
    </p>
  );
}

/** A 1px rule that draws itself left → right. */
export function Rule({ className = "", delay = 0 }: { className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(ref.current, { scaleX: 0 }, { scaleX: 1, duration: 1.6, delay, ease: "expo.out", scrollTrigger: { trigger: ref.current, start: "top 95%", once: true } });
    });
    return () => ctx.revert();
  }, [delay]);
  return <div ref={ref} className={`h-px w-full origin-left bg-border ${className}`} />;
}
