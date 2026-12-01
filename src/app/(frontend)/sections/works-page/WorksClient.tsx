"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import type { WorksData, WorksProject } from "@/types/works-page";

interface WorksClientProps {
  data: WorksData;
}

// ============================================
// TUNING (measured from the reference recording)
// ============================================

const CONFIG = {
  /** Wheel line-height (pitch = font-size * this). */
  lineHeight: 0.96,
  /** Rows kept in the DOM. */
  minRows: 17,
  /** Wheel roll; longer jumps (clicking a far item) get a little more time. */
  roll: { base: 1.1, extra: 0.1, max: 1.5, ease: "power4.out" },
  /** Min ms between wheel-driven steps. */
  cooldown: 650,
  /** Touch swipe distance (px). */
  swipe: 50,
  /** Background: dip to dark + crossfade. */
  media: {
    dipIn: 0.28,
    dipOut: 0.6,
    dip: 0.4,
    fadeAt: 0.18,
    fade: 0.7,
    settle: 1.4,
    fromScale: 1.08,
  },
  /** Max wait for the next image to load before swapping (ms). */
  imageWait: 700,
  /** Click-through wipe (bottom -> top), then navigate. */
  open: { duration: 1.15, ease: "power4.inOut" },
};

/** Parked offset for rolling text (> 100% + mask padding). */
const OFFSET = 130;
const MASK_PAD = "0.12em";
const HIDDEN = { visibility: "hidden" } as const;

// ============================================
// HELPERS
// ============================================

const wrap = (v: number, n: number) => ((v % n) + n) % n;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

/** Row opacity by distance from centre: active 1 -> neighbours .42 -> faded edges. */
function rowOpacity(a: number) {
  if (a < 1) return 1 - 0.58 * a;
  return 0.42 * (1 - smooth((a - 4.5) / 4));
}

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

// ============================================
// COMPONENT
// ============================================

