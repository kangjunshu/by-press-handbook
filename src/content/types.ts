export type Section = {
  title: string;
  text: string[];
  items?: string[];
  steps?: { step: string; detail: string }[];
  table?: { headers: string[]; rows: string[][] };
  incident?: { title: string; body: string };
  image?: { src: string; caption: string };
  tip?: string;
  avoid?: string;
};

export type Chapter = {
  id: number;
  shortTitle: string;
  title: string;
  headline: string;
  intro: string;
  duration: string;
  key: string[];
  sections: Section[];
};
