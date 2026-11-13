import type { Metadata } from "next";
import { HistoryList } from "@/components/history/history-list";

export const metadata: Metadata = {
  title: "Your history",
  robots: { index: false },
};

export default function HistoryPage() {
  return <HistoryList />;
}
