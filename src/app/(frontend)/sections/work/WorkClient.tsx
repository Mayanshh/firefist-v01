"use client";

import { useRef, useState } from "react";
import type { WorkData, WorkProject } from "@/types/work";
import { MoreWork } from "./MoreWork";

interface WorkClientProps {
  data: WorkData;
}

function WorkCard({
  project,
  isFullWidth,
}: {
  project: WorkProject;
  isFullWidth: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseEnter = () => {
    setIsHovered(true);
    const video = videoRef.current;
    if (!video) return;

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Ignore playback interruption if cursor leaves quickly
      });
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    const video = videoRef.current;
    if (!video) return;

    video.pause();
  };

  return (
    <article
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`group w-full ${
        isFullWidth ? "lg:w-full" : "lg:w-[49%]"
      } flex flex-col items-center justify-between overflow-hidden`}
    >
      <div className="w-full h-[65vh] sm:h-[80vh] lg:h-[96vh] overflow-hidden bg-surface-elevated">
        <video
          ref={videoRef}
          loop
          muted
          playsInline
          preload="metadata"
          poster={project.posterSrc}
          className={`h-full w-full object-cover gpu-layer transition-transform duration-700 ease-[var(--curve-editorial)] ${
            isHovered ? "scale-[1.02]" : "scale-100"
          }`}
        >
          <source src={project.videoSrc} type="video/mp4" />
        </video>
      </div>

      <div className="w-full py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h2 className="relative inline-flex overflow-hidden py-0.5 text-lg tracking-tighter font-display text-ink-muted transition-colors duration-300 group-hover:text-ink">
          <span className="inline-block transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:-translate-y-full">
            {project.brandName}
          </span>

          <span
            aria-hidden="true"
            className="absolute inset-0 inline-block translate-y-full py-0.5 transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-y-0"
          >
            {project.brandName}
          </span>
        </h2>

        <ul className="flex flex-wrap sm:flex-nowrap items-center justify-start sm:justify-end gap-2 sm:gap-4">
          {project.tags.map((tag, index) => (
            <li
              key={`${project.id}-tag-${index}`}
              className="bg-[#ECECEC] text-[#9F9F9F] px-4 sm:px-5 py-1.5 text-xs tracking-tighter font-editorial uppercase whitespace-nowrap"
            >
              {tag}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export function WorkClient({ data }: WorkClientProps) {
  return (
    <>
      <div className="mt-10 w-full flex flex-col gap-10">
        {data.rows.map((row) => {
          const isFullWidth = row.layout === "full";

          return (
            <section
              key={row.id}
              className="w-full flex flex-col lg:flex-row items-stretch justify-between gap-8 lg:gap-0"
            >
              {row.projects.map((project) => (
                <WorkCard
                  key={project.id}
                  project={project}
                  isFullWidth={isFullWidth}
                />
              ))}
            </section>
          );
        })}
      </div>

      <MoreWork data={data.moreWork} />
    </>
  );
}