export type ServiceTone = "light" | "dark" | "muted";
export type ServiceShapeKind = "rings" | "morph" | "grid" | "orbit" | "steps";

export interface ServiceItem {
  id: string;
  /** Used as the panel's anchor id: /services#brand-strategy */
  slug: string;
  title: string;
  /** Title split into display lines (so it never wraps unpredictably). */
  titleLines: string[];
  description: string;
  deliverables: string[];
  tone: ServiceTone;
  shape: ServiceShapeKind;
}

export interface ProcessStep {
  id: string;
  title: string;
  text: string;
}

export interface ServicesData {
  hero: {
    label: string;
    lines: string[];
    intro: string;
  };
  services: ServiceItem[];
  process: {
    label: string;
    lines: string[];
    steps: ProcessStep[];
  };
  cta: {
    label: string;
    lines: string[];
    linkLabel: string;
    href: string;
  };
}
