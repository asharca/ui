"use client";

import { Bot, Boxes, Check, ChevronsUpDown, CircleUserRound, Command, FileText, Folder, LayoutDashboard, LogOut, Menu, MessageSquare, Moon, MoreHorizontal, Play, Plug, Settings2, Sun } from "lucide-react";
import { useEffect, useId, useState, type ReactNode } from "react";
import { useTheme } from "next-themes";
import Image from "next/image";
import { Button } from "@/components/motion/button/base";
import { AnimatedSidebarTrigger, useAnimatedSidebar } from "@/components/motion/animated-sidebar";
import { MorphPopover, MorphPopoverContent, MorphPopoverTrigger } from "@/components/motion/popover-morph";
import { WorkspaceShell } from "@/components/workspace/workspace-shell";
import { WorkspaceSidebar, type WorkspaceSidebarGroup } from "@/components/workspace/workspace-sidebar";

const destinations = [
  { id: "overview", label: "概览", icon: <LayoutDashboard /> },
  { id: "agent-group", label: "Agents", icon: <Bot />, children: [
    { id: "agents", label: "全部 Agents", icon: <Bot /> },
    { id: "conversations", label: "对话", icon: <MessageSquare />, badge: "12" },
    { id: "runs", label: "运行记录", icon: <Play /> },
  ] },
  { id: "mcp-group", label: "MCP 服务", icon: <Plug />, children: [
    { id: "mcp", label: "全部服务", icon: <Plug /> },
    { id: "connections", label: "连接配置", icon: <Settings2 /> },
  ] },
  { id: "file-group", label: "项目文件", icon: <Folder />, children: [
    { id: "files", label: "全部文件", icon: <FileText /> },
    { id: "recent-files", label: "最近打开", icon: <Folder /> },
  ] },
];
const groups: WorkspaceSidebarGroup[] = [
  { id: "work", title: "工作台", items: destinations },
  { id: "manage", title: "管理", items: [{ id: "settings", label: "工作区设置", icon: <Settings2 /> }] },
];
const pages = groups.flatMap((group) => group.items.flatMap((item) => item.children?.length ? item.children : [item]));
const defaultNotes = { overview: "整理本周的工作区任务" };

const workspaces = [
  { id: "local", name: "本地工作区", hint: "个人 · 免费", mark: <Command className="size-3.5" /> },
  { id: "acme", name: "Acme 团队", hint: "12 名成员", mark: <Boxes className="size-3.5" /> },
  { id: "solo", name: "独立项目", hint: "个人 · Pro", mark: <FileText className="size-3.5" /> },
];
type WorkspaceOption = (typeof workspaces)[number];

/** Demo-owned footer menus reuse the bordered, shadowed morph surface so they
 *  stay distinct from the sidebar in both themes. */
function WorkspaceFooter({ compact }: { compact: boolean }) {
  const [current, setCurrent] = useState<WorkspaceOption | undefined>(workspaces[0]);
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  if (!current) return null;
  return (
    <div className="flex w-full flex-col gap-1">
      <MorphPopover open={workspaceMenuOpen} onOpenChange={setWorkspaceMenuOpen} className="w-full">
        <MorphPopoverTrigger>
          <button type="button" aria-label="切换工作区" className="flex h-9 w-full items-center gap-2 overflow-hidden rounded-lg px-1 py-1 text-left text-xs text-muted-foreground outline-none transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
            <span className="grid size-7 shrink-0 place-items-center rounded-lg border border-border/60 bg-background text-foreground">{current.mark}</span>
            {!compact && <span className="min-w-0 flex-1"><span className="block truncate text-xs font-medium text-foreground">{current.name}</span><span className="block truncate text-[10px] text-muted-foreground">{current.hint}</span></span>}
            {!compact && <ChevronsUpDown className="size-3.5 shrink-0" />}
          </button>
        </MorphPopoverTrigger>
        <WorkspaceSwitcherContent workspaces={workspaces} currentId={current.id} onPick={(workspace) => { setCurrent(workspace); setWorkspaceMenuOpen(false); }} />
      </MorphPopover>
      <MorphPopover open={accountMenuOpen} onOpenChange={setAccountMenuOpen} className="w-full">
        <MorphPopoverTrigger>
          <button type="button" aria-label="账户菜单" className="flex h-9 w-full items-center gap-2 overflow-hidden rounded-lg px-1 py-1 text-left outline-none transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#d5ff66] text-[11px] font-semibold text-[#172000]">AS</span>
            {!compact && <span className="min-w-0 flex-1"><span className="block truncate text-xs leading-4 font-medium text-foreground">Ava Stone</span><span className="block truncate text-[10px] leading-3 text-muted-foreground">ava@solace.app</span></span>}
            {!compact && <MoreHorizontal aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />}
          </button>
        </MorphPopoverTrigger>
        <AccountMenuContent onClose={() => setAccountMenuOpen(false)} />
      </MorphPopover>
    </div>
  );
}

