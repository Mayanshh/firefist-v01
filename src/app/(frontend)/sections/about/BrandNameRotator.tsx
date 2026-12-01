"use client";

import { useEffect, useState } from "react";

interface BrandNameRotatorProps {
  names: string[];
  intervalMs?: number;
}

export function BrandNameRotator({
  names,
  intervalMs = 2800,
}: BrandNameRotatorProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);

  useEffect(() => {
    if (names.length <= 1) return;

    const timer = window.setInterval(() => {
      setActiveIndex((current) => {
        setPrevIndex(current);
        return (current + 1) % names.length;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [names.length, intervalMs]);

  if (!names.length) return null;

  return (
    <div
      className="relative inline-grid overflow-hidden py-1"
      aria-live="polite"
      aria-atomic="true"
    >
      {names.map((name, index) => {
        const isActive = index === activeIndex;
        const isPrevious = index === prevIndex;

        let stateClasses =
          "translate-y-[115%] opacity-0 blur-[4px] pointer-events-none";

        if (isActive) {
          stateClasses =
            "translate-y-0 opacity-100 blur-0 pointer-events-auto";
        } else if (isPrevious) {
          stateClasses =
            "-translate-y-[115%] opacity-0 blur-[4px] pointer-events-none";
        }

        return (
          <span
            key={`${name}-${index}`}
            aria-hidden={!isActive}
            className={`col-start-1 row-start-1 text-ink-muted font-editorial tracking-[-0.06em] text-xl select-none transition-[transform,opacity,filter] duration-900 ease-[var(--curve-editorial)] will-animate ${stateClasses}`}
          >
            {name}
          </span>
        );
      })}
    </div>
  );
}