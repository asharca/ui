import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SiteShell } from "@/features/orbit/site-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Orbit — AI teammates that finish the work", template: "%s · Orbit" },
  description: "Hire AI bots that sign in to your tools, work on their own computers, and report back. Sales, marketing, support, finance, product and ops.",
};

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
