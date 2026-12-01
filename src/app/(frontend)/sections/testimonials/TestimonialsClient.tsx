"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import type { TestimonialsData } from "@/types/testimonials";

interface TestimonialsClientProps {
  data: TestimonialsData;
}

// ============================================
// TUNING
// ============================================

const CONFIG = {
  /** Time each slide stays on screen (ms). */
  autoplay: 5500,
  /** Feathered background wipe. */
  wipe: { duration: 1.3, ease: "power4.inOut", delay: 0.05 },
  /**
   * Incoming media settle. Scale margin ((scale-1)/2 * 100 = 6%) is always
   * larger than the x offset (5%), so an edge can never show through.
   */
  media: { duration: 1.8, ease: "expo.out", fromScale: 1.12, fromX: 5 },
  /** Outgoing media drift. Margin 4% > shift 3%: no gap on the far edge. */
  mediaOut: { duration: 1.4, ease: "power2.inOut", x: -3, scale: 1.08 },
  /** Text rolls OUT first (completely), then rolls IN. Never at the same time. */
  out: { duration: 0.55, ease: "power3.in", delayFactor: 0.5 },
  in: { duration: 1.0, ease: "expo.out", gap: 0.04 },
  /** Delay between wrapped lines of the quote (s). */
  lineStagger: 0.08,
  /** Horizontal swipe distance that changes slide on touch (px). */
  swipe: 60,
  /** Max time to wait for the next video's first frame before transitioning (ms). */
  videoWait: 800,
};

// Per-element entry delays for the non-quote text (s)
const DELAY = { counter: 0, avatar: 0.08, name: 0.14, role: 0.2 };

// Feathered left-to-right reveal. 250% wide mask, moved with mask-position.
const WIPE_MASK = "linear-gradient(90deg, #000 40%, transparent 60%)";

/**
 * How far (in % of its own height) a piece is parked outside its mask.
 * Must exceed 100% + the mask padding (0.12em ≈ 11%) so no sliver of ink
 * peeks through at rest. 130% is safe for every line-height used here.
 */
const OFFSET = 150;

// Server-rendered hidden state. NOTE: this must NOT be a CSS transform:
// GSAP would read it as pixels and add yPercent on top (double offset).
// Visibility is switched on by GSAP (autoAlpha) once the real offset is set.
const HIDDEN = { visibility: "hidden" } as const;

const MASK_PAD = "0.12em";

// ============================================
// MASK HELPERS (written directly: robust across browsers, incl. -webkit-)
// ============================================

function setMaskStyle(el: HTMLElement, prop: string, value: string) {
  el.style.setProperty(prop, value);
  el.style.setProperty(`-webkit-${prop}`, value);
}

function initWipe(el: HTMLElement) {
  setMaskStyle(el, "mask-image", WIPE_MASK);
  setMaskStyle(el, "mask-size", "250% 100%");
  setMaskStyle(el, "mask-repeat", "no-repeat");
  setMaskStyle(el, "mask-position", "100% 0%");
}

function moveWipe(el: HTMLElement, percent: number) {
  setMaskStyle(el, "mask-position", `${percent}% 0%`);
}

function clearWipe(el: HTMLElement) {
  ["mask-image", "mask-size", "mask-repeat", "mask-position"].forEach((p) => {
    el.style.removeProperty(p);
    el.style.removeProperty(`-webkit-${p}`);
  });
}

// ============================================
// SMALL PIECES
// ============================================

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

