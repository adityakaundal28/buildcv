import type { ComponentType } from "react";
import {
  BannerTemplate,
  BoxedTemplate,
  ChapterTemplate,
  CoastalTemplate,
  CompactTemplate,
  HarbourTemplate,
  LedgerTemplate,
  MarginTemplate,
  MarlowTemplate,
  MeridianTemplate,
  NordicTemplate,
  OxfordTemplate,
  PinnacleTemplate,
  PrismTemplate,
  QuietTemplate,
  RibbonTemplate,
  SlateTemplate,
  TimelineTemplate,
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
  {
    id: "meridian",
    name: "Meridian",
    columns: 1,
    description: "Left-aligned name with an accent bar, and section headings that run into a thin rule.",
    defaultAccent: "#1f4e79",
    component: MeridianTemplate,
  },
  {
    id: "pinnacle",
    name: "Pinnacle",
    columns: 1,
    description: "A thick accent edge across the top and a large, confident name. Clean and modern.",
    defaultAccent: "#7a1f3d",
    component: PinnacleTemplate,
  },
  {
    id: "chapter",
    name: "Chapter",
    columns: 1,
    description: "Editorial feel: a large light name, small-capital headings and hairline dividers.",
    defaultAccent: "#3d3d3d",
    component: ChapterTemplate,
  },
  {
    id: "ribbon",
    name: "Ribbon",
    columns: 1,
    description: "Section headings sit on solid accent labels so each part is easy to find at a glance.",
    defaultAccent: "#0b6e4f",
    component: RibbonTemplate,
  },
  {
    id: "timeline",
    name: "Timeline",
    columns: 1,
    description: "A vertical accent line runs beside your entries, so your career reads as a clear path.",
    defaultAccent: "#b45309",
    component: TimelineTemplate,
  },
  {
    id: "boxed",
    name: "Boxed",
    columns: 1,
    description: "Your name and contact details sit in an outlined box above plain, tidy sections.",
    defaultAccent: "#334155",
    component: BoxedTemplate,
  },
  {
    id: "coastal",
    name: "Coastal",
    columns: 2,
    description: "A light tinted panel on the right for contact details and skills, with experience on the left.",
    defaultAccent: "#0e7490",
    component: CoastalTemplate,
  },
  {
    id: "nordic",
    name: "Nordic",
    columns: 2,
    description: "A dark panel on the right with light text. Bold, while every word stays selectable.",
    defaultAccent: "#1e293b",
    component: NordicTemplate,
  },
  {
    id: "oxford",
    name: "Oxford",
    columns: 2,
    description: "A white side column divided by a fine accent rule, with a coloured bar at the top of the page.",
    defaultAccent: "#6b21a8",
    component: OxfordTemplate,
  },
  {
    id: "prism",
    name: "Prism",
    columns: 2,
    description: "A tinted left panel and an accent band behind your name in the main column.",
    defaultAccent: "#be185d",
    component: PrismTemplate,
  },
];

export const templateIds = templates.map((template) => template.id);

export function getTemplate(id: string): TemplateDefinition {
  return templates.find((template) => template.id === id) ?? templates[0];
}
