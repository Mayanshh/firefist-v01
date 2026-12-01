"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger } from "@/lib/aboutGsap";
import type { HeroScene } from "@/types/about-page";

const tilt = (x: number, y: number) =>
  `perspective(1100px) rotateY(${x < 50 ? 7 : -7}deg) rotateX(${y < 50 ? -3 : 3}deg)`;

const chars = (t: string) => [...t].map((c) => `<span style="display:inline-block;white-space:pre">${c}</span>`).join("");

export default function AboutHero({ scenes }: { scenes: HeroScene[] }) {
  const root = useRef<HTMLElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const pre = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: reduce)", () => { gsap.set(pre.current, { autoAlpha: 0 }); });

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = (n: number) => gsap.utils.toArray<HTMLElement>(`[data-scene="${n}"] [data-card]`);
      const N = scenes.length;
      const H = () => window.innerHeight;
      const st = { cur: 0, target: 0, busy: true };
      const w = word.current!;

      // everything off-stage + preloader covering the hero
      scenes.forEach((_, n) => gsap.set(q(n), { y: H() * 1.2, autoAlpha: 0 }));
      w.innerHTML = chars(scenes[0].word);
      gsap.set(w.children, { autoAlpha: 0 });

      const enter = (n: number, dir: number) =>
        gsap.fromTo(q(n),
          { y: dir * H() * 1.15, rotationX: dir * 28, rotationY: () => gsap.utils.random(-25, 25), autoAlpha: 1 },
          { y: 0, rotationX: 0, rotationY: 0, duration: 1.7, ease: "expo.out", stagger: { each: 0.07, from: "random" } });

      const exit = (n: number, dir: number) =>
        gsap.to(q(n), {
          y: -dir * H() * 1.15, rotationX: -dir * 35, rotationY: () => gsap.utils.random(-70, 70), duration: 1.15, ease: "power3.in",
          stagger: { each: 0.045, from: "random" }, autoAlpha: 0, onComplete: () => { gsap.set(q(n), { y: H() * 1.2 }); },
        });

      const wordOut = () => gsap.to(w.children, { autoAlpha: 0, filter: "blur(6px)", y: -6, duration: 0.4, ease: "power2.in", stagger: 0.025 });
      const wordIn = (t: string) => {
        w.innerHTML = chars(t);
        return gsap.fromTo(w.children, { autoAlpha: 0, filter: "blur(8px)", y: 10 }, { autoAlpha: 1, filter: "blur(0px)", y: 0, duration: 0.9, ease: "expo.out", stagger: 0.035 });
      };

      const goTo = (n: number) => {
        st.target = n;
        if (st.busy || n === st.cur) return;
        st.busy = true;
        const dir = n > st.cur ? 1 : -1, from = st.cur;
        const tl = gsap.timeline({ onComplete: () => { st.cur = n; st.busy = false; if (st.target !== st.cur) goTo(st.target); } });
        tl.add(exit(from, dir), 0).add(wordOut(), 0).add(() => { wordIn(scenes[n].word); enter(n, dir); }, 0.55).to({}, { duration: 1.1 });
      };

      // ---- page-load sequence: grey "oui will" rolls in, fades, scene 1 rises, word fades in
      const p = pre.current!;
      const pt = p.querySelector("[data-pre]")!;
      pt.innerHTML = chars("oui will");
      gsap.set(p, { autoAlpha: 1 });
      gsap.timeline({ onComplete: () => { st.busy = false; goTo(st.target); } })
        .fromTo(pt.children, { yPercent: 110, rotationX: -80, autoAlpha: 0 }, { yPercent: 0, rotationX: 0, autoAlpha: 1, duration: 0.9, ease: "expo.out", stagger: 0.05 })
        .to(p, { autoAlpha: 0, duration: 0.5, ease: "power2.inOut" }, "+=0.6")
        .add(() => { enter(0, 1); }, "<0.1")
        .fromTo(w.children, { autoAlpha: 0, filter: "blur(8px)" }, { autoAlpha: 1, filter: "blur(0px)", duration: 1.1, ease: "power2.out", stagger: 0.04 }, "<0.7")
        .to({}, { duration: 1.2 });

      // ---- scroll: pinned; each third of the pin plays the next scene
      const trig = ScrollTrigger.create({
        trigger: root.current, start: "top top", end: `+=${N * 85}%`, pin: true, anticipatePin: 1,
        onUpdate: (s) => goTo(Math.min(N - 1, Math.floor(s.progress * N))),
      });

      // pointer parallax on the inner layers
      const inners = gsap.utils.toArray<HTMLElement>("[data-inner]");
      const qx = inners.map((e) => gsap.quickTo(e, "x", { duration: 1.1, ease: "power3.out" }));
      const qy = inners.map((e) => gsap.quickTo(e, "y", { duration: 1.1, ease: "power3.out" }));
      const move = (e: PointerEvent) => {
        const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
        inners.forEach((_, i) => { const d = 10 + (i % 5) * 5; qx[i](-nx * d); qy[i](-ny * d); });
      };
      addEventListener("pointermove", move, { passive: true });

      return () => { removeEventListener("pointermove", move); trig.kill(); };
    });

    return () => mm.revert();
  }, [scenes]);

  return (
    <section ref={root} aria-label="Values" className="relative h-svh w-full overflow-hidden bg-surface">
      {scenes.map((sc, n) => (
        <div key={sc.word} data-scene={n} className="absolute inset-0 [perspective:1400px]">
          {sc.cards.map((c, i) => (
            <div
              key={i}
              data-card
              className={`absolute will-change-transform ${c.front ? "z-20" : "z-0"} ${c.mobile ? "" : "max-md:hidden"} ${n === 0 ? "" : "invisible"}`}
              style={{ left: `${c.x}%`, top: `${c.y}%`, width: `clamp(4.5rem, ${c.w}vw, 26rem)`, aspectRatio: `1 / ${c.ar}` }}
            >
              <div data-inner className="relative h-full w-full will-change-transform">
                <div className="relative h-full w-full overflow-hidden rounded-[2px]" style={{ transform: tilt(c.x, c.y) }}>
                  <Image src={c.src} alt="" fill sizes="26vw" priority={n === 0} className="object-cover" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ))}

      <h1 className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
        <span ref={word} className="font-display text-[clamp(2.1rem,3.3vw,3.8rem)] font-normal leading-none tracking-[-0.035em] will-change-transform">{scenes[0].word}</span>
      </h1>

      {/* preloader (covers the hero until the intro plays; hidden for reduced motion) */}
      <div ref={pre} className="absolute inset-0 z-30 grid place-items-center bg-surface">
        <span data-pre className="text-[0.95rem] font-medium tracking-[-0.01em] text-[#b9b9b9] [perspective:600px]">oui will</span>
      </div>
    </section>
  );
}
