export type Section = {
  title: string;
  text: string[];
  items?: string[];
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
