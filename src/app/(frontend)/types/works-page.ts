export interface WorksImage {
  src: string;
  alt: string;
}

export interface WorksGalleryCard extends WorksImage {
  /** CSS aspect-ratio of the card, e.g. "1.07 / 1". Card height is fixed by the track. */
  ratio: string;
}

export interface WorksSection {
  id: string;
  label: string;
  paragraphs: string[];
  layout: "full" | "split" | "trio";
  images: WorksImage[];
}

export interface WorksProject {
  id: string;
  /** URL segment: /work/<slug> */
  slug: string;
  title: string;
  tagline: string;
  href: string;
  /** Background behind the wheel on the /work page. */
  cover: WorksImage;
  /** Hero image: used by the click-through wipe AND the project page's hero block. */
  hero: WorksImage;
  /** Wide image between the scope row and the first section. */
  banner: WorksImage;
  gallery: WorksGalleryCard[];
  overview: { heading: string; paragraphs: string[] };
  scope: { thumb: WorksImage; items: string[] };
  sections: WorksSection[];
}

export interface WorksData {
  projects: WorksProject[];
}
