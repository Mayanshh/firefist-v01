"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { CSSProperties, ElementType, ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { ServiceItem, ServiceTone, ServicesData } from "@/types/services-page";
import { ServiceShape } from "./ServiceShape";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface ServicesClientProps {
  data: ServicesData;
}

// ============================================
// TUNING
// ============================================

const CONFIG = {
  hero: { duration: 1.4, ease: "expo.out", stagger: 0.08, delay: 0.15 },
  /** Panel text/rules play once when a panel is this far up the screen. */
  panel: { start: "top 70%", duration: 1.2, ease: "expo.out", stagger: 0.07 },
  /** The covered panel steps back as the next one slides over it. */
  stack: { scale: 0.94, radius: 24, shade: 0.55 },
};

/** Parked offset for rolling text (> 100% + mask padding). */
const OFFSET = 130;
const MASK_PAD = "0.12em";
const HIDDEN = { visibility: "hidden" } as const;

const TONE: Record<ServiceTone, string> = {
  light: "bg-surface-elevated text-ink",
  dark: "bg-ink text-surface",
  muted: "bg-surface text-ink",
};

type Group = "hero" | "panel" | "process" | "cta";

// ============================================
// SMALL PIECES
// ============================================

/** Masked line that rolls up into view (GSAP drives yPercent). */
function Roll({
  group,
  as: Tag = "span",
  className = "",
  children,
}: {
  group: Group;
  as?: ElementType;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className="block overflow-hidden"
      style={{ paddingBlock: MASK_PAD, marginBlock: `-${MASK_PAD}` }}
    >
      <Tag
        data-roll
        data-group={group}
        className={`block ${className}`}
        style={HIDDEN}
      >
        {children}
      </Tag>
    </span>
  );
}

const pad = (v: number) => String(v).padStart(2, "0");

const MONO =
  "font-mono text-[clamp(0.65rem,0.75vw,0.85rem)] uppercase tracking-[0.06em]";

// ============================================
// COMPONENT
// ============================================

