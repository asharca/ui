import { afterEach, expect, test } from "bun:test";
import { cleanup, render, screen } from "@testing-library/react";
import { WorkspaceSidebarShell } from "@/components/workspace/workspace-sidebar-shell";

afterEach(cleanup);

test("the workspace marker and beUI provider slot coexist on one root", () => {
  const { container, rerender } = render(<WorkspaceSidebarShell open><input aria-label="草稿" /></WorkspaceSidebarShell>);
  const root = container.querySelector("[data-workspace-sidebar-shell]");
  expect(root).not.toBeNull();
  expect(root?.getAttribute("data-slot")).toBe("sidebar-wrapper");
  expect(container.querySelectorAll("[data-slot='sidebar-wrapper']").length).toBe(1);
  expect(root?.contains(screen.getByRole("textbox"))).toBe(true);
  rerender(<WorkspaceSidebarShell open={false}><input aria-label="草稿" /></WorkspaceSidebarShell>);
  expect(container.querySelector("[data-workspace-sidebar-shell]")).toBe(root);
  expect(root?.getAttribute("data-state")).toBe("collapsed");
});