function WorkspaceSwitcherContent({ workspaces, currentId, onPick }: {
  workspaces: WorkspaceOption[];
  currentId: string;
  onPick: (workspace: WorkspaceOption) => void;
}) {
  return <MorphPopoverContent side="top" align="start" sideOffset={10} className="w-60 border-foreground/15 p-1.5 text-popover-foreground">
    <p className="px-2.5 pb-1 pt-2 text-[10px] font-medium text-muted-foreground">工作区</p>
    {workspaces.map((workspace) => (
      <button key={workspace.id} type="button" onClick={() => onPick(workspace)}
        className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left outline-none transition-colors hover:bg-muted/60 focus-visible:bg-muted/60">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-muted text-foreground">{workspace.mark}</span>
        <span className="min-w-0 flex-1"><span className="block truncate text-xs font-medium text-foreground">{workspace.name}</span><span className="block truncate text-[10px] text-muted-foreground">{workspace.hint}</span></span>
        {currentId === workspace.id && <Check className="size-3.5 shrink-0 text-foreground" />}
      </button>
    ))}
  </MorphPopoverContent>;
}

const ACCOUNT_ITEMS = [["个人资料", CircleUserRound], ["偏好设置", Settings2], ["退出登录", LogOut]] as const;

function AccountMenuContent({ onClose }: { onClose: () => void }) {
  return <MorphPopoverContent side="top" align="start" sideOffset={10} className="w-56 border-foreground/15 p-1.5 text-popover-foreground">
    <p className="px-2.5 pb-1 pt-2 text-xs font-medium text-foreground">Ava Stone</p>
    <p className="px-2.5 pb-1.5 text-[10px] text-muted-foreground">ava@solace.app</p>
    <div className="my-1 h-px bg-border" />
    {ACCOUNT_ITEMS.map(([label, Icon]) => (
      <button key={label} type="button" onClick={onClose}
        className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs text-foreground outline-none transition-colors hover:bg-muted/60 focus-visible:bg-muted/60">
        <Icon className="size-3.5 shrink-0 text-muted-foreground" />{label}
      </button>
    ))}
  </MorphPopoverContent>;
}

/** WorkspaceSidebar renders its footer inside the AnimatedSidebar tree, so the
 *  bridge can read the collapse state there and hand it to the demo footer. */
function WorkspaceSidebarFooterBridge(props: { title: string; logo?: ReactNode; groups: typeof groups; activeId: string; onSelect: (id: string) => void }) {
  const { open, isMobile } = useAnimatedSidebar();
  return <WorkspaceSidebar {...props} footer={<WorkspaceFooter compact={!open && !isMobile} />} />;
}

