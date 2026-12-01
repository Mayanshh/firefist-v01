'use client';

import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type ElementType,
} from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { VARIANTS, type TextRevealVariant } from './textRevealVariants';

// ============================================
// TYPES
// ============================================

export interface TextRevealProps {
  /** The text to reveal. */
  children: string;

  /** Element to render. Default: "p". */
  as?: ElementType;

  /**
   * "view"   → plays once (or replays) when the text enters the viewport.
   * "scroll" → progress is tied to scroll position (scrubbed).
   */
  mode?: 'view' | 'scroll';

  /** Visual style of the reveal. */
  variant?: TextRevealVariant;

  /**
   * Delay between words.
   * view: seconds. scroll: relative units of the scrubbed timeline.
   * Defaults: 0.06 (view) / 0.1 (scroll).
   */
  stagger?: number;

  /** Where the stagger starts. */
  staggerFrom?: 'start' | 'center' | 'end' | 'edges' | 'random';

  /** Per-word duration in seconds (view mode only). Default 0.9. */
  duration?: number;

  /** Delay before starting, in seconds (view mode only). */
  delay?: number;

  /** GSAP ease. Defaults: "expo.out" (view) / "none" (scroll). */
  ease?: string;

  /** ScrollTrigger start. Defaults: "top 88%" (view) / "top 85%" (scroll). */
  start?: string;

  /** ScrollTrigger end (scroll mode). Default "bottom 55%". */
  end?: string;

  /** Scroll mode: true = hard link to scroll, number = seconds of smoothing. Default 0.6. */
  scrub?: boolean | number;

  /** View mode: play only once. If false, it reverses when scrolling back above. Default true. */
  once?: boolean;

  /** Override the variant's mask setting. */
  mask?: boolean;

  /** Vertical breathing room of the mask so descenders/accents aren't clipped. Default "0.14em". */
  maskPadding?: string;

  /** Merge extra GSAP vars into the variant's "from" / "to" for full control. */
  fromVars?: gsap.TweenVars;
  toVars?: gsap.TweenVars;

  /** Fires when the reveal finishes (view mode). */
  onComplete?: () => void;

  className?: string;
  wordClassName?: string;
  style?: CSSProperties;

  /** Show ScrollTrigger markers. */
  debug?: boolean;
}

// ============================================
// SETUP
// ============================================

const useIsoLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

let ready = false;

function setup() {
  if (ready) return;
  ready = true;

  gsap.registerPlugin(ScrollTrigger);

  // Fonts change text metrics → recalculate trigger positions once they load.
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    void document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
}

// ============================================
// COMPONENT
// ============================================

export function TextReveal({
  children,
  as: Tag = 'p',
  mode = 'view',
  variant = 'slide-up',
  stagger,
  staggerFrom = 'start',
  duration = 0.9,
  delay = 0,
  ease,
  start,
  end = 'bottom 55%',
  scrub = 0.6,
  once = true,
  mask,
  maskPadding = '0.14em',
  fromVars,
  toVars,
  onComplete,
  className,
  wordClassName,
  style,
  debug = false,
}: TextRevealProps) {
  const rootRef = useRef<HTMLElement>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const text = children;
  const words = useMemo(() => text.split(/\s+/).filter(Boolean), [text]);
  const config = VARIANTS[variant];
  const useMask = mask ?? config.mask;

  // Serialise object props so the effect only reruns on real changes.
  const fromKey = fromVars ? JSON.stringify(fromVars) : '';
  const toKey = toVars ? JSON.stringify(toVars) : '';

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    setup();

    const targets = gsap.utils.toArray<HTMLElement>('[data-word]', root);
    if (!targets.length) return;

    const from = { ...config.from, ...fromVars };
    const to = { ...config.to, ...toVars };
    const isScroll = mode === 'scroll';

    const mm = gsap.matchMedia();

    mm.add(
      {
        motion: '(prefers-reduced-motion: no-preference)',
        reduce: '(prefers-reduced-motion: reduce)',
      },
      (ctx) => {
        const conditions = (ctx.conditions ?? {}) as Record<string, boolean>;

        // Reduced motion: show the final state immediately.
        if (conditions.reduce) {
          gsap.set(targets, { clearProps: 'all' });
          onCompleteRef.current?.();
          return;
        }

        const perWordStagger = {
          each: stagger ?? (isScroll ? 0.1 : 0.06),
          from: staggerFrom,
        };

        if (isScroll) {
          // ---------- SCROLL-LINKED ----------
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: root,
              start: start ?? 'top 85%',
              end,
              scrub,
              markers: debug,
              // Only promote layers while the text is actually animating.
              onToggle: (self) =>
                gsap.set(targets, {
                  willChange: self.isActive ? 'transform, opacity' : 'auto',
                }),
            },
          });

          tl.fromTo(targets, from, {
            ...to,
            ease: ease ?? 'none',
            duration: 1,
            stagger: perWordStagger,
            force3D: true,
          });
        } else {
          // ---------- REVEAL ON VIEW ----------
          gsap.fromTo(targets, from, {
            ...to,
            ease: ease ?? 'expo.out',
            duration,
            delay,
            stagger: perWordStagger,
            force3D: true,
            scrollTrigger: {
              trigger: root,
              start: start ?? 'top 88%',
              once,
              toggleActions: once
                ? 'play none none none'
                : 'play none none reverse',
              markers: debug,
            },
            onStart: () => {
              gsap.set(targets, { willChange: 'transform, opacity' });
            },
            onComplete: () => {
              gsap.set(targets, { willChange: 'auto' });
              onCompleteRef.current?.();
            },
          });
        }
      },
      root
    );

    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    text,
    mode,
    variant,
    stagger,
    staggerFrom,
    duration,
    delay,
    ease,
    start,
    end,
    scrub,
    once,
    debug,
    fromKey,
    toKey,
  ]);

  const maskStyle: CSSProperties = useMask
    ? {
        display: 'inline-block',
        overflow: 'hidden',
        verticalAlign: 'top',
        paddingBlock: maskPadding,
        marginBlock: `-${maskPadding}`,
      }
    : { display: 'inline-block', verticalAlign: 'top' };

  return (
    <Tag ref={rootRef} className={className} style={style}>
      {/* Real text for screen readers / SEO; the animated copy is hidden from AT */}
      <span className="sr-only">{text}</span>

      <span aria-hidden="true">
        {words.map((word, i) => (
          <Fragment key={`${word}-${i}`}>
            <span style={maskStyle}>
              <span
                data-word
                className={wordClassName}
                style={{
                  display: 'inline-block',
                  whiteSpace: 'nowrap',
                  ...config.css,
                }}
              >
                {word}
              </span>
            </span>
            {i < words.length - 1 ? ' ' : null}
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}
