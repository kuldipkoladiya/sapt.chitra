import type { Metadata } from "next";
import { PortfolioOverviewContent } from "@/app/new-page/page";

export const metadata: Metadata = {
  title: "Portfolio — SAPT.CHITRA",
  description:
    "Explore architectural, interior, commercial, hospitality, landscape, and analogue photography by SAPT.CHITRA.",
};

export default function PortfolioAliasPage() {
  return <PortfolioOverviewContent />;
}