/** This demo owns all sample state; reusable components never invent business data. */
export function WorkspaceDemo({ fullPage = false }: { fullPage?: boolean }) {
  const instance = useId();
  const [active, setActive] = useState("overview");
  const [open, setOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notes, setNotes] = useState<Record<string, string>>(defaultNotes);
  const [saved, setSaved] = useState<Record<string, string>>(defaultNotes);
  const { resolvedTheme, setTheme } = useTheme();
  const [themeReady, setThemeReady] = useState(false);
  useEffect(() => setThemeReady(true), []);
  const page = pages.find((candidate) => candidate.id === active) ?? pages[0];
  const noteId = `${instance}-note-${page.id}`;
  const dirty = (notes[page.id] ?? "") !== (saved[page.id] ?? "");
  const unsaved = pages.filter((item) => (notes[item.id] ?? "") !== (saved[item.id] ?? "")).length;
  function select(id: string) {
    if (pages.some((candidate) => candidate.id === id)) setActive(id);
  }
  return <WorkspaceShell className={fullPage ? "h-dvh" : "h-[640px] rounded-2xl"} open={open} onOpenChange={setOpen} openMobile={mobileOpen} onOpenMobileChange={setMobileOpen}
    sidebar={<WorkspaceSidebarFooterBridge title="Asharca Workspace" logo={<Image src="/beui-mark.png" alt="" aria-hidden="true" width={28} height={28} className="size-7 rounded-lg" />} groups={groups} activeId={page.id} onSelect={select} />}
    mobileHeader={<><AnimatedSidebarTrigger aria-label="打开工作区导航" className="size-8"><Menu className="size-4" /></AnimatedSidebarTrigger><span className="text-xs font-medium">Asharca Workspace</span></>}
    footer={<div className="flex h-8 items-center justify-between gap-2 border-t border-border/50 px-5 text-[11px] text-muted-foreground"><span>基于 beUI · 本地示例</span><span>{unsaved ? `${unsaved} 个便签未保存` : "便签已全部保存"}</span></div>}>
    <div className="min-h-full p-5 md:p-7">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div><p className="mb-1 text-[11px] text-muted-foreground">工作台</p><h1 className="text-xl font-semibold tracking-tight">{page.label}</h1></div>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="sm" onClick={() => setSaved((value) => ({ ...value, [page.id]: notes[page.id] ?? "" }))}><Check className="size-3.5" />保存便签</Button>
          <Button variant="ghost" size="icon" aria-label="切换深浅主题" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>{themeReady && resolvedTheme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}</Button>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">{["项目管理", "Agent 对话", "资源连接"].map((label, i) => <button key={label} type="button" onClick={() => select(["files", "agents", "mcp"][i])} className="group rounded-xl border border-border/70 p-4 text-left transition-colors hover:bg-muted/40"><span className="mb-4 inline-flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">{i === 0 ? <Boxes className="size-4" /> : i === 1 ? <Bot className="size-4" /> : <Plug className="size-4" />}</span><span className="block text-sm font-medium">{label}</span><span className="mt-1 block text-xs text-muted-foreground">切换到此页面</span></button>)}</div>
      <section className="mt-6 rounded-xl border border-border/70 p-4"><div className="mb-3 flex items-center justify-between"><label htmlFor={noteId} className="text-sm font-medium">工作便签</label><span role="status" className="text-[11px] text-muted-foreground">{dirty ? "未保存" : "已保存"}</span></div>
        <textarea id={noteId} aria-label={`${page.label}便签`} value={notes[page.id] ?? ""} maxLength={20000} onChange={(event) => setNotes((current) => ({ ...current, [page.id]: event.target.value }))} placeholder="写下当前任务，切换页面后内容仍会保留。" className="min-h-36 w-full resize-y rounded-lg bg-muted/35 p-3 text-sm leading-6 outline-none focus-visible:ring-2 focus-visible:ring-ring" />
      </section>
    </div>
  </WorkspaceShell>;
}

export function WorkspaceShellPreview() { return <div className="w-full min-w-0"><WorkspaceDemo /><a href="/workspace" target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-xs text-muted-foreground underline underline-offset-4">打开独立工作区演示</a></div>; }
