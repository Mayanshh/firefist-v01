import type { WorksProject } from "@/types/works-page";
import { CaseStudyClient } from "./CaseStudyClient";

interface CaseStudyProps {
  project: WorksProject;
  next: WorksProject;
}

export function CaseStudy({ project, next }: CaseStudyProps) {
  return <CaseStudyClient project={project} next={next} />;
}
