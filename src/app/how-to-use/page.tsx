import { StaticPage, staticPageMetadata } from "@/components/site/static-page";

export const metadata = staticPageMetadata("how-to-use");

export default function HowToUsePage() {
  return <StaticPage slug="how-to-use" />;
}
