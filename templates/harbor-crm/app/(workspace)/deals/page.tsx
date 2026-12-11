import type { Metadata } from "next";
import { PipelineBoard } from "@/features/deals/pipeline-board";

export const metadata: Metadata = { title: "Deals" };

export default function Page() {
  return <PipelineBoard />;
}
