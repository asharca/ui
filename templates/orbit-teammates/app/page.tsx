import { FeatureCards } from "@/features/orbit/home-features";
import { Hero } from "@/features/orbit/home-hero";
import { BottomCta, Faq, JobPicker, Playbooks, PricingPreview } from "@/features/orbit/home-sections";

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeatureCards />
      <JobPicker />
      <PricingPreview />
      <Playbooks />
      <Faq />
      <BottomCta />
    </>
  );
}
