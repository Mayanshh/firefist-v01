export interface AboutStatement {
  id: string;
  text: string;
}

export interface AboutData {
  heading: string;
  brandNames: string[];
  cycleIntervalMs?: number;
  statements: AboutStatement[];
}