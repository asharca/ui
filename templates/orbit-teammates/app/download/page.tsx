import type { Metadata } from "next";
import { DownloadPage } from "@/features/orbit/download";

export const metadata: Metadata = {
  title: "Download",
  description: "Download Orbit for macOS, Windows and Linux. Release notes and a four-step setup guide.",
};

export default function Page() {
  return <DownloadPage />;
}
