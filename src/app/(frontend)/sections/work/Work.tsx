import { getWorkData } from "@/lib/getWorkData";
import { WorkClient } from "./WorkClient";
import Link from "next/link";

export default async function Work() {
  const data = await getWorkData();

  return (
    <main
      id="work"
      className="w-full min-h-screen bg-surface flex flex-col items-start justify-start px-6 md:px-8 pt-24 pb-12"
    >
      
      <div className="w-full h-fit flex flex-row items-end justify-between">
        <h1 className="text-ink text-5xl font-editorial tracking-[-0.12em]">
        {data.heading}
      </h1>
         <div className="hidden md:block">
            <Link
              href="/works"
              className="group font-display inline-flex items-center gap-2 text-sm font-medium tracking-tighter"
            >
              <span className="relative font-light text-lg">
                View all
                {/* Micro-underline expanding from left */}
                <span className="absolute -bottom-0.5 left-0 h-[1px] w-0 bg-current transition-all duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:w-full" />
              </span>

              {/* Diagonal-to-right kinetic arrow */}
              <span className="relative inline-flex h-4 w-4 items-center justify-center overflow-hidden">
                <svg
                  className="h-5 w-3 transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-x-5 group-hover:-translate-y-5"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M3.5 12.5L12.5 3.5M12.5 3.5H5.5M12.5 3.5V10.5" />
                </svg>
                <svg
                  aria-hidden="true"
                  className="absolute h-3.5 w-3.5 -translate-x-5 translate-y-5 transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-x-0 group-hover:translate-y-0"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M3.5 12.5L12.5 3.5M12.5 3.5H5.5M12.5 3.5V10.5" />
                </svg>
              </span>
            </Link>
          </div>
      </div>
      

      <WorkClient data={data} />
    </main>
  );
}