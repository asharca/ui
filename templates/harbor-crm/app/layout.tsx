import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Harbor — AI CRM", template: "%s · Harbor" },
  description: "An AI-native CRM for small sales teams: pipeline, contacts, inbox, reports and an assistant that answers from your workspace.",
};

export const viewport: Viewport = {
  themeColor: "#f4f4f3",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
