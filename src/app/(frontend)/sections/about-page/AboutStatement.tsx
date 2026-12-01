"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/aboutGsap";
import { WordReveal } from "@/components/motion/WordReveal";
import type { Segment } from "@/types/about-page";

export default function AboutStatement({ text, video }: { text: Segment[]; video: string }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // slow vertical parallax of the footage inside its frame
      gsap.fromTo("[data-vid]", { yPercent: -7, scale: 1.12 }, {
        yPercent: 7, scale: 1.12, ease: "none",
        scrollTrigger: { trigger: box.current, start: "top bottom", end: "bottom top", scrub: true },
      });
      gsap.fromTo(box.current, { clipPath: "inset(0 0 100% 0)" }, {
        clipPath: "inset(0 0 0% 0)", duration: 1.6, ease: "expo.out",
        scrollTrigger: { trigger: box.current, start: "top 92%", once: true },
      });
    }, box);
    return () => ctx.revert();
  }, []);

  return (
    <section className="layout-container pt-[clamp(7rem,16vw,15rem)]">
      <WordReveal segments={text} className="text-[clamp(1.4rem,2.15vw,2.3rem)] leading-[1.08] tracking-[-0.025em]" />
      <div ref={box} className="relative mt-5 aspect-[16/7.2] w-full overflow-hidden bg-ink max-md:aspect-[4/3]">
        <video data-vid src={video} autoPlay muted loop playsInline preload="metadata" className="absolute inset-0 h-full w-full object-cover will-change-transform" />
      </div>
    </section>
  );
}
