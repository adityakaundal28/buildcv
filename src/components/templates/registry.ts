import type { ComponentType } from "react";
import {
  BannerTemplate,
  CompactTemplate,
  HarbourTemplate,
  LedgerTemplate,
  MarginTemplate,
  MarlowTemplate,
  QuietTemplate,
  SlateTemplate,
  type TemplateProps,
} from "./layouts";

export interface TemplateDefinition {
  id: string;
  name: string;
  columns: 1 | 2;
  description: string;
  defaultAccent: string;
  component: ComponentType<TemplateProps>;
}

export const templates: TemplateDefinition[] = [
  {
    id: "ledger",
    name: "Ledger",
    columns: 1,
    description: "Classic single column with ruled headings. The safest choice for any application system.",
    defaultAccent: "#1d3f72",
    component: LedgerTemplate,
  },
  {
    id: "harbour",
    name: "Harbour",
    columns: 2,
    description: "A tinted side panel for contact details and skills, with experience in the wide column.",
    defaultAccent: "#0f5c5c",
    component: HarbourTemplate,
  },
  {
    id: "quiet",
    name: "Quiet",
    columns: 1,
    description: "Minimal, with headings in the margin and plenty of white space.",
    defaultAccent: "#5a3e7a",
    component: QuietTemplate,
  },
  {
    id: "banner",
    name: "Banner",
    columns: 1,
    description: "A solid colour band carries your name; everything below stays plain and easy to scan.",
    defaultAccent: "#22395b",
    component: BannerTemplate,
  },
  {
    id: "marlow",
    name: "Marlow",
    columns: 1,
    description: "Traditional and centred, with spaced capital headings. Suits law, finance and academia.",
    defaultAccent: "#3b3b3b",
    component: MarlowTemplate,
  },
  {
    id: "compact",
    name: "Compact",
    columns: 1,
    description: "Tighter type and spacing for long careers that still need to fit on two pages.",
    defaultAccent: "#8a2c2c",
    component: CompactTemplate,
  },
  {
    id: "slate",
    name: "Slate",
    columns: 2,
    description: "A dark side panel with light text. Bold, while keeping every word selectable.",
    defaultAccent: "#27364a",
    component: SlateTemplate,
  },
  {
    id: "margin",
    name: "Margin",
    columns: 2,
    description: "Details sit in a narrow right-hand column behind a single rule.",
    defaultAccent: "#14614a",
    component: MarginTemplate,
  },
];

export const templateIds = templates.map((template) => template.id);

export function getTemplate(id: string): TemplateDefinition {
  return templates.find((template) => template.id === id) ?? templates[0];
}
