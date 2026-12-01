"use client";

import { TextReveal } from "@/components/motion/TextReveal";
import type { AboutData } from "@/types/about";
import { BrandNameRotator } from "./BrandNameRotator";

interface AboutClientProps {
  data: AboutData;
}

export function AboutClient({ data }: AboutClientProps) {
  return (
    <section
      aria-labelledby="about-heading"
      className="mt-12 md:mt-16 w-full flex flex-col md:flex-row items-start justify-between gap-8 md:gap-0"
    >
      <div className="w-full md:w-1/4">
        <BrandNameRotator
          names={data.brandNames}
          intervalMs={data.cycleIntervalMs}
        />
      </div>

      <div className="w-full md:w-3/4 flex flex-col gap-14 md:gap-25">
        {data.statements.map((statement) => (
          <TextReveal
            key={statement.id}
            mode="scroll"
            variant="blur"
            className="text-2xl sm:text-3xl md:text-[2.5rem] leading-[1.1] tracking-tighter text-ink"
          >
            {statement.text}
          </TextReveal>
        ))}
      </div>
    </section>
  );
}