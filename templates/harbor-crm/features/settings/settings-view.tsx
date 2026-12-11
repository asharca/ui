"use client";

import { motion } from "motion/react";
import { Cpu, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { Card, CardHeader, PageContainer, PageHeader } from "@/components/shell/page-header";
import type { DraftTone } from "@/features/ai/provider";
import { CURRENT_REP_ID, REPS } from "@/features/crm/data";
import { useCrm } from "@/features/crm/store";
import { SPRING_LAYOUT } from "@/lib/ease";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

export function SettingsView() {
  const { settings, updateSettings, resetWorkspace } = useCrm();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <PageContainer className="max-w-[880px]">
      <PageHeader title="Settings" description="Workspace, AI behaviour and team." />

      <div className="mt-6 flex flex-col gap-6">
        <Card>
          <CardHeader title="Workspace" description="Shown in the sidebar and on shared reports." />
          {/* Keyed so the field picks up the stored name once the workspace restores. */}
          <WorkspaceNameForm key={settings.workspaceName} />
        </Card>

        <Card>
          <CardHeader title="Harbor AI" description="Control where the assistant shows up and how it writes." />
          <div className="divide-y divide-line px-5 pb-2 pt-2">
            <ToggleRow
              label="Morning briefing"
              description="A summary of priorities, risks and replies at the top of Today."
              checked={settings.dailyBriefing}
              onChange={(value) => updateSettings({ dailyBriefing: value })}
            />
            <ToggleRow
              label="Thread summaries"
              description="Summarize every inbox thread and list the open questions."
              checked={settings.autoSummaries}
              onChange={(value) => updateSettings({ autoSummaries: value })}
            />
            <div className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div>
                <p className="text-[13.5px] font-medium text-ink">Default draft tone</p>
                <p className="text-[12.5px] text-ink-subtle">Used for AI reply drafts in the inbox.</p>
              </div>
              <Segmented<DraftTone>
                id="settings-tone"
                label="Default draft tone"
                value={settings.draftTone}
                onChange={(value) => updateSettings({ draftTone: value })}
                options={[
                  { value: "friendly", label: "Friendly" },
                  { value: "concise", label: "Concise" },
                  { value: "formal", label: "Formal" },
                ]}
              />
            </div>
          </div>
          <div className="mx-5 mb-5 flex items-start gap-3 rounded-xl border border-line bg-sunken p-3.5">
            <Cpu className="mt-0.5 size-4 shrink-0 text-ink-subtle" />
            <p className="text-[12.5px] leading-relaxed text-ink-muted">
              Harbor runs on a local model over the sample workspace. To connect your own LLM, replace{" "}
              <code className="rounded bg-surface px-1 py-px font-mono text-[11.5px] text-ink ring-1 ring-line">generateAssistantReply</code> in{" "}
              <code className="rounded bg-surface px-1 py-px font-mono text-[11.5px] text-ink ring-1 ring-line">features/ai/provider.ts</code>.
            </p>
          </div>
        </Card>

        <Card>
          <CardHeader title="Team" description={`${REPS.length} members`} />
          <ul className="divide-y divide-line px-5 pb-2 pt-2">
            {REPS.map((rep) => (
              <li key={rep.id} className="flex items-center gap-3 py-3">
                <Avatar name={rep.name} color={rep.color} size={32} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-medium text-ink">
                    {rep.name}
                    {rep.id === CURRENT_REP_ID ? <span className="ml-1.5 text-[12px] font-normal text-ink-subtle">(you)</span> : null}
                  </p>
                  <p className="truncate text-[12.5px] text-ink-subtle">
                    {rep.role} · {rep.email}
                  </p>
                </div>
                <span className="hidden text-[12.5px] tabular text-ink-muted sm:block">{formatMoney(rep.quota)} quota</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="border-risk/20">
          <CardHeader title="Sample data" description="Everything is stored in this browser. Resetting restores the original sample workspace." />
          <div className="flex flex-wrap items-center gap-2 px-5 pb-5 pt-4">
            {confirmReset ? (
              <>
                <Button
                  variant="danger"
                  onClick={() => {
                    resetWorkspace();
                    setConfirmReset(false);
                  }}
                >
                  Yes, reset workspace
                </Button>
                <Button variant="ghost" onClick={() => setConfirmReset(false)}>
                  Cancel
                </Button>
              </>
            ) : (
              <Button variant="danger" onClick={() => setConfirmReset(true)}>
                <RotateCcw className="size-4" />
                Reset sample workspace
              </Button>
            )}
          </div>
        </Card>
      </div>
    </PageContainer>
  );
}

function WorkspaceNameForm() {
  const { settings, updateSettings, notify } = useCrm();
  const [name, setName] = useState(settings.workspaceName);
  return (
    <form
      className="flex flex-wrap items-end gap-3 px-5 pb-5 pt-4"
      onSubmit={(event) => {
        event.preventDefault();
        const value = name.trim();
        if (!value) return;
        updateSettings({ workspaceName: value });
        notify("Workspace name saved.");
      }}
    >
      <label className="flex min-w-[240px] flex-1 flex-col gap-1.5 text-[12.5px] font-medium text-ink-muted">
        Workspace name
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="h-10 rounded-[10px] border border-line bg-surface px-3 text-[14px] font-normal text-ink shadow-card outline-none focus:border-accent/60 focus:ring-4 focus:ring-accent/10"
        />
      </label>
      <Button type="submit" variant="primary" disabled={!name.trim() || name.trim() === settings.workspaceName}>
        Save
      </Button>
    </form>
  );
}

function ToggleRow({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-4">
      <span>
        <span className="block text-[13.5px] font-medium text-ink">{label}</span>
        <span className="block text-[12.5px] text-ink-subtle">{description}</span>
      </span>
      <input type="checkbox" role="switch" aria-checked={checked} checked={checked} onChange={(event) => onChange(event.target.checked)} className="peer sr-only" />
      <span
        aria-hidden="true"
        className={cn(
          "relative h-6 w-10 shrink-0 rounded-full transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent",
          checked ? "bg-accent" : "bg-ink/15",
        )}
      >
        <motion.span className="absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow-sm" animate={{ x: checked ? 16 : 0 }} transition={SPRING_LAYOUT} />
      </span>
    </label>
  );
}
