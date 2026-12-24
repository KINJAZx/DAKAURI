/** Published facts the assistant may use. Everything here is already visible on a public page. */
export interface AssistantKnowledge {
  about: { history: string | null; vision: string | null; mission: string[]; values: string[] };
  divisions: { short: string; full: string; task: string }[];
  programs: {
    title: string;
    slug: string;
    year: number;
    status: string;
    location: string | null;
    summary: string;
    featured: boolean;
    metrics: { name: string; value: string; unit: string }[];
  }[];
  agendas: { title: string; startsAt: string; location: string }[];
  news: { title: string; slug: string; date: string }[];
  albums: { id: number; title: string; date: string; photos: number }[];
  recruitment: { open: boolean; period: string; requirements: string[]; steps: string[] };
  contact: { email: string | null; address: string | null; socials: { platform: string; label: string; url: string }[] };
}

export type Topic =
  | "about"
  | "vision"
  | "join"
  | "programs"
  | "impact"
  | "divisions"
  | "agenda"
  | "news"
  | "docs"
  | "partner"
  | "contact"
  | "site";

export type Block =
  | { type: "facts"; items: { label: string; value: string }[] }
  | { type: "steps"; items: string[] }
  | { type: "checks"; items: string[] }
  | { type: "rows"; items: { title: string; note?: string; tag?: string; href?: string }[] }
  | { type: "stats"; title: string; href: string; items: { value: string; unit: string; name: string }[] }
  | { type: "events"; items: { title: string; startsAt: string; location: string }[] }
  | { type: "contacts"; items: { kind: "email" | "address" | "social"; label: string; value: string; href?: string }[] };

export interface Reply {
  /** answer: sure. clarify: close, so it asks back. refuse: outside DAKAURI. chat: greetings. */
  kind: "answer" | "clarify" | "refuse" | "chat";
  topic?: Topic | "program" | "division";
  text: string;
  status?: { label: string; on: boolean };
  blocks?: Block[];
  action?: { label: string; href: string };
  next: string[];
}
