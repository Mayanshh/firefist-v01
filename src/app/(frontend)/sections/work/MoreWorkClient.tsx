"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import type { MoreWorkData } from "@/types/work";

interface MoreWorkClientProps {
  data: MoreWorkData;
}

// ============================================
// TUNING
// ============================================

const CONFIG = {
  /** How softly the card trails the cursor (seconds, higher = floatier). */
  follow: 0.9,
  /** Pointer travel (px) before the next image is revealed. Scales with width. */
  stepMin: 110,
  stepMax: 200,
  stepRatio: 0.09,
  /** Autoplay interval on touch devices (ms). */
  autoplay: 2200,
  /** Clip reveal of each new image. */
  reveal: 0.9,
};

export function MoreWorkClient({ data }: MoreWorkClientProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  // Only used for the link target. All motion bypasses React.
  const [activeIndex, setActiveIndex] = useState(0);

  const formattedCount = String(data.items.length).padStart(2, "0");
  const activeItem = data.items[activeIndex] ?? data.items[0];

  useEffect(() => {
    const container = containerRef.current;
    const card = cardRef.current;
    if (!container || !card) return;

    const layers = gsap.utils.toArray<HTMLElement>("[data-layer]", card);
    const images = layers.map((l) => l.firstElementChild as HTMLElement);
    const n = layers.length;
    if (!n) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        pointer: "(hover: hover) and (pointer: fine)",
        reduce: "(prefers-reduced-motion: reduce)",
      },
      (ctx) => {
        const { pointer, reduce } = ctx.conditions as Record<string, boolean>;

        // ---------- initial state ----------
        gsap.set(layers, { autoAlpha: 0, zIndex: 0 });
        gsap.set(layers[0], {
          autoAlpha: 1,
          zIndex: 1,
          clipPath: "inset(0% 0% 0% 0%)",
        });
        gsap.set(images, { scale: 1 });
        gsap.set(card, {
          xPercent: -50,
          yPercent: -50,
          x: 0,
          y: 0,
          autoAlpha: 0,
          scale: 0.85,
        });

        let current = 0;
        let z = 1;
        setActiveIndex(0);

        // ---------- image swap: clip-path wipe + settling scale ----------
        const show = (next: number) => {
          if (next === current) return;

          const el = layers[next];
          const img = images[next];
          current = next;
          setActiveIndex(next);

          gsap.killTweensOf([el, img]);
          z += 1;
          const myZ = z;

          if (reduce) {
            gsap.set(layers, { autoAlpha: 0 });
            gsap.set(el, {
              autoAlpha: 1,
              zIndex: myZ,
              clipPath: "inset(0% 0% 0% 0%)",
            });
            return;
          }

          gsap.set(el, {
            autoAlpha: 1,
            zIndex: myZ,
            clipPath: "inset(100% 0% 0% 0%)",
          });
          gsap.set(img, { scale: 1.3 });

          gsap.to(el, {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: CONFIG.reveal,
            ease: "expo.out",
            onComplete: () => {
              // Hide only layers that are underneath this one
              layers.forEach((l) => {
                if (l !== el && Number(gsap.getProperty(l, "zIndex")) < myZ) {
                  gsap.set(l, { autoAlpha: 0 });
                }
              });
            },
          });
          gsap.to(img, { scale: 1, duration: 1.2, ease: "expo.out" });
        };

        // =====================================
        // DESKTOP: card trails the cursor
        // =====================================
        if (pointer) {
          const xTo = gsap.quickTo(card, "x", {
            duration: reduce ? 0.01 : CONFIG.follow,
            ease: "power3.out",
          });
          const yTo = gsap.quickTo(card, "y", {
            duration: reduce ? 0.01 : CONFIG.follow,
            ease: "power3.out",
          });

          let rect = container.getBoundingClientRect();
          let inside = false;
          let lastX = 0;
          let lastY = 0;
          let travel = 0;

          const step = () =>
            gsap.utils.clamp(
              CONFIG.stepMin,
              CONFIG.stepMax,
              rect.width * CONFIG.stepRatio
            );

          const enter = (e: PointerEvent) => {
            rect = container.getBoundingClientRect();
            inside = true;
            travel = 0;
            lastX = e.clientX;
            lastY = e.clientY;

            // Appear exactly at the cursor (no fly-in from the old position)
            gsap.set(card, { x: e.clientX - rect.left, y: e.clientY - rect.top });

            if (Number(gsap.getProperty(card, "opacity")) < 0.05) {
              gsap.set(card, { scale: 0.85 });
            }
            gsap.to(card, {
              autoAlpha: 1,
              scale: 1,
              duration: reduce ? 0 : 0.7,
              ease: "expo.out",
              overwrite: "auto",
            });
          };

          const leave = () => {
            if (!inside) return;
            inside = false;
            gsap.to(card, {
              autoAlpha: 0,
              scale: 0.9,
              duration: reduce ? 0 : 0.45,
              ease: "power3.inOut",
              overwrite: "auto",
            });
          };

          const onMove = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") return;
            if (!inside) {
              enter(e);
              return;
            }

            xTo(e.clientX - rect.left);
            yTo(e.clientY - rect.top);

            travel += Math.hypot(e.clientX - lastX, e.clientY - lastY);
            lastX = e.clientX;
            lastY = e.clientY;

            if (travel >= step()) {
              travel = 0;
              show((current + 1) % n);
            }
          };

          // Keep the card glued to the pointer while the page scrolls under it
          const onScroll = () => {
            if (!inside) return;
            rect = container.getBoundingClientRect();
            if (lastY < rect.top || lastY > rect.bottom) {
              leave();
              return;
            }
            xTo(lastX - rect.left);
            yTo(lastY - rect.top);
          };

          const onResize = () => {
            rect = container.getBoundingClientRect();
          };

          container.addEventListener("pointermove", onMove, { passive: true });
          container.addEventListener("pointerleave", leave);
          window.addEventListener("scroll", onScroll, { passive: true });
          window.addEventListener("resize", onResize, { passive: true });

          return () => {
            container.removeEventListener("pointermove", onMove);
            container.removeEventListener("pointerleave", leave);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onResize);
          };
        }

        // =====================================
        // TOUCH: centered card, autoplays while in view
        // =====================================
        const place = () =>
          gsap.set(card, {
            x: container.clientWidth / 2,
            y: container.clientHeight / 2,
          });
        place();

        const ro =
          typeof ResizeObserver !== "undefined"
            ? new ResizeObserver(place)
            : null;
        ro?.observe(container);

        let timer: number | undefined;

        const start = () => {
          gsap.to(card, {
            autoAlpha: 1,
            scale: 1,
            duration: reduce ? 0 : 0.8,
            ease: "expo.out",
            overwrite: "auto",
          });
          if (!reduce && timer === undefined) {
            timer = window.setInterval(
              () => show((current + 1) % n),
              CONFIG.autoplay
            );
          }
        };

        const stop = () => {
          gsap.to(card, {
            autoAlpha: 0,
            scale: 0.9,
            duration: reduce ? 0 : 0.4,
            ease: "power3.inOut",
            overwrite: "auto",
          });
          if (timer !== undefined) {
            window.clearInterval(timer);
            timer = undefined;
          }
        };

        const io = new IntersectionObserver(
          ([entry]) => (entry.isIntersecting ? start() : stop()),
          { threshold: 0.4 }
        );
        io.observe(container);

        return () => {
          io.disconnect();
          ro?.disconnect();
          if (timer !== undefined) window.clearInterval(timer);
        };
      },
      container
    );

    return () => mm.revert();
  }, [data.items.length]);

  return (
    <div
      ref={containerRef}
      // `isolate` + opaque bg: required so the headline's blend mode
      // has something to blend with (white text → black on the page).
      className="relative isolate mt-24 flex min-h-[80svh] w-full select-none items-center justify-center overflow-hidden bg-surface md:mt-36"
    >
      {/* Whole area is one link to the currently shown project (pointer only) */}
      <Link
        href={activeItem?.href ?? "#work"}
        tabIndex={-1}
        aria-hidden="true"
        className="absolute inset-0 z-30 cursor-pointer"
      />

      {/* Cursor-trailing preview card */}
      <div
        ref={cardRef}
        aria-hidden="true"
        className="pointer-events-none invisible absolute left-0 top-0 z-10 aspect-[3/4] w-[clamp(150px,12.5vw,260px)] overflow-hidden opacity-0 will-change-transform"
      >
        {data.items.map((item) => (
          <div
            key={item.id}
            data-layer
            className="invisible absolute inset-0 overflow-hidden opacity-0"
          >
            <img
              src={item.imageSrc}
              alt=""
              draggable={false}
              decoding="async"
              className="h-full w-full object-cover will-change-transform"
            />
          </div>
        ))}
      </div>

      {/* Headline. Inverts over the images via mix-blend-mode: difference */}
      <h2 className="pointer-events-none relative z-20 flex items-start gap-1 font-display leading-none tracking-[-0.1rem] text-white mix-blend-difference md:gap-1.5">
        <span className="text-[clamp(2.5rem,7vw,7rem)]">{data.label}</span>
        <span className="mt-[0.45em] text-[clamp(0.7rem,1.1vw,1rem)] tracking-normal">
          ({formattedCount})
        </span>
      </h2>

      {/* Accessible / keyboard route to every project (visible on focus) */}
      <ul className="sr-only focus-within:not-sr-only focus-within:absolute focus-within:bottom-6 focus-within:left-6 focus-within:z-40 focus-within:flex focus-within:flex-wrap focus-within:gap-4">
        {data.items.map((item, idx) => (
          <li key={item.id}>
            <Link
              href={item.href}
              className="font-mono text-[11px] uppercase tracking-wider text-ink-muted hover:text-ink focus-visible:text-ink focus-visible:underline focus-visible:underline-offset-4"
            >
              0{idx + 1} · {item.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
