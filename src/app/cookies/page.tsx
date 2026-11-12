import { StaticPage, staticPageMetadata } from "@/components/site/static-page";

export const metadata = staticPageMetadata("cookies");

export default function CookiesPage() {
  return <StaticPage slug="cookies" />;
}