export function ServicesClient({ data }: ServicesClientProps) {
  const { hero, services, process, cta } = data;
  const rootRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia(root);

    mm.add(
      {
        wide: "(min-width: 768px) and (min-height: 600px)",
        reduce: "(prefers-reduced-motion: reduce)",
      },
      (ctx) => {
        const { wide, reduce } = ctx.conditions as {
          wide: boolean;
          reduce: boolean;
        };

        const group = (g: Group) =>
          q(`[data-roll][data-group="${g}"]`) as HTMLElement[];
        const panels = q("[data-panel]") as HTMLElement[];
        const inners = q("[data-inner]") as HTMLElement[];
        const shades = q("[data-shade]") as HTMLElement[];
        const rules = q("[data-rule]") as HTMLElement[];
        const dots = q("[data-dot]") as HTMLElement[];
        const proc = q("[data-process]")[0] as HTMLElement | undefined;
        const line = q("[data-process-line]")[0] as HTMLElement | undefined;
        const ctaEl = q("[data-cta]")[0] as HTMLElement | undefined;

        // ---------- initial state ----------
        gsap.set(q("[data-roll]"), { yPercent: OFFSET, autoAlpha: 1 });
        gsap.set(rules, { scaleX: 0, transformOrigin: "0% 50%" });
        if (line) gsap.set(line, { scaleX: 0, transformOrigin: "0% 50%" });

        // ---------- reduced motion: everything visible, nothing scrubbed ----------
        if (reduce) {
          gsap.set(q("[data-roll]"), { yPercent: 0 });
          gsap.set(rules, { scaleX: 1 });
          if (line) gsap.set(line, { scaleX: 1 });
          dots.forEach((d) => (d.dataset.on = "true"));
          panels.forEach((p) => p.style.setProperty("--p", "1"));
          return;
        }

        // ---------- hero ----------
        const H = CONFIG.hero;
        gsap.to(group("hero"), {
          yPercent: 0,
          duration: H.duration,
          ease: H.ease,
          stagger: H.stagger,
          delay: H.delay,
        });

        // ---------- service panels ----------
        const P = CONFIG.panel;
        panels.forEach((panel, i) => {
          const rolls = panel.querySelectorAll("[data-roll]");
          const lines = panel.querySelectorAll("[data-rule]");

          // Text + rules play once as the panel arrives
          ScrollTrigger.create({
            trigger: panel,
            start: P.start,
            once: true,
            onEnter: () => {
              gsap.to(rolls, {
                yPercent: 0,
                duration: P.duration,
                ease: P.ease,
                stagger: P.stagger,
              });
              gsap.to(lines, {
                scaleX: 1,
                duration: 1.4,
                ease: "expo.inOut",
                stagger: 0.08,
                delay: 0.25,
              });
            },
          });

          // Shape progress: 0 -> 1 while the panel slides up, then holds
          const setP = (v: number) =>
            panel.style.setProperty("--p", v.toFixed(3));
          ScrollTrigger.create({
            trigger: panel,
            start: "top bottom",
            end: "top top",
            onUpdate: (self) => setP(self.progress),
            onRefresh: (self) => setP(self.progress),
            onLeave: () => setP(1),
          });

          // Stack: this panel steps back as the next one slides over it
          if (wide && i < panels.length - 1) {
            const S = CONFIG.stack;
            const next = panels[i + 1];
            const st = {
              trigger: next,
              start: "top bottom",
              end: "top top",
              scrub: true,
            } as const;
            gsap.to(inners[i], {
              scale: S.scale,
              borderRadius: S.radius,
              ease: "none",
              scrollTrigger: st,
            });
            gsap.to(shades[i], {
              opacity: S.shade,
              ease: "none",
              scrollTrigger: st,
            });
          }
        });

        // ---------- process: the line draws, dots light up as it passes ----------
        if (proc && line) {
          const total = dots.length;
          ScrollTrigger.create({
            trigger: proc,
            start: "top 70%",
            once: true,
            onEnter: () =>
              gsap.to(group("process"), {
                yPercent: 0,
                duration: 1.2,
                ease: "expo.out",
                stagger: 0.07,
              }),
          });
          gsap.to(line, {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: proc,
              start: "top 55%",
              end: "bottom 80%",
              scrub: true,
              onUpdate: (self) => {
                dots.forEach((d, k) => {
                  const at = total > 1 ? k / (total - 1) : 0;
                  d.dataset.on = self.progress >= at - 0.02 ? "true" : "false";
                });
              },
            },
          });
        }

        // ---------- closing CTA ----------
        if (ctaEl) {
          ScrollTrigger.create({
            trigger: ctaEl,
            start: "top 75%",
            once: true,
            onEnter: () =>
              gsap.to(group("cta"), {
                yPercent: 0,
                duration: 1.3,
                ease: "expo.out",
                stagger: 0.09,
              }),
          });
        }
      }
    );

    // Fonts change line heights: recalc trigger positions once they land
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    return () => mm.revert();
  }, []);

  // ============================================
  // RENDER
  // ============================================

  return (
    <main
      ref={rootRef}
      className="relative w-full bg-surface text-ink [--pad:clamp(1rem,1.15vw,1.4rem)]"
    >
      {/* ---------- Hero ---------- */}
      <section className="relative flex min-h-[100svh] flex-col px-[var(--pad)] pb-[var(--pad)] pt-[clamp(7rem,11vw,10rem)]">
        <div className={`flex items-start justify-between text-ink-muted ${MONO}`}>
          <Roll group="hero">({hero.label})</Roll>
          <Roll group="hero">({pad(services.length)})</Roll>
        </div>

        <h1 className="mt-[clamp(3rem,9vh,7rem)] font-display text-[clamp(2.75rem,8.2vw,10.5rem)] font-light leading-[0.9] tracking-[-0.06em]">
          {hero.lines.map((l) => (
            <Roll key={l} group="hero">
              {l}
            </Roll>
          ))}
        </h1>

        <div className="mt-auto grid gap-12 pt-[clamp(4rem,8vw,8rem)] md:grid-cols-12">
          {/* Index: jump to a service */}
          <nav aria-label="Services" className="md:col-span-5">
            <ul className="group/list">
              {services.map((s, i) => (
                <li
                  key={s.id}
                  className="transition-opacity duration-500 ease-[var(--curve-editorial)] group-hover/list:opacity-30 hover:opacity-100!"
                >
                  <a
                    href={`#${s.slug}`}
                    className="group/row flex items-baseline gap-[clamp(1rem,2vw,2.5rem)] py-[0.35em] font-display text-[clamp(1.1rem,1.6vw,2rem)] leading-none tracking-[-0.03em]"
                  >
                    <span className={`w-[2.5ch] text-ink-muted ${MONO}`}>
                      <Roll group="hero">{pad(i + 1)}</Roll>
                    </span>
                    <span className="block transition-transform duration-500 ease-[var(--curve-editorial)] group-hover/row:translate-x-[0.5vw]">
                      <Roll group="hero">{s.title}</Roll>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <p className="max-w-[24rem] font-display text-[clamp(0.9rem,1.1vw,1.25rem)] leading-[1.35] tracking-[-0.01em] text-ink-muted md:col-span-4 md:col-start-9">
            <Roll group="hero">{hero.intro}</Roll>
          </p>
        </div>
      </section>

      {/* ---------- Services: sticky stacking panels ---------- */}
      <div>
        {services.map((s: ServiceItem, i) => (
          <section
            key={s.id}
            id={s.slug}
            data-panel
            aria-labelledby={`${s.id}-title`}
            className="relative md:sticky md:top-0 md:h-[100svh] md:min-h-[600px]"
            style={{ "--p": 0 } as CSSProperties}
          >
            <div
              data-inner
              className={`relative flex h-full min-h-[100svh] flex-col justify-between gap-12 overflow-hidden px-[var(--pad)] pb-[var(--pad)] pt-[clamp(6rem,8vw,8rem)] will-change-transform md:min-h-0 ${TONE[s.tone]}`}
              style={{ transformOrigin: "50% 0%" }}
            >
              {/* Dims the panel while the next one covers it */}
              <div
                data-shade
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 bg-black opacity-0"
              />

              <div className={`relative z-10 flex items-start justify-between ${MONO}`}>
                <Roll group="panel">
                  {pad(i + 1)} / {pad(services.length)}
                </Roll>
                <Roll group="panel">({s.slug.replace(/-/g, " ")})</Roll>
              </div>

              <div className="relative z-10 grid items-end gap-10 md:grid-cols-12">
                <h2
                  id={`${s.id}-title`}
                  className="font-display text-[clamp(3rem,9.5vw,11.5rem)] font-light leading-[0.86] tracking-[-0.065em] md:col-span-8"
                >
                  {s.titleLines.map((l) => (
                    <Roll key={l} group="panel">
                      {l}
                    </Roll>
                  ))}
                </h2>

                <div
                  aria-hidden="true"
                  className="w-[clamp(7rem,38vw,12rem)] justify-self-start md:col-span-3 md:col-start-10 md:w-full md:max-w-[22vw] md:justify-self-end"
                >
                  <ServiceShape kind={s.shape} />
                </div>
              </div>

              <div className="relative z-10 grid gap-10 md:grid-cols-12">
                <p className="max-w-[26rem] font-display text-[clamp(0.9rem,1.05vw,1.2rem)] leading-[1.35] tracking-[-0.01em] opacity-70 md:col-span-4">
                  <Roll group="panel">{s.description}</Roll>
                </p>

                <ul className="md:col-span-5 md:col-start-8">
                  {s.deliverables.map((d, k) => (
                    <li
                      key={d}
                      className="relative flex items-baseline justify-between gap-6 py-[0.8em] font-display text-[clamp(0.9rem,1.15vw,1.35rem)] leading-none tracking-[-0.02em]"
                    >
                      <span
                        data-rule
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-px bg-current opacity-20"
                      />
                      <span className="min-w-0">
                        <Roll group="panel">{d}</Roll>
                      </span>
                      <span className={`opacity-50 ${MONO}`}>
                        <Roll group="panel">{pad(k + 1)}</Roll>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        ))}
      </div>

      {/* ---------- Process ---------- */}
      <section
        data-process
        className="relative z-10 bg-surface px-[var(--pad)] py-[clamp(6rem,12vw,14rem)]"
      >
        <div className={`text-ink-muted ${MONO}`}>
          <Roll group="process">({process.label})</Roll>
        </div>

        <h2 className="mt-8 font-display text-[clamp(2.25rem,5.6vw,7rem)] font-light leading-[0.92] tracking-[-0.055em]">
          {process.lines.map((l) => (
            <Roll key={l} group="process">
              {l}
            </Roll>
          ))}
        </h2>

        <div className="relative mt-[clamp(4rem,8vw,9rem)]">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-[0.3rem] hidden h-px bg-ink/15 md:block"
          />
          <div
            data-process-line
            aria-hidden="true"
            className="absolute inset-x-0 top-[0.3rem] hidden h-px bg-ink md:block"
          />

          <ol className="grid gap-10 md:grid-cols-4 md:gap-6">
            {process.steps.map((step, i) => (
              <li
                key={step.id}
                className="relative border-t border-ink/10 pt-5 md:border-0 md:pt-10"
              >
                <span
                  data-dot
                  data-on="false"
                  aria-hidden="true"
                  className="absolute left-0 top-0 hidden h-[0.65rem] w-[0.65rem] scale-0 rounded-full bg-ink transition-transform duration-700 ease-[var(--curve-editorial)] data-[on=true]:scale-100 md:block"
                />
                <span className={`text-ink-muted ${MONO}`}>
                  <Roll group="process">{pad(i + 1)}</Roll>
                </span>
                <h3 className="mt-3 font-display text-[clamp(1.4rem,2vw,2.4rem)] font-light leading-none tracking-[-0.04em]">
                  <Roll group="process">{step.title}</Roll>
                </h3>
                <p className="mt-4 max-w-[18rem] font-display text-[clamp(0.85rem,1vw,1.15rem)] leading-[1.35] tracking-[-0.01em] text-ink-muted">
                  <Roll group="process">{step.text}</Roll>
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- Closing CTA ---------- */}
      <section
        data-cta
        className="relative z-10 bg-surface px-[var(--pad)] pb-[clamp(5rem,10vw,12rem)] pt-[clamp(2rem,4vw,5rem)]"
      >
        <div className="border-t border-ink/10 pt-5">
          <div className={`text-ink-muted ${MONO}`}>
            <Roll group="cta">({cta.label})</Roll>
          </div>

          <h2 className="mt-8 font-display text-[clamp(2.75rem,8.2vw,10.5rem)] font-light leading-[0.9] tracking-[-0.06em]">
            {cta.lines.map((l) => (
              <Roll key={l} group="cta">
                {l}
              </Roll>
            ))}
          </h2>

          <div className="mt-[clamp(2.5rem,5vw,5rem)]">
            <Roll group="cta">
              <Link
                href={cta.href}
                className="group inline-flex items-center gap-3 font-display text-[clamp(1.25rem,2vw,2.25rem)] font-light tracking-[-0.04em]"
              >
                <span className="relative">
                  {cta.linkLabel}
                  {/* Underline draws in from the left on hover */}
                  <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-100 bg-current opacity-30 transition-all duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:opacity-100" />
                </span>
                {/* Diagonal arrow: one leaves, one arrives */}
                <span className="relative inline-flex h-[1em] w-[1em] items-center justify-center overflow-hidden">
                  <svg
                    aria-hidden="true"
                    className="h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-x-full group-hover:-translate-y-full"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                  >
                    <path d="M3.5 12.5L12.5 3.5M12.5 3.5H5.5M12.5 3.5V10.5" />
                  </svg>
                  <svg
                    aria-hidden="true"
                    className="absolute h-full w-full -translate-x-full translate-y-full transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-x-0 group-hover:translate-y-0"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                  >
                    <path d="M3.5 12.5L12.5 3.5M12.5 3.5H5.5M12.5 3.5V10.5" />
                  </svg>
                </span>
              </Link>
            </Roll>
          </div>
        </div>
      </section>
    </main>
  );
}
