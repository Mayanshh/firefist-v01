import { getAboutData } from "@/lib/getAboutData";
import { AboutClient } from "./AboutClient";

export default async function About() {
  const data = await getAboutData();

  return (
    <main
      id="about"
      className="w-full min-h-screen bg-surface flex flex-col items-start justify-start px-6 md:px-8 pt-16 pb-12"
    >
      <h1
        id="about-heading"
        className="text-ink-muted font-editorial tracking-[-0.08em] text-2xl"
      >
        {data.heading}
      </h1>

      <div
        role="separator"
        aria-hidden="true"
        className="h-px w-full bg-border mt-24 md:mt-40"
      />

      <AboutClient data={data} />
    </main>
  );
}