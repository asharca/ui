import type { Metadata } from "next";
import { WorkspaceDemo } from "@/components/previews/blocks/workspace-sidebar.preview";
export const metadata: Metadata = { title: "Asharca Workspace", robots: { index: false, follow: false } };
export default function WorkspacePage() {
  return <WorkspaceDemo fullPage />;
}
