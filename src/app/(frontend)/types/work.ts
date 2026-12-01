export type WorkRowLayout = "split" | "full";

export interface WorkProject {
  id: string;
  brandName: string;
  videoSrc: string;
  posterSrc?: string;
  tags: string[];
  href?: string;
}

export interface WorkRow {
  id: string;
  layout: WorkRowLayout;
  projects: WorkProject[];
}

export interface MoreWorkItem {
  id: string;
  title: string;
  imageSrc: string;
  href: string;
}

export interface MoreWorkData {
  label: string;
  items: MoreWorkItem[];
}

export interface WorkData {
  heading: string;
  rows: WorkRow[];
  moreWork: MoreWorkData;
}