import type { Metadata } from "next";
import { InsightsDashboard } from "@/components/insights/insights-dashboard";

export const metadata: Metadata = {
  title: "Tourism Insights (prototype)",
  description: "A prototype dashboard showing how aggregated, consent-based travel signals could help tourism organisations. Demo data is clearly labelled synthetic.",
  robots: { index: false },
};

export default function InsightsPage() {
  return <InsightsDashboard />;
}