export function WorksClient({ data }: WorksClientProps) {
  const slides = data.projects;
  const total = slides.length;
  const router = useRouter();

  // Rows = a whole number of copies of the list, so labels wrap cleanly.
  const rows =
    total > 0 ? total * Math.max(1, Math.ceil(CONFIG.minRows / total)) : 0;

  const rootRef = useRef<HTMLElement | null>(null);
  const wheelWrapRef = useRef<HTMLDivElement | null>(null);
  const wheelRef = useRef<HTMLUListElement | null>(null);
  const counterRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLSpanElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const dimRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const overlayInnerRef = useRef<HTMLDivElement | null>(null);

  const apiRef = useRef<{
    goIndex: (i: number) => void;
    open: (i?: number) => void;
  } | null>(null);
  const fullRef = useRef(false);
  const lockedRef = useRef(false);
  const prevFull = useRef(false);

  const [active, setActive] = useState(0);
  const [full, setFull] = useState(false);
  const [opening, setOpening] = useState<WorksProject | null>(null);

  const pad = (v: number) => String(v).padStart(2, "0");

  // ---------------------------------------------------------------
  // MAIN ENGINE
  // ---------------------------------------------------------------
  useEffect(() => {
    const root = rootRef.current;
    const wheelEl = wheelRef.current;
    if (!root || !wheelEl || total === 0) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const q = gsap.utils.selector(root);
    const layers = q("[data-layer]") as HTMLElement[];
    const medias = q("[data-media]") as HTMLElement[];
    const counts = q("[data-count]") as HTMLElement[];
    const imgs = layers.map((l) => l.querySelector("img"));
    const nodes = Array.from(wheelEl.children) as HTMLElement[];
    const dim = dimRef.current as HTMLElement;

    let disposed = false;

    // ---------- wheel ----------
    const state = { pos: 0 }; // continuous (virtual) position
    let target = 0; // integer virtual target
    let pitch = 64;

    const renderWheel = () => {
      const half = rows / 2;
      for (let k = 0; k < rows; k++) {
        const d = wrap(k - state.pos + half, rows) - half;
        const o = rowOpacity(Math.abs(d));
        const el = nodes[k];
        el.style.transform = `translate3d(0,${(d * pitch).toFixed(2)}px,0)`;
        if (o < 0.01) {
          el.style.opacity = "0";
          el.style.visibility = "hidden";
        } else {
          el.style.opacity = o.toFixed(3);
          el.style.visibility = "visible";
        }
      }
    };

    const measure = () => {
      const fs = parseFloat(getComputedStyle(wheelEl).fontSize) || 56;
      pitch = fs * CONFIG.lineHeight;
      renderWheel();
    };
    measure();

    const ro =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(root);

    // ---------- image readiness (never fade to a half-loaded image) ----------
    const whenReady = (i: number) =>
      new Promise<void>((resolve) => {
        const img = imgs[i];
        const decode = () =>
          (img?.decode ? img.decode() : Promise.resolve())
            .catch(() => {})
            .then(() => resolve());

        if (!img || (img.complete && img.naturalWidth > 0)) {
          decode();
          return;
        }

        let done = false;
        let tid = 0;
        const finish = () => {
          if (done) return;
          done = true;
          window.clearTimeout(tid);
          img.removeEventListener("load", finish);
          img.removeEventListener("error", finish);
          decode();
        };
        img.addEventListener("load", finish);
        img.addEventListener("error", finish);
        tid = window.setTimeout(finish, CONFIG.imageWait);
      });

    // ---------- media: dip to dark + crossfade ----------
    let requested = 0;
    let displayed = 0;
    let z = 1;
    let fade: gsap.core.Timeline | null = null;

    const showMedia = (next: number) => {
      requested = next;
      void whenReady(next).then(() => {
        if (disposed || requested !== next || displayed === next) return;

        fade?.progress(1); // finish any in-flight fade cleanly
        fade = null;

        const prev = displayed;
        displayed = next;
        z += 1;

        if (reduce) {
          gsap.set(layers[next], { autoAlpha: 1, zIndex: z });
          gsap.set(layers[prev], { autoAlpha: 0 });
          return;
        }

        const M = CONFIG.media;
        gsap.set(layers[next], { autoAlpha: 0, zIndex: z });
        gsap.set(medias[next], { scale: M.fromScale });

        fade = gsap
          .timeline({
            onComplete: () => {
              gsap.set(layers[prev], { autoAlpha: 0 });
            },
          })
          .to(dim, { autoAlpha: M.dip, duration: M.dipIn, ease: "power2.out" }, 0)
          .to(
            layers[next],
            { autoAlpha: 1, duration: M.fade, ease: "power2.inOut" },
            M.fadeAt
          )
          .to(
            medias[next],
            { scale: 1, duration: M.settle, ease: "expo.out" },
            M.fadeAt
          )
          .to(dim, { autoAlpha: 0, duration: M.dipOut, ease: "power2.inOut" }, 0.5);
      });
    };

    // ---------- counter roll (out + in share ease/duration, so they never cross) ----------
    const rollCounter = (from: number, to: number, dir: number) => {
      if (from === to) return;
      const vars = { duration: 0.9, ease: "power4.out", overwrite: true } as const;
      gsap.to(counts[from], { yPercent: -OFFSET * dir, ...vars });
      gsap.fromTo(
        counts[to],
        { yPercent: OFFSET * dir, autoAlpha: 1 },
        { yPercent: 0, ...vars }
      );
    };

    // ---------- navigation ----------
    let shownIdx = 0;

    const goTo = (virtual: number) => {
      if (virtual === target) return;
      const delta = virtual - target;
      const dir = delta > 0 ? 1 : -1;
      target = virtual;
      const idx = wrap(target, total);

      const R = CONFIG.roll;
      gsap.to(state, {
        pos: target,
        duration: Math.min(R.max, R.base + R.extra * (Math.abs(delta) - 1)),
        ease: R.ease,
        overwrite: true,
        onUpdate: renderWheel,
      });

      rollCounter(shownIdx, idx, dir);
      shownIdx = idx;
      setActive(idx);
      showMedia(idx);
    };

    const step = (d: number) => goTo(target + d);

    const goIndex = (i: number) => {
      const cur = wrap(target, total);
      let delta = i - cur;
      if (delta > total / 2) delta -= total;
      else if (delta < -total / 2) delta += total;
      if (delta) goTo(target + delta);
    };

    apiRef.current = {
      goIndex,
      open: (i) => {
        if (lockedRef.current) return;
        lockedRef.current = true;
        setOpening(slides[i ?? wrap(target, total)]);
      },
    };

    // ---------- initial state + intro ----------
    gsap.set(counts, { yPercent: OFFSET, autoAlpha: 1 });
    gsap.set([dotRef.current, btnRef.current], { autoAlpha: 0 });

    const d = reduce ? 0 : 1;
    const intro = gsap
      .timeline({ delay: reduce ? 0 : 0.15 })
      .fromTo(
        wheelWrapRef.current,
        { autoAlpha: 0, y: 40 * d },
        { autoAlpha: 1, y: 0, duration: 1.2 * d, ease: "expo.out" },
        0
      )
      .to(counts[0], { yPercent: 0, duration: 1 * d, ease: "expo.out" }, 0.2 * d)
      .to(
        [dotRef.current, btnRef.current],
        { autoAlpha: 1, duration: 0.8 * d, ease: "power2.out" },
        0.3 * d
      );

    // ---------- input: wheel ----------
    let lastWheel = 0;
    let lastAbs = 0;
    let lastStep = 0;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (lockedRef.current || fullRef.current) return;

      const now = performance.now();
      const raw = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      const a = Math.abs(raw);
      const gap = now - lastWheel;
      lastWheel = now;

      // "Fresh" gesture: a pause, or a growing delta (not the trackpad inertia tail)
      const fresh = gap > 140 || a > lastAbs * 1.2;
      lastAbs = a;

      if (!fresh || a < 4) return;
      if (now - lastStep < CONFIG.cooldown) return;

      lastStep = now;
      step(raw > 0 ? 1 : -1);
    };
    root.addEventListener("wheel", onWheel, { passive: false });

    // ---------- input: touch swipe ----------
    let sx = 0;
    let sy = 0;
    let tracking = false;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      tracking = true;
      sx = e.clientX;
      sy = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      if (!tracking) return;
      tracking = false;
      if (lockedRef.current || fullRef.current) return;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (Math.abs(dy) < CONFIG.swipe || Math.abs(dy) < Math.abs(dx)) return;
      step(dy < 0 ? 1 : -1);
    };
    const onCancel = () => {
      tracking = false;
    };
    root.addEventListener("pointerdown", onDown, { passive: true });
    root.addEventListener("pointerup", onUp, { passive: true });
    root.addEventListener("pointercancel", onCancel, { passive: true });

    // ---------- input: keys ----------
    const onKey = (e: KeyboardEvent) => {
      if (lockedRef.current || fullRef.current) return;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        step(1);
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        step(-1);
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      disposed = true;
      apiRef.current = null;
      intro.kill();
      fade?.kill();
      gsap.killTweensOf([state, dim, ...layers, ...medias, ...counts]);
      ro?.disconnect();
      root.removeEventListener("wheel", onWheel);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total, rows]);

  // ---------------------------------------------------------------
  // FULL VIEW: fade the UI away, image stays
  // ---------------------------------------------------------------
  useEffect(() => {
    fullRef.current = full;
    if (prevFull.current === full) return;
    prevFull.current = full;
    gsap.to([wheelWrapRef.current, counterRef.current, dotRef.current], {
      autoAlpha: full ? 0 : 1,
      duration: 0.7,
      ease: "power3.inOut",
      overwrite: "auto",
    });
  }, [full]);

  // ---------------------------------------------------------------
  // CLICK-THROUGH: bottom -> top wipe with the project's hero image, then navigate.
  // The project page starts from this exact full-screen image (no flash).
  // ---------------------------------------------------------------
  useEffect(() => {
    if (!opening) return;
    const href = opening.href;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    router.prefetch(href);

    if (reduce) {
      router.push(href);
      return;
    }

    const overlay = overlayRef.current;
    const inner = overlayInnerRef.current;
    if (!overlay || !inner) return;

    const tl = gsap
      .timeline({ onComplete: () => router.push(href) })
      .to(
        [wheelWrapRef.current, counterRef.current, dotRef.current, btnRef.current],
        { autoAlpha: 0, duration: 0.45, ease: "power2.out" },
        0
      )
      .fromTo(
        overlay,
        { clipPath: "inset(100% 0% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: CONFIG.open.duration,
          ease: CONFIG.open.ease,
        },
        0
      )
      .fromTo(
        inner,
        { yPercent: 14 },
        { yPercent: 0, duration: CONFIG.open.duration, ease: CONFIG.open.ease },
        0
      );

    return () => {
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opening]);

  // ============================================
  // RENDER
  // ============================================

  return (
    <section
      ref={rootRef}
      data-lenis-prevent
      data-immersive
      aria-roledescription="carousel"
      aria-label="Selected work"
      className="relative isolate h-[100svh] min-h-[560px] w-full touch-none select-none overflow-hidden bg-neutral-950 text-white [--pad:clamp(1rem,1.15vw,1.4rem)]"
    >
      {/* ---------- Project images ---------- */}
      <div className="absolute inset-0 z-0">
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            data-layer
            className={`absolute inset-0 overflow-hidden ${
              i === 0 ? "" : "invisible opacity-0"
            }`}
            style={i === 0 ? { zIndex: 1 } : undefined}
          >
            <div data-media className="absolute inset-0 will-change-transform">
              <img
                src={slide.cover.src}
                alt=""
                draggable={false}
                decoding="async"
                fetchPriority={i === 0 ? "high" : "auto"}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Dip-to-dark layer used during transitions + a constant soft scrim */}
      <div
        ref={dimRef}
        className="pointer-events-none absolute inset-0 z-[1] invisible bg-black opacity-0"
      />
      <div className="pointer-events-none absolute inset-0 z-[2] bg-black/15" />

      {/* ---------- Wheel ---------- */}
      <div
        ref={wheelWrapRef}
        className="pointer-events-none absolute inset-0 z-10"
        style={HIDDEN}
      >
        <ul
          ref={wheelRef}
          className="absolute left-1/2 top-1/2 m-0 list-none p-0 text-[clamp(2rem,3.65vw,5.5rem)] font-light leading-[0.96] tracking-[-0.025em] text-white"
          style={{
            fontFamily:
              'var(--font-serif, "Times New Roman", Georgia, "Iowan Old Style", serif)',
          }}
        >
          {Array.from({ length: rows }, (_, k) => {
            const slide = slides[k % total];
            const idx = k % total;
            const isCopy = k >= total;
            return (
              <li
                key={k}
                className="pointer-events-auto absolute left-0 top-0 will-change-transform"
                style={{ marginTop: "-0.48em", opacity: 0 }}
              >
                {/* A real link: middle-click / copy-link / SEO all work. A plain
                    click rolls to the project, or opens it if it is already active. */}
                <Link
                  href={slide.href}
                  draggable={false}
                  tabIndex={isCopy ? -1 : 0}
                  aria-hidden={isCopy || undefined}
                  aria-current={idx === active ? "true" : undefined}
                  onClick={(e) => {
                    if (
                      e.metaKey ||
                      e.ctrlKey ||
                      e.shiftKey ||
                      e.altKey ||
                      e.button !== 0
                    )
                      return;
                    e.preventDefault();
                    if (lockedRef.current) return;
                    if (idx === active) apiRef.current?.open(idx);
                    else apiRef.current?.goIndex(idx);
                  }}
                  className="block cursor-pointer whitespace-nowrap text-inherit focus:outline-none focus-visible:underline focus-visible:underline-offset-[0.12em]"
                >
                  {slide.title}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* ---------- Counter ---------- */}
      <div
        ref={counterRef}
        className="absolute left-[var(--pad)] top-1/2 z-20 -translate-y-1/2 text-[clamp(0.65rem,0.75vw,0.9rem)] leading-none tracking-[0.02em]"
      >
        <Mask>
          <span className="grid" aria-live="polite">
            {slides.map((slide, i) => (
              <span
                key={slide.id}
                data-count
                aria-hidden={i !== active}
                className="block [grid-area:1/1]"
                style={HIDDEN}
              >
                {pad(i + 1)}
              </span>
            ))}
          </span>
        </Mask>
      </div>

      {/* ---------- Dot ---------- */}
      <span
        ref={dotRef}
        aria-hidden="true"
        className="absolute right-[var(--pad)] top-1/2 z-20 h-[clamp(6px,0.55vw,10px)] w-[clamp(6px,0.55vw,10px)] -translate-y-1/2 rounded-full bg-white"
      />

      {/* ---------- Full view ---------- */}
      <button
        ref={btnRef}
        type="button"
        aria-pressed={full}
        onClick={() => setFull((f) => !f)}
        className="absolute bottom-[var(--pad)] left-[var(--pad)] z-30 flex items-center gap-[0.65em] bg-white px-[0.85em] py-[0.7em] font-sans text-[clamp(0.75rem,0.9vw,1rem)] leading-none text-black transition-colors duration-300 hover:bg-white/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
      >
        <svg
          width="1.05em"
          height="1.05em"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          aria-hidden="true"
        >
          <rect x="2" y="2.5" width="12" height="11" rx="1" />
          <path d="M8 2.5v11" />
        </svg>
        <span>{full ? "Exit full view" : "Full view"}</span>
      </button>

      {/* ---------- Wipe overlay (above content, below the site navbar) ---------- */}
      {opening && (
        <div
          ref={overlayRef}
          className="fixed inset-0 z-40 overflow-hidden bg-neutral-950"
          style={{ clipPath: "inset(100% 0% 0% 0%)" }}
          aria-hidden="true"
        >
          <div ref={overlayInnerRef} className="absolute inset-0 will-change-transform">
            <img
              src={opening.hero.src}
              alt=""
              draggable={false}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      )}
    </section>
  );
}
