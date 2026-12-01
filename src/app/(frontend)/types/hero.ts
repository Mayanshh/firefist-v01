export interface HeroMedia {
  imageSrc: string;
  imageAlt: string;
  videoSrc: string;
  videoPoster?: string;
  videoLabel?: string;
}

export interface HeroData {
  headlineLines: string[];
  subline?: string;
  media: HeroMedia;
}