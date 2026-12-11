import type { Metadata } from "next";
import { BotsDirectory } from "@/features/orbit/bots-directory";
import { BottomCta } from "@/features/orbit/home-sections";

export const metadata: Metadata = {
  title: "Bots",
  description: "Browse Orbit's AI teammates for sales, marketing, support, product, finance and ops.",
};

export default function BotsPage() {
  return (
    <>
      <BotsDirectory />
      <BottomCta />
    </>
  );
}
