import type { MoreWorkData } from "@/types/work";
import { MoreWorkClient } from "./MoreWorkClient";

interface MoreWorkProps {
  data: MoreWorkData;
}

export function MoreWork({ data }: MoreWorkProps) {
  return (
    <section aria-label={data.label} className="w-full">
      <MoreWorkClient data={data} />
    </section>
  );
}