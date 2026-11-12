import { StaticPage, staticPageMetadata } from "@/components/site/static-page";

export const metadata = staticPageMetadata("privacy");

export default function PrivacyPage() {
  return <StaticPage slug="privacy" />;
}
