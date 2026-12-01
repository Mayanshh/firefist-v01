import type { Metadata } from "next";
import { Newsreader } from "next/font/google";
import Works from "@/sections/works-page";

// Light display serif for the project wheel. Swap for your own serif by keeping
// the --font-serif variable name.
const serif = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  axes: ["opsz"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Work",
  description: "Selected work.",
};

export default function WorkPage() {
  return (
    <div className={`${serif.variable} flex flex-1 flex-col`}>
      <Works />
    </div>
  );
}
