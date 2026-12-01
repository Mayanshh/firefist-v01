'use client';

import { useEffect, useRef, useState } from 'react';
import { HeroData } from '@/types/hero';

interface HeroClientProps {
  data: HeroData;
}

// ============================================
// CUSTOMIZABLE VIDEO LAYOUT
// ============================================

const VIDEO_LAYOUT = {
  mobileBreakpoint: 768,

  // Small floating state (bottom-right of the hero)
  initial: {
    desktopWidth: 288,
    mobileWidth: 168,
    desktopMargin: 24,
    mobileMargin: 16,
    desktopBottom: 24,
    mobileBottom: 16,
    radius: 10,
  },

  // Full state: covers the whole second section, minus this gap on every side
  final: {
    desktopInset: 16,
    mobileInset: 8,
    radius: 20,
  },

  // Extra scroll distance (in dvh) the video stays full-size before leaving
  holdDvh: 60,

  // 0–1: how quickly the animation catches up with the scroll (lower = softer)
  smoothing: 0.14,

  // Label fades in only once the video is (almost) fully scaled
  labelStart: 0.88,
};

// ============================================
// HELPERS
// ============================================

const clamp = (v: number, min = 0, max = 1) => Math.min(Math.max(v, min), max);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// ============================================
// HERO CLIENT
// ============================================

