import { getTestimonialsData } from "@/lib/getTestimonialsData";
import { TestimonialsClient } from "./TestimonialsClient";

export default async function Testimonials() {
  const data = await getTestimonialsData();

  return (
    <section
      id="testimonials"
      aria-label={data.label}
      className="relative w-full"
    >
      <TestimonialsClient data={data} />
    </section>
  );
}
