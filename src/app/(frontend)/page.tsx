import { Hero } from "@/sections/hero/Hero";
import About from "@/sections/about";
import Work from "@/sections/work";
import Testimonials from "@/sections/testimonials/Testimonials";
import Services from "./sections/services-page";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 bg-surface h-full w-screen font-display">
      <Hero />
      <About />
      <Work />
      <Services />
      <Testimonials />
    </div>
  );
}
