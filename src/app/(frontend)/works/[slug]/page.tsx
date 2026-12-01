import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getWorksData, getWorksProject } from "@/lib/getWorksPageData";
import { CaseStudy } from "@/sections/case-study";

type Params = { slug: string };

export async function generateStaticParams() {
  const { projects } = await getWorksData();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const found = await getWorksProject(slug);
  if (!found) return { title: "Project not found" };
  return {
    title: found.project.title,
    description: found.project.tagline,
  };
}

async function ProjectContent({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const found = await getWorksProject(slug);
  if (!found) notFound();

  return <CaseStudy project={found.project} next={found.next} />;
}

export default function ProjectPage({
  params,
}: {
  params: Promise<Params>;
}) {
  return (
    <Suspense fallback={<div>Loading project...</div>}>
      <ProjectContent params={params} />
    </Suspense>
  );
}