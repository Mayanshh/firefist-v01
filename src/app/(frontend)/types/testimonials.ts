export interface TestimonialAuthor {
  name: string;
  role: string;
  avatarSrc: string;
}

export interface TestimonialMedia {
  type: "video" | "image";
  src: string;
  /** Shown while a video loads (recommended for video). */
  poster?: string;
}

export interface TestimonialSlide {
  id: string;
  /** Label used in the bottom-right navigation. */
  brand: string;
  quote: string;
  author: TestimonialAuthor;
  media: TestimonialMedia;
}

export interface TestimonialsData {
  label: string;
  slides: TestimonialSlide[];
}