export function HeroClient({ data }: HeroClientProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoWrapperRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const userPausedRef = useRef(false);

  const [mounted, setMounted] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [hasVideoError, setHasVideoError] = useState(false);

  // ============================================
  // MOUNT ANIMATION
  // ============================================

  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // ============================================
  // VIDEO PLAYBACK
  // ============================================

  useEffect(() => {
    const video = videoRef.current;

    if (!video || !data.media.videoSrc) {
      setHasVideoError(!data.media.videoSrc);
      return;
    }

    setHasVideoError(false);
    setIsMuted(true);

    video.defaultMuted = true;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;

    const playPromise = video.play();

    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'NotSupportedError') {
          setHasVideoError(true);
        }
        setIsPlaying(false);
      });
    }
  }, [data.media.videoSrc]);

  // Pause when the whole section is off-screen, resume when it returns
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(([entry]) => {
      const video = videoRef.current;
      if (!video) return;

      if (entry.isIntersecting) {
        if (!userPausedRef.current) void video.play().catch(() => {});
      } else {
        video.pause();
      }
    });

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // ============================================
  // SCROLL-DRIVEN VIDEO TRANSFORMATION
  // The video lives in a sticky stage (one viewport tall) that spans the
  // whole section, so it never needs `position: fixed` and it is released
  // naturally when the section ends.
  // ============================================

  useEffect(() => {
    const section = sectionRef.current;
    const hero = heroRef.current;
    const stage = stageRef.current;
    const wrapper = videoWrapperRef.current;
    const label = labelRef.current;

    if (!section || !hero || !stage || !wrapper) return;

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let stageW = stage.clientWidth;
    let stageH = stage.clientHeight;
    let target = 0;
    let current = 0;
    let rafId = 0;
    let running = false;

    const measure = () => {
      const travel = hero.offsetHeight || stageH || 1;
      return clamp(-section.getBoundingClientRect().top / travel);
    };

    const apply = (p: number) => {
      const eased = easeInOutCubic(p);
      const isMobile = stageW < VIDEO_LAYOUT.mobileBreakpoint;
      const { initial, final } = VIDEO_LAYOUT;

      // Start: small, bottom-right
      const w0 = isMobile ? initial.mobileWidth : initial.desktopWidth;
      const h0 = (w0 * 9) / 16;
      const x0 =
        stageW - (isMobile ? initial.mobileMargin : initial.desktopMargin) - w0;
      const y0 =
        stageH - (isMobile ? initial.mobileBottom : initial.desktopBottom) - h0;

      // End: covers the stage with a small gap all around
      const inset = isMobile ? final.mobileInset : final.desktopInset;
      const w1 = stageW - inset * 2;
      const h1 = stageH - inset * 2;

      const w = lerp(w0, w1, eased);
      const h = lerp(h0, h1, eased);
      const x = lerp(x0, inset, eased);
      const y = lerp(y0, inset, eased);

      wrapper.style.width = `${w}px`;
      wrapper.style.height = `${h}px`;
      wrapper.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      wrapper.style.borderRadius = `${lerp(initial.radius, final.radius, eased)}px`;

      if (label) {
        const t = clamp((p - VIDEO_LAYOUT.labelStart) / (1 - VIDEO_LAYOUT.labelStart));
        label.style.opacity = `${t}`;
        label.style.transform = `translateY(${(1 - t) * 10}px)`;
      }
    };

    const tick = () => {
      const diff = target - current;

      if (Math.abs(diff) < 0.0005) {
        current = target;
        apply(current);
        running = false;
        return;
      }

      current += diff * VIDEO_LAYOUT.smoothing;
      apply(current);
      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      target = measure();

      if (reduceMotion) {
        current = target;
        apply(current);
        return;
      }

      if (!running) {
        running = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onResize = () => {
      stageW = stage.clientWidth;
      stageH = stage.clientHeight;
      target = measure();
      current = target;
      apply(current);
    };

    // Initial state, no animation
    target = measure();
    current = target;
    apply(current);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    // Catches mobile address-bar (dvh) changes that don't fire `resize`
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(onResize)
        : null;
    ro?.observe(stage);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      ro?.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, []);

  // ============================================
  // PLAY / PAUSE
  // ============================================

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video || hasVideoError) return;

    if (video.paused) {
      userPausedRef.current = false;
      void video.play().catch(() => {});
      setIsPlaying(true);
    } else {
      userPausedRef.current = true;
      video.pause();
      setIsPlaying(false);
    }
  };

  // ============================================
  // SOUND TOGGLE
  // ============================================

  const handleToggleSound = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();

    const video = videoRef.current;
    if (!video || hasVideoError) return;

    const nextMuted = !isMuted;

    video.muted = nextMuted;
    setIsMuted(nextMuted);

    if (!nextMuted && video.paused && !userPausedRef.current) {
      void video.play().catch(() => {});
    }
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <section ref={sectionRef} className="relative w-full select-none">
      {/* ========================================
          FLOATING SHOWCASE VIDEO
          Full-height layer spanning the whole section. The sticky stage
          inside it is exactly one viewport tall and holds the video.
          NOTE: no ancestor may have overflow hidden/auto, or sticky breaks.
      ======================================== */}

      <div className="pointer-events-none absolute inset-0 z-20">
        <div ref={stageRef} className="sticky top-0 h-[100dvh] w-full">
          <div
            ref={videoWrapperRef}
            className={`pointer-events-auto absolute left-0 top-0 overflow-hidden bg-neutral-900 transition-opacity duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] ${
              mounted ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ willChange: 'transform, width, height' }}
          >
            {data.media.videoSrc && !hasVideoError ? (
              <video
                key={data.media.videoSrc}
                ref={videoRef}
                autoPlay
                loop
                playsInline
                preload="auto"
                poster={data.media.imageSrc}
                onError={() => setHasVideoError(true)}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                className="absolute inset-0 h-full w-full object-cover"
              >
                <source src={data.media.videoSrc} type="video/mp4" />
              </video>
            ) : (
              <div className="flex h-full w-full items-center justify-center px-3 text-center text-[10px] uppercase tracking-[0.18em] text-neutral-400">
                Video unavailable
              </div>
            )}

            {/* Play / pause hit area (separate from the sound button) */}
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={isPlaying ? 'Pause showreel video' : 'Play showreel video'}
              className="absolute inset-0 z-10 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/70"
            />

            {/* Label: only visible once the video is scaled to full */}
            <span
              ref={labelRef}
              style={{ opacity: 0 }}
              className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-4 text-center text-sm font-medium tracking-tight text-white will-change-[opacity,transform] md:text-base"
            >
              {data.media.videoLabel ?? 'Play Showreel'}
            </span>

            {/* Sound control */}
            {!hasVideoError && (
              <button
                type="button"
                onClick={handleToggleSound}
                aria-pressed={!isMuted}
                aria-label={isMuted ? 'Turn sound on' : 'Turn sound off'}
                className="absolute bottom-3 right-3 z-20 inline-flex items-center justify-center rounded-full bg-black/25 p-2.5 text-white backdrop-blur-md transition-colors duration-300 hover:bg-black/45 focus:outline-none focus-visible:ring-1 focus-visible:ring-white/70"
              >
                <span
                  aria-hidden="true"
                  className="flex h-3 w-3 items-end justify-between gap-[2px]"
                >
                  <span
                    className={`w-[2px] rounded-full bg-white transition-all duration-300 motion-reduce:animate-none ${
                      isMuted ? 'h-[2px] opacity-60' : 'h-2.5 animate-pulse'
                    }`}
                  />
                  <span
                    style={{ animationDelay: '150ms' }}
                    className={`w-[2px] rounded-full bg-white transition-all duration-300 motion-reduce:animate-none ${
                      isMuted ? 'h-[2px] opacity-60' : 'h-3 animate-pulse'
                    }`}
                  />
                  <span
                    style={{ animationDelay: '300ms' }}
                    className={`w-[2px] rounded-full bg-white transition-all duration-300 motion-reduce:animate-none ${
                      isMuted ? 'h-[2px] opacity-60' : 'h-2 animate-pulse'
                    }`}
                  />
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ========================================
          HERO IMAGE — FIRST 100dvh
      ======================================== */}

      <div
        ref={heroRef}
        className="relative h-[100dvh] w-full overflow-hidden"
      >
        <img
          src={data.media.imageSrc}
          alt={data.media.imageAlt}
          className={`h-full w-full object-cover object-center transition-[transform,opacity] duration-[1200ms] ease-[cubic-bezier(0.19,1,0.22,1)] motion-reduce:transition-none ${
            mounted ? 'scale-100 opacity-100' : 'scale-105 opacity-0'
          }`}
          loading="eager"
          decoding="async"
        />

        {/* Headline */}
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center">
          <h1 className="max-w-5xl text-4xl font-normal leading-[1.08] tracking-[-0.025em] text-white sm:text-5xl md:text-6xl lg:text-[4.25rem]">
            {data.headlineLines.map((line, index) => (
              // Bottom padding + negative margin stops descenders being clipped
              <span
                key={index}
                className="-mb-[0.12em] block overflow-hidden pb-[0.12em]"
              >
                <span
                  style={{
                    transitionDelay: mounted ? `${180 + index * 110}ms` : '0ms',
                  }}
                  className={`block transition-transform duration-[950ms] ease-[cubic-bezier(0.19,1,0.22,1)] will-change-transform motion-reduce:transition-none ${
                    mounted ? 'translate-y-0' : 'translate-y-[110%]'
                  }`}
                >
                  {line}
                </span>
              </span>
            ))}
          </h1>
        </div>
      </div>

      {/* ========================================
          SECOND SECTION
          One viewport tall (what the video covers) plus a hold distance
          so the full-size video rests before scrolling away.
      ======================================== */}

      <div
        className="relative flex w-full items-end bg-[var(--bg-display,#ffffff)] px-4 pb-10 md:px-6"
        style={{ height: `${100 + VIDEO_LAYOUT.holdDvh}dvh` }}
      >
        <span className="text-xs text-neutral-500">About</span>
      </div>
    </section>
  );
}
