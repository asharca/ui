# Asharca workspace components

This reference supplements the normal beUI instructions with custom components
from **asharca/ui**. Official beUI components can be freely combined with these
additions. `source-policy.json` beside the skill is a custom export inventory
with source paths and revision information.

## Obtain source without deploying a service

Use a local checkout supplied by the user, or obtain the current work branch:

```bash
git clone --single-branch --branch rebuild/beui-workspace https://github.com/asharca/ui.git asharca-ui-source
cd asharca-ui-source
git rev-parse HEAD
bun install --frozen-lockfile
```

The branch is not yet merged. Select the appropriate repository revision and use
that snapshot consistently; keep local work when updating an existing checkout.

Export a self-contained local registry item; no server, build or MCP is needed:

```bash
bun scripts/export-component.ts workspace-sidebar --out /absolute/new-directory/workspace-sidebar.json
# Standalone tab bar:
bun scripts/export-component.ts workspace-tab-bar --out /absolute/new-directory/workspace-tab-bar.json
```

The output contains the component and its internal dependencies, MIT notices and
shadcn file targets. Existing output files are preserved. Downloading the source
or Bun/npm packages may require network access.

In the consumer, read `components.json` and review the proposed installation:

```bash
npx shadcn@latest add /absolute/new-directory/workspace-sidebar.json --dry-run
npx shadcn@latest add /absolute/new-directory/workspace-sidebar.json --diff
npx shadcn@latest add /absolute/new-directory/workspace-sidebar.json
```

The command runs in the consumer, not asharca/ui. The input is the exported JSON.
Review shared helpers and local changes before accepting file replacements. Use
compatible dependencies and adapt the targets to the consumer's actual aliases.

## Component APIs

`WorkspaceSidebarShell` exports from `components/workspace/workspace-sidebar-shell.tsx` and
extends beUI `AnimatedSidebarProviderProps` (`open`, `defaultOpen`, `onOpenChange`
and mobile state). Its slots are `sidebar`, `mobileHeader`, `header`, `footer`,
`scroll` and `contentProps`. Set a height on the container.
`scroll="content"` scrolls the content pane; `scroll="none"` lets a child editor
or chat own its scrolling.

`WorkspaceSidebar` accepts `groups`, `activeId`, `onSelect`, `title`, `logo`,
`footer` and `className`. It consumes the shell's provider and is included in
the `workspace-sidebar` install entry. The collapsed 36px header aligns its logo
with menu icons; hover or keyboard focus reveals the toggle. Expanding grows
the header to 64px and reveals the title behind the moving toggle. Header
content remains vertically centered while the logo keeps its horizontal anchor.
Compact hover starts a fresh interaction: the logo slides down with SPRING_LAYOUT,
without a clipping edge. Logo and toggle opacity use a separate 140ms EASE_OUT
tween so rapid hover reversals cannot inherit spring velocity and briefly brighten.
Menu groups have no visible headings; `groups[].title` supplies only the
accessible group name. Rows and groups share the same 4px gap. The footer has a subtle top
divider; demo footer icons keep the same left padding and row height in both
states. Footer menus reuse `MorphPopover` with an opaque background, border and
contour shadow to separate them from the muted sidebar. Reduced motion switches
without movement.

Add `children` to a `groups[].items[]` entry for exactly one nested level.
Children support `id`, `label`, `icon`, `badge`, `href` and `disabled`.
Nonempty parents toggle rather than navigate or invoke `onSelect`; empty arrays
remain ordinary navigation items. Multiple parents may stay expanded. An active
child opens its parent initially and when `activeId` changes; manual collapse is
still allowed. Child selection uses the content surface color and an indented
guide; its parent has a quieter branch highlight. In the icon rail, the active
parent is highlighted and clicking a parent expands the sidebar and its children.
On mobile, toggling parents keeps the sheet open; selecting a child closes it.
Closed or disabled branches are inert, including during exit. Hosts must resolve
child IDs as well as top-level leaves when switching views.

`WorkspaceTabBar` accepts `tabs`, `activeTabId`, `onSelect` and optional callbacks
`onClose`, `onReorder(sourceId, targetId)`, `onPinnedChange(id, pinned)`,
`onOpenInNewWindow` and `onNewTab`. `WorkspaceTab` supports `id`, `title`, `icon`,
`pinned`, `dirty`, `closable`, `detachable`, `tabId` and `panelId`.
Pinning, ordering, draft persistence and dirty-close confirmation are owned by
the host application. The tab bar is standalone: place it above your own
content surface; the strip sets `data-leading-active` when the first tab is
selected so the surface can drop its top-left radius.

## Minimal composition

Adapt these imports to the consumer's actual aliases.

```tsx
"use client";

import { useState } from "react";
import { WorkspaceSidebarShell } from "@/components/workspace/workspace-sidebar-shell";
import { WorkspaceSidebar } from "@/components/workspace/workspace-sidebar";

const pages = [
  { id: "overview", label: "Overview" },
  { id: "notes", label: "Notes" },
];

export default function Workspace() {
  const [active, setActive] = useState("overview");
  const [notes, setNotes] = useState<Record<string, string>>({});
  return (
    <WorkspaceSidebarShell className="h-dvh" defaultOpen
      sidebar={<WorkspaceSidebar title="Workspace" activeId={active} onSelect={setActive}
        groups={[{ id: "main", items: pages }]} />}>
      <div className="p-4">
        <textarea aria-label={`${active} note`} value={notes[active] ?? ""}
          onChange={(event) => setNotes((current) => ({ ...current, [active]: event.target.value }))} />
      </div>
    </WorkspaceSidebarShell>
  );
}
```

For mobile, supply `mobileHeader` with beUI `AnimatedSidebarTrigger` inside the
same provider. The complete example is in
`components/previews/blocks/workspace-sidebar.preview.tsx`; additional details are
in `docs/workspace.md`. Official beUI components can be used in any of the
content or header slots.

## Manual installation and updates

Without Bun, inspect `lib/registry.ts` for the entry, main file and `extraFiles`.
Resolve static imports, re-exports and dynamic imports recursively using
`lib/source-files.ts`. Copy the complete graph, map aliases, preserve existing
utilities and add compatible external dependencies. Merge the theme tokens
needed by the components into the consumer's existing theme.

Add future custom components to the export inventory and document their APIs
here or in another bundled reference. The inventory describes custom additions;
it does not control which official components an application may use.

For updates, export from the desired revision, compare the files, and merge the
changes appropriate to the project. Check types, lint and unit tests. Record the
source commit and destination paths to make future updates easier.
