"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  generateAssistantReply,
  type AssistantAction,
  type AssistantReply,
  type DraftTone,
} from "@/features/ai/provider";
import { CURRENT_REP_ID, STAGE_ORDER, createInitialData, getRep, getStage } from "./data";
import type { Activity, CrmData, Deal, StageId, Task, ThreadMessage } from "./types";

export const STORAGE_KEY = "harbor-crm:v1";

export type Settings = {
  workspaceName: string;
  dailyBriefing: boolean;
  draftTone: DraftTone;
  autoSummaries: boolean;
};

export type AssistantMessage =
  | { id: string; role: "user"; text: string }
  | ({ id: string; role: "assistant"; streamed: boolean; applied: number[] } & AssistantReply);

type Toast = { id: number; message: string };

type Persisted = { version: 1; data: CrmData; settings: Settings };

const DEFAULT_SETTINGS: Settings = {
  workspaceName: "Harbor Demo Co.",
  dailyBriefing: true,
  draftTone: "friendly",
  autoSummaries: true,
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const hasIds = (value: unknown) =>
  Array.isArray(value) && value.every((row) => isRecord(row) && typeof row.id === "string");

/** Accepts a stored workspace only when its shape matches the current version. */
function restore(raw: string): Persisted {
  const value: unknown = JSON.parse(raw);
  if (!isRecord(value) || value.version !== 1 || !isRecord(value.data) || !isRecord(value.settings)) {
    throw new Error("Unsupported workspace version");
  }
  const { data, settings } = value;
  if (!hasIds(data.deals) || !hasIds(data.tasks) || !hasIds(data.threads) || !hasIds(data.activities)) {
    throw new Error("Workspace data is incomplete");
  }
  const deals = data.deals as Record<string, unknown>[];
  if (!deals.every((deal) => STAGE_ORDER.includes(deal.stage as StageId) && Array.isArray(deal.notes) && Array.isArray(deal.lineItems))) {
    throw new Error("Workspace deals are malformed");
  }
  return {
    version: 1,
    data: data as unknown as CrmData,
    settings: { ...DEFAULT_SETTINGS, ...(settings as Partial<Settings>) },
  };
}

function logActivity(activities: Activity[], entry: Omit<Activity, "id" | "minutesAgo" | "actorId">): Activity[] {
  return [{ ...entry, id: `a-${Date.now()}-${activities.length}`, minutesAgo: 0, actorId: CURRENT_REP_ID }, ...activities];
}

type CrmContextValue = {
  data: CrmData;
  settings: Settings;
  ready: boolean;
  updateSettings: (patch: Partial<Settings>) => void;
  moveDeal: (dealId: string, stage: StageId) => void;
  updateDeal: (dealId: string, patch: Partial<Pick<Deal, "nextStep" | "championEngaged" | "value">>) => void;
  addNote: (dealId: string, body: string) => void;
  toggleTask: (taskId: string) => void;
  addTask: (task: Omit<Task, "id" | "done">) => boolean;
  sendReply: (threadId: string, body: string) => void;
  markThreadRead: (threadId: string) => void;
  resetWorkspace: () => void;
  openDealId: string | null;
  openDeal: (dealId: string | null) => void;
  selectedThreadId: string;
  selectThread: (threadId: string) => void;
  assistantOpen: boolean;
  setAssistantOpen: (open: boolean) => void;
  assistantMessages: AssistantMessage[];
  assistantThinking: boolean;
  askAssistant: (prompt: string) => void;
  finishStreaming: (messageId: string) => void;
  runAssistantAction: (messageId: string, index: number) => void;
  clearAssistant: () => void;
  toasts: Toast[];
  notify: (message: string) => void;
  dismissToast: (id: number) => void;
};

const CrmContext = createContext<CrmContextValue | null>(null);

export function CrmProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [data, setData] = useState<CrmData>(createInitialData);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);
  const [openDealId, openDeal] = useState<string | null>(null);
  const [selectedThreadId, selectThread] = useState("th-northwind");
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantMessages, setAssistantMessages] = useState<AssistantMessage[]>([]);
  const [assistantThinking, setAssistantThinking] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);
  const messageId = useRef(0);
  // The assistant answers from the latest workspace, not the render it was asked in.
  const dataRef = useRef(data);
  useLayoutEffect(() => {
    dataRef.current = data;
  }, [data]);

  const notify = useCallback((message: string) => {
    toastId.current += 1;
    const id = toastId.current;
    setToasts((current) => [...current.slice(-2), { id, message }]);
    window.setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 3600);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const restored = restore(saved);
        setData(restored.data);
        setSettings(restored.settings);
      }
    } catch {
      notify("Saved workspace couldn't be read, so the sample workspace was loaded.");
    } finally {
      setReady(true);
    }
  }, [notify]);

  useEffect(() => {
    if (!ready) return;
    try {
      const payload: Persisted = { version: 1, data, settings };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Storage full or blocked (private mode): the session keeps working in memory.
    }
  }, [data, settings, ready]);

  const moveDeal = useCallback((dealId: string, stage: StageId) => {
    setData((current) => {
      const deal = current.deals.find((entry) => entry.id === dealId);
      if (!deal || deal.stage === stage) return current;
      return {
        ...current,
        deals: current.deals.map((entry) =>
          entry.id === dealId ? { ...entry, stage, closeInDays: stage === "won" ? 0 : entry.closeInDays } : entry,
        ),
        activities: logActivity(current.activities, {
          kind: "stage",
          text: `moved ${deal.name} to ${getStage(stage).label}`,
          dealId,
        }),
      };
    });
  }, []);

  const updateDeal = useCallback<CrmContextValue["updateDeal"]>((dealId, patch) => {
    setData((current) => ({
      ...current,
      deals: current.deals.map((deal) => (deal.id === dealId ? { ...deal, ...patch } : deal)),
    }));
  }, []);

  const addNote = useCallback((dealId: string, body: string) => {
    setData((current) => ({
      ...current,
      deals: current.deals.map((deal) =>
        deal.id === dealId
          ? {
              ...deal,
              notes: [{ id: `n-${Date.now()}`, body, authorId: CURRENT_REP_ID, minutesAgo: 0 }, ...deal.notes],
            }
          : deal,
      ),
      activities: logActivity(current.activities, {
        kind: "note",
        text: `added a note on ${current.deals.find((deal) => deal.id === dealId)?.name ?? "a deal"}`,
        dealId,
      }),
    }));
  }, []);

  const toggleTask = useCallback((taskId: string) => {
    setData((current) => ({
      ...current,
      tasks: current.tasks.map((task) => (task.id === taskId ? { ...task, done: !task.done } : task)),
    }));
  }, []);

  const addTask = useCallback((task: Omit<Task, "id" | "done">) => {
    const exists = dataRef.current.tasks.some((entry) => !entry.done && entry.title === task.title);
    if (exists) return false;
    setData((current) => ({
      ...current,
      tasks: [...current.tasks, { ...task, id: `t-${Date.now()}`, done: false }],
      activities: logActivity(current.activities, { kind: "task", text: `created task “${task.title}”`, dealId: task.dealId }),
    }));
    return true;
  }, []);

  const sendReply = useCallback((threadId: string, body: string) => {
    setData((current) => {
      const thread = current.threads.find((entry) => entry.id === threadId);
      if (!thread) return current;
      const reply: ThreadMessage = {
        id: `m-${Date.now()}`,
        from: "me",
        authorName: getRep(CURRENT_REP_ID).name,
        body,
        time: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
      };
      return {
        ...current,
        threads: current.threads.map((entry) =>
          entry.id === threadId ? { ...entry, unread: false, messages: [...entry.messages, reply] } : entry,
        ),
        deals: current.deals.map((deal) => (deal.id === thread.dealId ? { ...deal, lastTouchDays: 0 } : deal)),
        activities: logActivity(current.activities, { kind: "email", text: `replied to “${thread.subject}”`, dealId: thread.dealId }),
      };
    });
  }, []);

  const markThreadRead = useCallback((threadId: string) => {
    setData((current) =>
      current.threads.some((thread) => thread.id === threadId && thread.unread)
        ? { ...current, threads: current.threads.map((thread) => (thread.id === threadId ? { ...thread, unread: false } : thread)) }
        : current,
    );
  }, []);

  const resetWorkspace = useCallback(() => {
    setData(createInitialData());
    setSettings(DEFAULT_SETTINGS);
    setAssistantMessages([]);
    openDeal(null);
    notify("Sample workspace restored.");
  }, [notify]);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((current) => ({ ...current, ...patch }));
  }, []);

  const askAssistant = useCallback((prompt: string) => {
    const text = prompt.trim();
    if (!text) return;
    messageId.current += 1;
    const userId = `q-${messageId.current}`;
    setAssistantMessages((current) => [...current, { id: userId, role: "user", text }]);
    setAssistantThinking(true);
    setAssistantOpen(true);
    generateAssistantReply(text, dataRef.current)
      .then((reply) => {
        messageId.current += 1;
        const id = `r-${messageId.current}`;
        setAssistantMessages((current) => [...current, { id, role: "assistant", streamed: false, applied: [], ...reply }]);
      })
      .catch(() => {
        notify("Harbor couldn't answer that right now. Try again in a moment.");
      })
      .finally(() => setAssistantThinking(false));
  }, [notify]);

  const finishStreaming = useCallback((id: string) => {
    setAssistantMessages((current) =>
      current.map((message) => (message.id === id && message.role === "assistant" ? { ...message, streamed: true } : message)),
    );
  }, []);

  const runAssistantAction = useCallback(
    (id: string, index: number) => {
      const message = assistantMessages.find((entry) => entry.id === id);
      if (!message || message.role !== "assistant") return;
      const action: AssistantAction | undefined = message.actions[index];
      if (!action) return;
      const markApplied = () =>
        setAssistantMessages((current) =>
          current.map((entry) =>
            entry.id === id && entry.role === "assistant" ? { ...entry, applied: [...entry.applied, index] } : entry,
          ),
        );
      switch (action.kind) {
        case "open-deal":
          setAssistantOpen(false);
          openDeal(action.dealId);
          break;
        case "open-thread":
          selectThread(action.threadId);
          setAssistantOpen(false);
          router.push("/inbox/");
          break;
        case "navigate":
          setAssistantOpen(false);
          router.push(action.href);
          break;
        case "create-task":
          if (addTask(action.task)) notify(`Task added: ${action.task.title}`);
          else notify("That task is already on your list.");
          markApplied();
          break;
        case "move-stage":
          moveDeal(action.dealId, action.stage);
          notify(`Moved to ${getStage(action.stage).label}.`);
          markApplied();
          break;
        case "copy":
          // Starting from a resolved promise also catches a missing Clipboard API (insecure origins).
          Promise.resolve()
            .then(() => navigator.clipboard.writeText(action.text))
            .then(() => notify("Draft copied to clipboard."))
            .catch(() => notify("Clipboard access was blocked — select the text to copy it."));
          break;
      }
    },
    [assistantMessages, addTask, moveDeal, notify, router],
  );

  const clearAssistant = useCallback(() => setAssistantMessages([]), []);

  const value = useMemo<CrmContextValue>(
    () => ({
      data,
      settings,
      ready,
      updateSettings,
      moveDeal,
      updateDeal,
      addNote,
      toggleTask,
      addTask,
      sendReply,
      markThreadRead,
      resetWorkspace,
      openDealId,
      openDeal,
      selectedThreadId,
      selectThread,
      assistantOpen,
      setAssistantOpen,
      assistantMessages,
      assistantThinking,
      askAssistant,
      finishStreaming,
      runAssistantAction,
      clearAssistant,
      toasts,
      notify,
      dismissToast,
    }),
    [
      data,
      settings,
      ready,
      updateSettings,
      moveDeal,
      updateDeal,
      addNote,
      toggleTask,
      addTask,
      sendReply,
      markThreadRead,
      resetWorkspace,
      openDealId,
      selectedThreadId,
      assistantOpen,
      assistantMessages,
      assistantThinking,
      askAssistant,
      finishStreaming,
      runAssistantAction,
      clearAssistant,
      toasts,
      notify,
      dismissToast,
    ],
  );

  return <CrmContext.Provider value={value}>{children}</CrmContext.Provider>;
}

export function useCrm() {
  const value = useContext(CrmContext);
  if (!value) throw new Error("useCrm must be used inside <CrmProvider>.");
  return value;
}
