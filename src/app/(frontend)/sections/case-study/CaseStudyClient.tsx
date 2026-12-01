"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import type { WorksProject, WorksSection } from "@/types/works-page";

interface CaseStudyClientProps {
  project: WorksProject;
  next: WorksProject;
}

// ============================================
// TUNING
// ============================================

const CONFIG = {
  /** Hero image shrinks from full-screen into its slot in the page. */
  settle: { duration: 1.2, ease: "power4.inOut" },
  /** Gallery drag: glide time and how far a flick carries (ms of velocity). */
  drag: { glide: 0.7, momentum: 260 },
  /** Scroll reveals. */
  reveal: { y: 36, duration: 1.1, ease: "expo.out", stagger: 0.08 },
};

/** Parked offset for rolling text (> 100% + mask padding). */
const OFFSET = 130;
const MASK_PAD = "0.12em";
const HIDDEN = { visibility: "hidden" } as const;

function Mask({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="block overflow-hidden"
      style={{ paddingBlock: MASK_PAD, marginBlock: `-${MASK_PAD}` }}
    >
      {children}
    </span>
  );
}

const GRID: Record<WorksSection["layout"], string> = {
  full: "grid-cols-1",
  split: "grid-cols-1 md:grid-cols-2",
  trio: "grid-cols-1 md:grid-cols-3",
};

const ASPECT: Record<WorksSection["layout"], string> = {
  full: "aspect-[16/8]",
  split: "aspect-[4/3]",
  trio: "aspect-[3/4]",
};

// ============================================
// COMPONENT
// ============================================

