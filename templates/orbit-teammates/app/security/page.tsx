import type { Metadata } from "next";
import { SecurityPage } from "@/features/orbit/security";

export const metadata: Metadata = {
  title: "Security",
  description: "SOC 2 Type II, encryption everywhere, an isolated VM per bot, permission boundaries and a live audit log.",
};

export default function Page() {
  return <SecurityPage />;
}
