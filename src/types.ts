export type LevelTheme =
  | "city"
  | "rewind"
  | "origin"
  | "campus"
  | "lab"
  | "gameover"
  | "projects"
  | "qsil"
  | "certs"
  | "finale";

export interface LevelConfig {
  id: number;
  start: number;
  end: number;
  label: string;
  title: string;
  mood: string;
  dialogue: string;
  skyHex: number;
  fogHex: number;
  accentHex: number;
  accentCss: string;
  theme: LevelTheme;
}

export interface SkillItem {
  name: string;
  at: number;
  worldX: number;
}

export type ProjectGroup = "AI" | "WEB" | "3D" | "MOBILE" | "EXP";

export interface ProjectItem {
  id: string;
  num: string;
  name: string;
  group: ProjectGroup;
  category: string;
  desc: string;
  features: string[];
  tech: string[];
  vision?: string;
  link?: string;
}

export interface CertificationItem {
  num: string;
  title: string;
  desc: string;
}

export interface OwnerProfile {
  name: string;
  role: string;
  tagline: string;
  vision: string;
  location: string;
  email: string;
  linkedin: string;
  portfolio: string;
  qsilDoi: string;
}
