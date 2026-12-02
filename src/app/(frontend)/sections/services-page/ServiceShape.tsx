import type { CSSProperties } from "react";
import type { ServiceShapeKind } from "@/types/services-page";

/**
 * Minimal abstract marks, one per service. Pure CSS: every shape reads the
 * `--p` custom property (0 -> 1) that the parent panel updates on scroll, so
 * there is no per-shape JavaScript and only transforms/radius change.
 * Colour comes from `currentColor`, so it inverts with the panel tone.
 */

const vars = (v: Record<string, string | number>) => v as CSSProperties;

function Rings() {
  return (
    <div className="relative aspect-square w-full">
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className="absolute rounded-full border border-current"
          style={{
            inset: `${i * 12}%`,
            opacity: 0.3 + i * 0.22,
            transform: `scale(calc(${0.35 + i * 0.05} + var(--p) * ${0.65 - i * 0.05}))`,
          }}
        />
      ))}
      <span className="absolute left-1/2 top-1/2 h-[3%] w-[3%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-current" />
    </div>
  );
}

function Morph() {
  return (
    <div className="relative aspect-square w-full">
      <span
        className="absolute inset-[12%] border border-current"
        style={{
          borderRadius: "calc(var(--p) * 50%)",
          transform: "rotate(calc(var(--p) * 90deg))",
        }}
      />
      <span
        className="absolute inset-[36%] bg-current"
        style={{
          borderRadius: "calc((1 - var(--p)) * 50%)",
          transform: "rotate(calc(var(--p) * -90deg))",
        }}
      />
    </div>
  );
}

const GRID = 7;

function Grid() {
  return (
    <div
      className="grid aspect-square w-full place-items-center"
      style={{ gridTemplateColumns: `repeat(${GRID}, 1fr)` }}
    >
      {Array.from({ length: GRID * GRID }, (_, k) => {
        const r = Math.floor(k / GRID);
        const c = k % GRID;
        const d = (r + c) / ((GRID - 1) * 2); // 0 (top-left) -> 1 (bottom-right)
        return (
          <span
            key={k}
            className="h-[16%] w-[16%] rounded-full bg-current"
            style={{
              ...vars({ "--d": d.toFixed(3) }),
              transform: "scale(clamp(0, calc(var(--p) * 2.4 - var(--d) * 1.4), 1))",
            }}
          />
        );
      })}
    </div>
  );
}

function Orbit() {
  return (
    <div className="relative aspect-square w-full">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="absolute inset-0 rounded-full border border-current"
          style={{
            opacity: 0.4 + i * 0.3,
            transform: `rotate(calc(var(--p) * ${120 + i * 40}deg + ${i * 60}deg)) scaleY(${0.28 + i * 0.12})`,
          }}
        />
      ))}
      <span
        className="absolute left-1/2 top-1/2 h-[6%] w-[6%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-current"
        style={{ transform: "translate(-50%,-50%) scale(calc(0.4 + var(--p) * 0.6))" }}
      />
    </div>
  );
}

const BARS = 5;

function Steps() {
  return (
    <div className="relative flex aspect-square w-full items-end gap-[4%] border-b border-current/40 pb-0">
      {Array.from({ length: BARS }, (_, i) => (
        <span
          key={i}
          className="flex-1 bg-current"
          style={{
            height: `calc(var(--p) * ${(i + 1) * (100 / BARS) * 0.94}%)`,
            opacity: 0.35 + (i / (BARS - 1)) * 0.65,
          }}
        />
      ))}
    </div>
  );
}

export function ServiceShape({ kind }: { kind: ServiceShapeKind }) {
  switch (kind) {
    case "rings":
      return <Rings />;
    case "morph":
      return <Morph />;
    case "grid":
      return <Grid />;
    case "orbit":
      return <Orbit />;
    case "steps":
      return <Steps />;
  }
}
