import type { Metadata } from "next";
import { IndiaCampaign } from "@/components/india-campaign";

export const metadata: Metadata = {
  title: "India Travel Wrapped — How India Travels. Where India Goes Next.",
  description:
    "A campaign concept showing how personal travel recaps can inspire discovery of lesser-known Indian destinations and support measurable domestic tourism engagement.",
};

export default function IndiaTravelWrappedPage() {
  return <IndiaCampaign />;
}
