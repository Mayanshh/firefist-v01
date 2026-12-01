export type Segment = { t: string; muted?: boolean };

export interface HeroCard { src: string; x: number; y: number; w: number; ar: number; front?: boolean; mobile?: boolean }
export interface HeroScene { word: string; cards: HeroCard[] }
export interface ServiceItem { title: string; items: string[]; video: string }
export interface Person { name: string; role: string; src: string; href: string }
export interface RosterItem { label: string; src: string }

export interface AboutPageData {
  scenes: HeroScene[];
  statement: Segment[];
  statementVideo: string;
  industriesIntro: Segment[];
  industries: { label: string; src: string }[];
  brands: string[];
  services: ServiceItem[];
  teamIntro: Segment[];
  team: Person[];
  rosterTitle: string[];
  rosterBg: string;
  roster: RosterItem[];
}
