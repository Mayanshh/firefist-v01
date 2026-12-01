"use client";

import { useEffect, useRef } from "react";

interface LocationClockDialProps {
  city: string;
  /** IANA time zone, e.g. "Asia/Kolkata". */
  timeZone: string;
}

// ============================================
// GEOMETRY (viewBox 200 × 200, radius 100 = dial edge)
// ============================================

const C = 100;
const R = {
  tickInner: 71.3,
  tickOuter: 81.2,
  activeOuter: 88.7,
  label: 59.7,
};

// One tick per hour: a 24-hour dial with midnight at 12 o'clock
const HOUR_TICKS = Array.from({ length: 24 }, (_, i) => i);

// ============================================
// COMPONENT
// ============================================

/**
 * Renders once, then updates the active tick and the minute label by writing
 * straight to the SVG (no React re-renders). Ticks only while the dial is
 * on screen and the tab is visible.
 */
export function LocationClockDial({ city, timeZone }: LocationClockDialProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const tickRef = useRef<SVGLineElement | null>(null);
  const labelRef = useRef<SVGTextElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const tick = tickRef.current;
    const label = labelRef.current;
    if (!root || !tick || !label) return;

    const options: Intl.DateTimeFormatOptions = {
      hourCycle: "h23",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    };

    let formatter: Intl.DateTimeFormat;
    try {
      formatter = new Intl.DateTimeFormat("en-GB", { ...options, timeZone });
    } catch {
      // Invalid time zone string: fall back to the visitor's own
      formatter = new Intl.DateTimeFormat("en-GB", options);
    }

    let lastMinute = -1;

    const render = () => {
      let h = 0;
      let m = 0;
      let s = 0;

      for (const part of formatter.formatToParts(new Date())) {
        if (part.type === "hour") h = Number(part.value) % 24;
        else if (part.type === "minute") m = Number(part.value);
        else if (part.type === "second") s = Number(part.value);
      }

      const angle = ((h + m / 60 + s / 3600) / 24) * 360;
      const rad = (angle * Math.PI) / 180;

      tick.setAttribute("transform", `rotate(${angle.toFixed(3)} ${C} ${C})`);
      label.setAttribute("x", (C + R.label * Math.sin(rad)).toFixed(2));
      label.setAttribute("y", (C - R.label * Math.cos(rad)).toFixed(2));

      if (m !== lastMinute) {
        label.textContent = String(m).padStart(2, "0");
        lastMinute = m;
      }
    };

    // Drift-corrected loop, aligned to real second boundaries
    let timeout = 0;
    let running = false;

    const loop = () => {
      render();
      timeout = window.setTimeout(loop, 1000 - (Date.now() % 1000) + 5);
    };

    const start = () => {
      if (running) return;
      running = true;
      loop();
    };

    const stop = () => {
      running = false;
      window.clearTimeout(timeout);
    };

    let tabVisible = !document.hidden;
    let inView = true;
    const sync = () => (tabVisible && inView ? start() : stop());

    render();
    tick.style.opacity = "1";
    label.style.opacity = "1";

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    io.observe(root);

    const onVisibility = () => {
      tabVisible = !document.hidden;
      sync();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [timeZone]);

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label={`24-hour dial showing the current local time in ${city}`}
      className="relative aspect-square w-full shrink-0 select-none rounded-full bg-[#111111]"
    >
      <svg
        viewBox="0 0 200 200"
        className="h-full w-full overflow-visible"
        aria-hidden="true"
      >
        {/* Hour ticks */}
        {HOUR_TICKS.map((hour) => (
          <line
            key={hour}
            x1={C}
            y1={C - R.tickOuter}
            x2={C}
            y2={C - R.tickInner}
            stroke="rgba(255,255,255,0.32)"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
            transform={`rotate(${hour * 15} ${C} ${C})`}
          />
        ))}

        {/* Current time: longer white tick */}
        <line
          ref={tickRef}
          x1={C}
          y1={C - R.activeOuter}
          x2={C}
          y2={C - R.tickInner}
          stroke="#FFFFFF"
          strokeWidth="1.4"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          style={{ opacity: 0, transition: "opacity 600ms ease" }}
        />

        {/* Pivot */}
        <circle cx={C} cy={C} r="1.4" fill="#FFFFFF" />

        {/* Minutes readout, sits just inside the active tick */}
        <text
          ref={labelRef}
          x={C}
          y={C - R.label}
          textAnchor="middle"
          dominantBaseline="central"
          fill="#FFFFFF"
          className="font-mono tabular-nums"
          style={{
            fontSize: 10,
            fontWeight: 500,
            opacity: 0,
            transition: "opacity 600ms ease",
          }}
        />
      </svg>
    </div>
  );
}
