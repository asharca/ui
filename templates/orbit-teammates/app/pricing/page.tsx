import type { Metadata } from "next";
import { Faq } from "@/features/orbit/home-sections";
import { PricingPage } from "@/features/orbit/pricing";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Orbit plans for every team: Starter, Pro, Max and Enterprise, billed monthly or annually.",
};

export default function Page() {
  return (
    <>
      <PricingPage />
      <Faq />
    </>
  );
}