export function CaseStudyClient({ project, next }: CaseStudyClientProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const trackWrapRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLUListElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const hero = heroRef.current;
    const overlay = overlayRef.current;
    const wrapEl = trackWrapRef.current;
    const track = trackRef.current;
    if (!root || !hero || !overlay || !wrapEl || !track) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const q = gsap.utils.selector(root);
    const rolls = q("[data-roll]") as HTMLElement[];
    const cards = q("[data-card]") as HTMLElement[];
    const reveals = q("[data-reveal]") as HTMLElement[];

    // ---------- initial state ----------
    gsap.set(rolls, { yPercent: OFFSET, autoAlpha: 1 });
    gsap.set(cards, { xPercent: 14, autoAlpha: 0 });

    // ---------- intro: the full-screen hero (same image as the wipe) settles into its slot ----------
    const hideOverlay = () => {
      gsap.set(overlay, { display: "none" });
    };

    let intro: gsap.core.Timeline | null = null;

    if (reduce) {
      gsap.set(rolls, { yPercent: 0 });
      gsap.set(cards, { xPercent: 0, autoAlpha: 1 });
      hideOverlay();
    } else {
      const r = hero.getBoundingClientRect();
      intro = gsap
        .timeline({ delay: 0.05, onComplete: hideOverlay })
        // Animating the box (not a snapshot) keeps object-cover crop identical
        // to the real hero at the end, so the handoff is invisible.
        .to(
          overlay,
          {
            top: r.top,
            left: r.left,
            width: r.width,
            height: r.height,
            duration: CONFIG.settle.duration,
            ease: CONFIG.settle.ease,
          },
          0
        )
        .to(
          rolls,
          {
            yPercent: 0,
            duration: 1.1,
            ease: "expo.out",
            stagger: 0.08,
          },
          0.6
        )
        .to(
          cards,
          {
            xPercent: 0,
            autoAlpha: 1,
            duration: 1.3,
            ease: "expo.out",
            stagger: 0.07,
          },
          0.85
        );
    }

    // ---------- scroll reveals ----------
    gsap.set(reveals, { autoAlpha: 0, y: CONFIG.reveal.y });

    let io: IntersectionObserver | null = null;
    if (reduce) {
      gsap.set(reveals, { autoAlpha: 1, y: 0 });
    } else {
      io = new IntersectionObserver(
        (entries) => {
          entries
            .filter((e) => e.isIntersecting)
            .forEach((e, k) => {
              const el = e.target as HTMLElement;
              io?.unobserve(el);
              const delay = k * CONFIG.reveal.stagger;
              gsap.to(el, {
                autoAlpha: 1,
                y: 0,
                duration: CONFIG.reveal.duration,
                ease: CONFIG.reveal.ease,
                delay,
              });
              const inner = el.querySelector("[data-scale]");
              if (inner) {
                gsap.fromTo(
                  inner,
                  { scale: 1.1 },
                  { scale: 1, duration: 1.6, ease: "expo.out", delay }
                );
              }
            });
        },
        { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
      );
      reveals.forEach((el) => io?.observe(el));
    }

    // ---------- gallery: drag + flick momentum + horizontal wheel ----------
    const xTo = gsap.quickTo(track, "x", {
      duration: reduce ? 0.01 : CONFIG.drag.glide,
      ease: "power3.out",
    });

    let min = 0;
    let x = 0;
    const clamp = (v: number) => Math.min(0, Math.max(min, v));

    const measure = () => {
      min = Math.min(0, wrapEl.clientWidth - track.scrollWidth);
      x = clamp(x);
      xTo(x);
    };
    measure();

    const ro =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(wrapEl);
    ro?.observe(track);

    let dragging = false;
    let startX = 0;
    let startPos = 0;
    let lastX = 0;
    let lastT = 0;
    let vel = 0; // px per ms

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      dragging = true;
      startX = lastX = e.clientX;
      startPos = x;
      lastT = performance.now();
      vel = 0;
      wrapEl.dataset.drag = "true";
      wrapEl.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const now = performance.now();
      const dt = Math.max(1, now - lastT);
      vel = vel * 0.8 + ((e.clientX - lastX) / dt) * 0.2;
      lastX = e.clientX;
      lastT = now;
      x = clamp(startPos + (e.clientX - startX));
      xTo(x);
    };
    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      wrapEl.dataset.drag = "false";
      if (wrapEl.hasPointerCapture(e.pointerId)) {
        wrapEl.releasePointerCapture(e.pointerId);
      }
      // Stale velocity (held still before release) should not fling
      if (performance.now() - lastT > 80) vel = 0;
      x = clamp(x + vel * CONFIG.drag.momentum);
      xTo(x);
    };
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // vertical scroll passes through
      e.preventDefault();
      x = clamp(x - e.deltaX);
      xTo(x);
    };

    wrapEl.addEventListener("pointerdown", onDown);
    wrapEl.addEventListener("pointermove", onMove);
    wrapEl.addEventListener("pointerup", onUp);
    wrapEl.addEventListener("pointercancel", onUp);
    wrapEl.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      intro?.kill();
      io?.disconnect();
      ro?.disconnect();
      gsap.killTweensOf([track, overlay, ...rolls, ...cards, ...reveals]);
      wrapEl.removeEventListener("pointerdown", onDown);
      wrapEl.removeEventListener("pointermove", onMove);
      wrapEl.removeEventListener("pointerup", onUp);
      wrapEl.removeEventListener("pointercancel", onUp);
      wrapEl.removeEventListener("wheel", onWheel);
    };
  }, [project.slug]);

  // ============================================
  // RENDER
  // ============================================

  return (
    <main
      ref={rootRef}
      className="relative w-full bg-surface px-[var(--pad)] pb-[clamp(3rem,6vw,6rem)] pt-[clamp(7rem,11vw,10rem)] text-ink [--pad:clamp(1rem,1.15vw,1.4rem)]"
    >
      {/* ---------- Handoff overlay: starts as the exact full-screen frame of the wipe ---------- */}
      <div
        ref={overlayRef}
        aria-hidden="true"
        className="fixed inset-0 z-40 overflow-hidden bg-neutral-950"
      >
        <img
          src={project.hero.src}
          alt=""
          draggable={false}
          fetchPriority="high"
          className="h-full w-full object-cover"
        />
      </div>

      {/* ---------- Header ---------- */}
      <header className="grid grid-cols-1 gap-3 md:grid-cols-[50.6%_1fr_auto] md:items-baseline">
        <h1 className="font-display text-[clamp(2.5rem,3.7vw,4.75rem)] font-light leading-none tracking-[-0.045em]">
          <Mask>
            <span data-roll className="block" style={HIDDEN}>
              {project.title}
            </span>
          </Mask>
        </h1>

        <p className="font-display text-[clamp(1rem,1.25vw,1.55rem)] leading-[1.15] tracking-[-0.02em] text-ink-muted">
          <Mask>
            <span data-roll className="block" style={HIDDEN}>
              {project.tagline}
            </span>
          </Mask>
        </p>

        <span aria-hidden="true" className="hidden md:block">
          <Mask>
            <span data-roll className="block text-ink-muted" style={HIDDEN}>
              <svg
                width="1.1rem"
                height="1.1rem"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
              >
                <path d="M8 2v12M3.5 9.5L8 14l4.5-4.5" />
              </svg>
            </span>
          </Mask>
        </span>
      </header>

      {/* ---------- Hero + draggable gallery ---------- */}
      <div
        ref={heroRef}
        className="relative mt-[1.6vw] aspect-[4/5] w-full overflow-hidden bg-neutral-200 md:aspect-[1.54/1]"
      >
        <img
          src={project.hero.src}
          alt={project.hero.alt}
          draggable={false}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div
          ref={trackWrapRef}
          data-drag="false"
          aria-label="Project gallery, drag to explore"
          className="absolute inset-x-0 top-[16%] h-[68%] cursor-grab touch-pan-y select-none overflow-hidden data-[drag=true]:cursor-grabbing"
        >
          <ul
            ref={trackRef}
            className="flex h-full w-max gap-[clamp(0.5rem,1.2vw,1.25rem)] will-change-transform"
          >
            {project.gallery.map((card) => (
              <li
                key={card.src + card.ratio}
                data-card
                className="h-full shrink-0 overflow-hidden rounded-[2px] bg-neutral-300"
                style={{ aspectRatio: card.ratio, visibility: "hidden" }}
              >
                <img
                  src={card.src}
                  alt={card.alt}
                  draggable={false}
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ---------- Overview ---------- */}
      <section className="mt-[clamp(4rem,9vw,9rem)] grid gap-6 md:grid-cols-[50.6%_1fr]">
        <h2
          data-reveal
          className="font-display text-[clamp(1.25rem,2.2vw,2.75rem)] font-light leading-none tracking-[-0.03em]"
          style={HIDDEN}
        >
          {project.overview.heading}
        </h2>
        <div
          data-reveal
          className="max-w-[34rem] space-y-[1.2em] font-display text-[clamp(0.8rem,0.95vw,1.05rem)] leading-[1.35] tracking-[-0.01em] text-ink-muted"
          style={HIDDEN}
        >
          {project.overview.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </section>

      {/* ---------- Scope ---------- */}
      <section className="mt-[clamp(3rem,6vw,6rem)] grid gap-6 md:grid-cols-[50.6%_1fr]">
        <span aria-hidden="true" className="hidden md:block" />
        <div
          data-reveal
          className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.6fr)] gap-4 font-display text-[clamp(0.9rem,1.15vw,1.35rem)] leading-[1.15] tracking-[-0.02em] md:gap-6"
          style={HIDDEN}
        >
          <h3 className="font-normal">Scope</h3>
          <div className="flex items-start gap-[clamp(0.75rem,1.2vw,1.5rem)]">
            <img
              src={project.scope.thumb.src}
              alt={project.scope.thumb.alt}
              draggable={false}
              decoding="async"
              className="aspect-[0.87/1] w-[clamp(56px,6vw,96px)] shrink-0 object-cover"
            />
            <ul>
              {project.scope.items.map((item, i) => (
                <li key={item} className={i === 0 ? "text-ink" : "text-ink/25"}>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------- Banner ---------- */}
      <div
        data-reveal
        className="mt-[clamp(3rem,6vw,6rem)] aspect-[16/8] w-full overflow-hidden bg-neutral-200"
        style={HIDDEN}
      >
        <img
          data-scale
          src={project.banner.src}
          alt={project.banner.alt}
          draggable={false}
          decoding="async"
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </div>

      {/* ---------- Sections ---------- */}
      {project.sections.map((section) => (
        <section
          key={section.id}
          className="mt-[clamp(4rem,9vw,9rem)] border-t border-ink/10 pt-5"
        >
          <div className="grid gap-5 md:grid-cols-[63%_1fr]">
            <h3
              data-reveal
              className="font-display text-[clamp(1.05rem,1.55vw,1.8rem)] font-light leading-none tracking-[-0.02em] text-ink-muted"
              style={HIDDEN}
            >
              {section.label}
            </h3>
            <div
              data-reveal
              className="max-w-[32rem] space-y-[1.2em] font-display text-[clamp(0.8rem,0.95vw,1.05rem)] leading-[1.35] tracking-[-0.01em] text-ink-muted"
              style={HIDDEN}
            >
              {section.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>

          <div
            className={`mt-[clamp(2rem,5vw,6rem)] grid gap-[clamp(0.5rem,0.8vw,1rem)] ${GRID[section.layout]}`}
          >
            {section.images.map((image, i) => (
              <div
                key={image.src + i}
                data-reveal
                className={`w-full overflow-hidden bg-neutral-200 ${ASPECT[section.layout]}`}
                style={HIDDEN}
              >
                <img
                  data-scale
                  src={image.src}
                  alt={image.alt}
                  draggable={false}
                  decoding="async"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        </section>
      ))}

      {/* ---------- Next project ---------- */}
      <Link
        href={next.href}
        data-reveal
        className="group mt-[clamp(4rem,9vw,9rem)] block border-t border-ink/10 pt-5"
        style={HIDDEN}
      >
        <span className="font-display text-[clamp(0.8rem,0.95vw,1.05rem)] text-ink-muted">
          Next project
        </span>
        <span className="mt-4 flex items-end justify-between gap-6">
          <span className="font-display text-[clamp(2.5rem,7vw,7rem)] font-light leading-none tracking-[-0.05em] transition-transform duration-700 ease-[var(--curve-editorial)] group-hover:translate-x-[0.4vw]">
            {next.title}
          </span>
          <svg
            aria-hidden="true"
            className="mb-[0.6vw] h-[clamp(1.25rem,2.4vw,2.5rem)] w-[clamp(1.25rem,2.4vw,2.5rem)] shrink-0 transition-transform duration-700 ease-[var(--curve-editorial)] group-hover:translate-x-1 group-hover:-translate-y-1"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.8"
          >
            <path d="M3.5 12.5L12.5 3.5M12.5 3.5H5.5M12.5 3.5V10.5" />
          </svg>
        </span>
      </Link>
    </main>
  );
}