export function TestimonialsClient({ data }: TestimonialsClientProps) {
  const { slides } = data;
  const total = slides.length;
  const rootRef = useRef<HTMLDivElement | null>(null);
  const goRef = useRef<((index: number) => void) | null>(null);

  const [active, setActive] = useState(0);

  const pad = (v: number) => String(v).padStart(2, "0");

  useEffect(() => {
    const root = rootRef.current;
    if (!root || total === 0) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const q = gsap.utils.selector(root);
    const bgs = q("[data-bg]") as HTMLElement[];
    const medias = q("[data-media]") as HTMLElement[];
    const bars = q("[data-progress]") as HTMLElement[];
    const videos = bgs.map((b) => b.querySelector("video"));
    const rolls = slides.map(
      (_, i) => q(`[data-roll][data-slide="${i}"]`) as HTMLElement[]
    );
    const words = slides.map(
      (_, i) => q(`[data-word][data-slide="${i}"]`) as HTMLElement[]
    );

    const delayOf = (el: Element) =>
      Number((el as HTMLElement).dataset.d ?? 0);

    let disposed = false;

    // ---------- initial state ----------
    // Every text piece is parked below its mask; progress bars are empty.
    gsap.set(rolls.flat(), { yPercent: OFFSET, autoAlpha: 1 });
    gsap.set(bars, { scaleX: 0, transformOrigin: "0% 50%" });

    // ---------- line detection (word -> wrapped line index) ----------
    const measureLines = () => {
      words.forEach((list) => {
        const tops: number[] = [];
        list.forEach((w) => {
          const top = Math.round((w.parentElement as HTMLElement).offsetTop);
          if (!tops.some((t) => Math.abs(t - top) < 4)) {
            tops.push(top);
            tops.sort((a, b) => a - b);
          }
        });
        list.forEach((w) => {
          const top = Math.round((w.parentElement as HTMLElement).offsetTop);
          const idx = tops.findIndex((t) => Math.abs(t - top) < 4);
          w.dataset.d = String(idx * CONFIG.lineStagger);
        });
      });
    };
    measureLines();

    let measureRaf = 0;
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            cancelAnimationFrame(measureRaf);
            measureRaf = requestAnimationFrame(measureLines);
          })
        : null;
    ro?.observe(root);

    if (document.fonts?.ready) void document.fonts.ready.then(measureLines);

    // ---------- video helpers ----------
    const warm = (i: number) => {
      const v = videos[i];
      if (v && v.preload !== "auto") {
        v.preload = "auto";
        v.load();
      }
    };

    // Resolve once the video can show a frame (so the wipe never reveals black)
    const whenReady = (v: HTMLVideoElement | null | undefined) =>
      new Promise<void>((resolve) => {
        if (!v || v.readyState >= 2) return resolve();

        let done = false;
        let tid = 0;
        const finish = () => {
          if (done) return;
          done = true;
          window.clearTimeout(tid);
          v.removeEventListener("loadeddata", finish);
          v.removeEventListener("error", finish);
          resolve();
        };

        v.addEventListener("loadeddata", finish);
        v.addEventListener("error", finish);
        tid = window.setTimeout(finish, CONFIG.videoWait);
        warm(videos.indexOf(v));
      });

    const playVideo = (i: number) => {
      void videos[i]?.play().catch(() => {});
    };

    // Rewind AFTER it is hidden, so the next time it appears there is no
    // visible seek (a seek during the wipe causes a stale-frame flash).
    const parkVideo = (i: number) => {
      const v = videos[i];
      if (!v) return;
      v.pause();
      if (v.readyState > 0) v.currentTime = 0;
    };

    // ---------- state ----------
    let current = 0;
    let z = 1;
    let animating = false;
    let queued: number | null = null;
    let inView = false;
    let introDone = false;
    let timer: gsap.core.Tween | null = null;
    let activeTl: gsap.core.Timeline | null = null;
    let introTween: gsap.core.Tween | null = null;
    const wipe = { p: 100 };

    // The autoplay timer IS the progress bar: one tween, one source of truth.
    const stopTimer = (retract: boolean) => {
      timer?.kill();
      timer = null;
      if (retract) {
        gsap.to(bars[current], {
          scaleX: 0,
          transformOrigin: "100% 50%",
          duration: 0.6,
          ease: "power3.out",
          overwrite: true,
        });
      }
    };

    const schedule = () => {
      stopTimer(false);
      if (reduce || !inView || total < 2) return;
      timer = gsap.fromTo(
        bars[current],
        { scaleX: 0, transformOrigin: "0% 50%" },
        {
          scaleX: 1,
          transformOrigin: "0% 50%",
          duration: CONFIG.autoplay / 1000,
          ease: "none",
          overwrite: true,
          onComplete: () => go((current + 1) % total),
        }
      );
    };

    // ---------- slide change ----------
    const go = (next: number) => {
      if (next < 0 || next >= total) return;

      // Always remember the latest request while a transition is running
      if (animating) {
        queued = next;
        return;
      }
      if (next === current) return;

      const prev = current;
      animating = true;
      introTween?.kill();
      introTween = null;
      stopTimer(true);

      const bgIn = bgs[next];
      const bgOut = bgs[prev];
      const mediaIn = medias[next];
      const mediaOut = medias[prev];

      const finish = () => {
        gsap.set(bgOut, { autoAlpha: 0 });
        gsap.set(mediaOut, { xPercent: 0, scale: 1 });
        gsap.set(rolls[prev], { yPercent: OFFSET });
        clearWipe(bgIn);
        parkVideo(prev);
        warm((current + 1) % total);
        animating = false;

        if (queued !== null) {
          const n = queued;
          queued = null;
          go(n);
        } else {
          schedule();
        }
      };

      const start = () => {
        if (disposed) return;

        current = next;
        setActive(next);
        playVideo(next);
        z += 1;

        // Reduced motion: swap instantly
        if (reduce) {
          gsap.set(bgIn, { autoAlpha: 1, zIndex: z });
          gsap.set(rolls[prev], { yPercent: OFFSET });
          gsap.set(rolls[next], { yPercent: 0 });
          finish();
          return;
        }

        // Prepare the incoming layer (mask first) before the first painted frame
        initWipe(bgIn);
        wipe.p = 100;
        gsap.set(bgIn, { autoAlpha: 1, zIndex: z });
        gsap.set(mediaIn, {
          scale: CONFIG.media.fromScale,
          xPercent: CONFIG.media.fromX,
        });

        // Text sequencing: the old text must be completely gone before the new
        // text starts, otherwise the two quotes cross in the same grid cell.
        const maxOutDelay = rolls[prev].reduce(
          (m, el) => Math.max(m, delayOf(el)),
          0
        );
        const textOutEnd =
          CONFIG.out.duration +
          maxOutDelay * CONFIG.out.delayFactor +
          CONFIG.in.gap;

        activeTl = gsap
          .timeline({ onComplete: finish })
          // Feathered wipe
          .to(
            wipe,
            {
              p: 0,
              duration: CONFIG.wipe.duration,
              ease: CONFIG.wipe.ease,
              onUpdate: () => moveWipe(bgIn, wipe.p),
            },
            CONFIG.wipe.delay
          )
          // Parallax settle of the incoming media
          .to(
            mediaIn,
            {
              scale: 1,
              xPercent: 0,
              duration: CONFIG.media.duration,
              ease: CONFIG.media.ease,
            },
            CONFIG.wipe.delay
          )
          // Outgoing media drifts the other way
          .to(
            mediaOut,
            {
              xPercent: CONFIG.mediaOut.x,
              scale: CONFIG.mediaOut.scale,
              duration: CONFIG.mediaOut.duration,
              ease: CONFIG.mediaOut.ease,
            },
            0
          )
          // 1) Outgoing text rolls up and fully out
          .to(
            rolls[prev],
            {
              yPercent: -OFFSET,
              duration: CONFIG.out.duration,
              ease: CONFIG.out.ease,
              overwrite: "auto",
              stagger: (_i: number, el: Element) =>
                delayOf(el) * CONFIG.out.delayFactor,
            },
            0
          )
          // 2) Only then, incoming text rolls up from below, line by line
          .fromTo(
            rolls[next],
            { yPercent: OFFSET },
            {
              yPercent: 0,
              duration: CONFIG.in.duration,
              ease: CONFIG.in.ease,
              stagger: (_i: number, el: Element) => delayOf(el),
            },
            textOutEnd
          );
      };

      void whenReady(videos[next]).then(start);
    };

    goRef.current = go;

    // ---------- intro + autoplay only while visible ----------
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;

        if (inView) {
          playVideo(current);
          warm((current + 1) % total);

          if (!introDone) {
            introDone = true;
            introTween = gsap.fromTo(
              rolls[current],
              { yPercent: OFFSET },
              {
                yPercent: 0,
                duration: reduce ? 0 : CONFIG.in.duration,
                ease: CONFIG.in.ease,
                stagger: (_i: number, el: Element) => 0.1 + delayOf(el),
              }
            );
          }

          if (!animating) schedule();
        } else {
          stopTimer(true);
          videos[current]?.pause();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(root);

    // ---------- touch swipe ----------
    let startX = 0;
    let startY = 0;
    let tracking = false;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      tracking = true;
      startX = e.clientX;
      startY = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      if (!tracking) return;
      tracking = false;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) < CONFIG.swipe || Math.abs(dx) < Math.abs(dy)) return;
      go((current + (dx < 0 ? 1 : -1) + total) % total);
    };
    const onCancel = () => {
      tracking = false;
    };

    root.addEventListener("pointerdown", onDown, { passive: true });
    root.addEventListener("pointerup", onUp, { passive: true });
    root.addEventListener("pointercancel", onCancel, { passive: true });

    return () => {
      disposed = true;
      goRef.current = null;
      timer?.kill();
      activeTl?.kill();
      introTween?.kill();
      gsap.killTweensOf([...rolls.flat(), ...bgs, ...medias, ...bars, wipe]);
      io.disconnect();
      ro?.disconnect();
      cancelAnimationFrame(measureRaf);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointercancel", onCancel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total]);

  // ============================================
  // RENDER
  // ============================================

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Testimonials"
      className="relative h-[100svh] min-h-[560px] w-full touch-pan-y select-none overflow-hidden bg-neutral-950 font-display text-white [--pad:clamp(1rem,1.15vw,1.4rem)] [text-shadow:0_1px_24px_rgb(0_0_0/0.3)]"
    >
      {/* ---------- Backgrounds (own stacking context) ---------- */}
      <div className="absolute inset-0 isolate z-0">
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            data-bg
            className={`absolute inset-0 overflow-hidden ${
              i === 0 ? "" : "invisible opacity-0"
            }`}
            style={i === 0 ? { zIndex: 1 } : undefined}
          >
            <div data-media className="absolute inset-0 will-change-transform">
              {slide.media.type === "video" ? (
                <video
                  muted
                  loop
                  playsInline
                  disablePictureInPicture
                  tabIndex={-1}
                  preload={i === 0 ? "auto" : "none"}
                  poster={slide.media.poster}
                  aria-hidden="true"
                  className="h-full w-full object-cover"
                >
                  <source src={slide.media.src} type="video/mp4" />
                </video>
              ) : (
                <img
                  src={slide.media.src}
                  alt=""
                  draggable={false}
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Scrims keep text readable on bright frames */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-2/5 bg-gradient-to-b from-black/45 via-black/15 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-2/5 bg-gradient-to-t from-black/45 via-black/15 to-transparent" />

      {/* ---------- Quote (top-left) ---------- */}
      <div className="absolute left-[var(--pad)] top-24 z-20 grid w-[calc(100%-2*var(--pad))] max-w-[44rem] lg:max-w-[40vw]">
        {slides.map((slide, i) => (
          <blockquote
            key={slide.id}
            aria-hidden={i !== active}
            className="text-[clamp(1.6rem,0.9rem+1.45vw,2.9rem)] font-normal leading-[1.1] tracking-[-0.03em] [grid-area:1/1] [text-wrap:pretty]"
          >
            <span className="sr-only">{slide.quote}</span>
            <span aria-hidden="true">
              {slide.quote
                .split(/\s+/)
                .filter(Boolean)
                .map((word, w, arr) => (
                  <Fragment key={`${word}-${w}`}>
                    <span
                      className="inline-block align-top"
                      style={{
                        overflow: "hidden",
                        paddingBlock: MASK_PAD,
                        marginBlock: `-${MASK_PAD}`,
                        // keeps tight-tracked glyph edges from being clipped
                        paddingInline: "0.05em",
                        marginInline: "-0.05em",
                      }}
                    >
                      <span
                        data-roll
                        data-word
                        data-slide={i}
                        data-d="0"
                        className="inline-block whitespace-nowrap"
                        style={HIDDEN}
                      >
                        {word}
                      </span>
                    </span>
                    {w < arr.length - 1 ? " " : null}
                  </Fragment>
                ))}
            </span>
          </blockquote>
        ))}
      </div>

      {/* ---------- Counter (top-right) ---------- */}
      <div className="absolute right-[var(--pad)] top-[clamp(3.5rem,6.2vw,4.75rem)] z-20 font-mono text-[clamp(0.65rem,0.75vw,0.9rem)] font-bold tracking-[0.04em]">
        <Mask>
          <span className="grid">
            {slides.map((slide, i) => (
              <span
                key={slide.id}
                data-roll
                data-slide={i}
                data-d={DELAY.counter}
                aria-hidden={i !== active}
                className="block text-right [grid-area:1/1]"
                style={HIDDEN}
              >
                {pad(i + 1)}/{pad(total)}
              </span>
            ))}
          </span>
        </Mask>
      </div>

      {/* ---------- Author (bottom-left) ---------- */}
      <div className="absolute bottom-[calc(var(--pad)+2.6rem)] left-[var(--pad)] z-20 flex flex-col gap-[clamp(1.25rem,2.1vw,2.5rem)] sm:bottom-[clamp(1.25rem,2.6vw,3.25rem)]">
        {/* Avatar */}
        <div className="relative h-[clamp(64px,5.1vw,100px)] w-[clamp(64px,5.1vw,100px)] overflow-hidden">
          {slides.map((slide, i) => (
            <img
              key={slide.id}
              data-roll
              data-slide={i}
              data-d={DELAY.avatar}
              src={slide.author.avatarSrc}
              alt={i === active ? slide.author.name : ""}
              draggable={false}
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
              style={HIDDEN}
            />
          ))}
        </div>

        {/* Name + role */}
        <div className="grid text-[clamp(0.9rem,1.25vw,1.5rem)] leading-[1.15] tracking-[-0.02em]">
          {slides.map((slide, i) => (
            <div
              key={slide.id}
              aria-hidden={i !== active}
              className="[grid-area:1/1]"
            >
              <Mask>
                <span
                  data-roll
                  data-slide={i}
                  data-d={DELAY.name}
                  className="block text-white"
                  style={HIDDEN}
                >
                  {slide.author.name}
                </span>
              </Mask>
              <Mask>
                <span
                  data-roll
                  data-slide={i}
                  data-d={DELAY.role}
                  className="block text-white/65"
                  style={HIDDEN}
                >
                  {slide.author.role}
                </span>
              </Mask>
            </div>
          ))}
        </div>
      </div>

      {/* ---------- Navigation (bottom-right) ---------- */}
      <nav
        aria-label="Testimonials"
        className="absolute bottom-[var(--pad)] right-[var(--pad)] z-30 max-sm:left-[var(--pad)] sm:bottom-[clamp(1.25rem,2.6vw,3.25rem)]"
      >
        <ul className="flex items-end justify-between gap-[clamp(1rem,1.7vw,2.25rem)] max-sm:w-full sm:justify-end">
          {slides.map((slide, i) => {
            const selected = i === active;
            return (
              <li key={slide.id}>
                <button
                  type="button"
                  aria-current={selected ? "true" : undefined}
                  onClick={() => goRef.current?.(i)}
                  className={`relative block whitespace-nowrap py-2 font-mono text-[clamp(0.6rem,0.75vw,0.9rem)] font-bold uppercase tracking-[0.06em] transition-colors duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] focus:outline-none focus-visible:underline focus-visible:underline-offset-4 ${
                    selected ? "text-white" : "text-white/55 hover:text-white/85"
                  }`}
                >
                  {slide.brand}
                  {/* Track + autoplay progress (the bar is driven by GSAP) */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 bottom-0 h-px bg-white/25 transition-opacity duration-500 ${
                      selected ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  <span
                    data-progress
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-white"
                    style={{ transform: "scaleX(0)", transformOrigin: "0% 50%" }}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
