"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  Undo2,
  Users,
  Video,
  X,
} from "lucide-react";
import {
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { EASE_OUT, SPRING_LAYOUT, SPRING_PANEL } from "@/lib/ease";
import { cn } from "@/lib/utils";

// ─── Public types ────────────────────────────────────────────────────────────

export type CalendarColor = "blue" | "green" | "orange" | "purple" | "rose" | "teal" | "amber" | "slate";
export type CalendarRsvp = "accepted" | "declined" | "tentative" | "pending";
export type CalendarView = "day" | "week" | "month" | "agenda" | "team";

export interface CalendarSource {
  id: string;
  name: string;
  color: CalendarColor;
  /** Any CSS color or variable used instead of `color`. */
  customColor?: string;
  /** Whether its events show when the page opens. Defaults to true. */
  visible?: boolean;
  /** Portrait of the person this calendar belongs to; makes it a person's calendar. */
  avatar?: string;
}

export interface CalendarAttendee {
  id?: string;
  name: string;
  avatar?: string;
  rsvp?: CalendarRsvp;
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  calendarId: string;
  location?: string;
  meetingUrl?: string;
  description?: string;
  attendees?: CalendarAttendee[];
}

export interface CalendarCreateRequest {
  start: Date;
  end: Date;
  allDay: boolean;
  calendarId: string;
}

export interface CalendarLabels {
  today: string;
  previous: string;
  next: string;
  newEvent: string;
  views: Record<CalendarView, string>;
  search: string;
  calendars: string;
  people: string;
  allDay: string;
  noEvents: string;
  untitled: string;
  titlePlaceholder: string;
  date: string;
  start: string;
  end: string;
  calendar: string;
  location: string;
  meetingUrl: string;
  description: string;
  guests: string;
  findGuests: string;
  free: string;
  busy: string;
  save: string;
  create: string;
  cancel: string;
  edit: string;
  duplicate: string;
  delete: string;
  join: string;
  close: string;
  undo: string;
  created: string;
  updated: string;
  moved: string;
  deleted: string;
  busyInvite: string;
  timeZone: string;
  more: (count: number) => string;
  rsvp: Record<CalendarRsvp, string>;
  editEvent: string;
  newEventTitle: string;
}

export interface CalendarWorkspaceProps {
  events?: CalendarEvent[];
  defaultEvents?: CalendarEvent[];
  onEventsChange?: (events: CalendarEvent[]) => void;
  onEventCreate?: (event: CalendarEvent) => void;
  onEventUpdate?: (event: CalendarEvent) => void;
  onEventDelete?: (event: CalendarEvent) => void;
  calendars?: CalendarSource[];
  directory?: CalendarAttendee[];
  initialDate?: Date;
  initialView?: CalendarView;
  weekStartsOn?: 0 | 1;
  workingHours?: { start: number; end: number };
  hour12?: boolean;
  locale?: string;
  onCreateRequest?: (request: CalendarCreateRequest) => void;
  renderEventDetails?: (event: CalendarEvent, close: () => void) => ReactNode;
  selectedEventId?: string | null;
  defaultSelectedEventId?: string;
  onSelectedEventChange?: (id: string | null) => void;
  canDelete?: (event: CalendarEvent) => boolean;
  showTimeZone?: boolean;
  labels?: Partial<CalendarLabels>;
  className?: string;
}

export const DEFAULT_CALENDAR_LABELS: CalendarLabels = {
  today: "Today",
  previous: "Previous",
  next: "Next",
  newEvent: "New event",
  views: { day: "Day", week: "Week", month: "Month", agenda: "Agenda", team: "Team" },
  search: "Search events",
  calendars: "Calendars",
  people: "People",
  allDay: "All day",
  noEvents: "Nothing scheduled",
  untitled: "Untitled event",
  titlePlaceholder: "Add title",
  date: "Date",
  start: "Start",
  end: "End",
  calendar: "Calendar",
  location: "Location",
  meetingUrl: "Video call link",
  description: "Description",
  guests: "Guests",
  findGuests: "Find people",
  free: "Free",
  busy: "Busy",
  save: "Save",
  create: "Create",
  cancel: "Cancel",
  edit: "Edit",
  duplicate: "Duplicate",
  delete: "Delete",
  join: "Join call",
  close: "Close",
  undo: "Undo",
  created: "Event created",
  updated: "Event updated",
  moved: "Event moved",
  deleted: "Event deleted",
  busyInvite: "Invited",
  timeZone: "Time zone",
  more: (count) => `+${count} more`,
  rsvp: { accepted: "Going", declined: "Declined", tentative: "Maybe", pending: "Awaiting" },
  editEvent: "Edit event",
  newEventTitle: "New event",
};

// ─── Date helpers ────────────────────────────────────────────────────────────

const HOUR = 48;
const DAY_MIN = 1440;
const SNAP = 15;

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
function addDays(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes());
}
function atMinutes(day: Date, minutes: number) {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, minutes);
}
function minutesOf(d: Date) {
  return d.getHours() * 60 + d.getMinutes();
}
function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
function startOfWeek(d: Date, weekStartsOn: 0 | 1) {
  const day = startOfDay(d);
  return addDays(day, -((day.getDay() - weekStartsOn + 7) % 7));
}
function dayKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function parseDayKey(key: string) {
  const [y = 1970, m = 1, d = 1] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}
function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
function overlaps(a: CalendarEvent, start: Date, end: Date) {
  return a.start < end && a.end > start;
}
/** Whether an all-day or multi-day event covers the given calendar day. */
function coversDay(event: CalendarEvent, day: Date) {
  return overlaps(event, startOfDay(day), addDays(startOfDay(day), 1));
}
function toTimeInput(d: Date) {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
function fromTimeInput(day: Date, value: string) {
  const [h = 0, m = 0] = value.split(":").map(Number);
  return atMinutes(day, h * 60 + m);
}

const PALETTE: Record<CalendarColor, string> = {
  blue: "oklch(0.62 0.17 255)",
  green: "oklch(0.66 0.16 150)",
  orange: "oklch(0.7 0.17 50)",
  purple: "oklch(0.6 0.2 300)",
  rose: "oklch(0.64 0.2 10)",
  teal: "oklch(0.67 0.12 195)",
  amber: "oklch(0.76 0.15 80)",
  slate: "oklch(0.6 0.03 260)",
};

function colorOf(source: CalendarSource | undefined) {
  if (!source) return PALETTE.slate;
  return source.customColor ?? PALETTE[source.color];
}

function eventSurface(color: string) {
  const tint = `color-mix(in oklab, ${color} 18%, transparent)`;
  return { backgroundImage: `linear-gradient(${tint}, ${tint})`, borderLeftColor: color };
}

// ─── Sample data ─────────────────────────────────────────────────────────────

const PORTRAIT = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=96&h=96&q=80`;

export const SAMPLE_CALENDARS: CalendarSource[] = [
  { id: "work", name: "Work", color: "blue" },
  { id: "launch", name: "Product launch", color: "purple" },
  { id: "personal", name: "Personal", color: "green" },
  { id: "maya", name: "Maya Okafor", color: "orange", avatar: PORTRAIT("photo-1494790108377-be9c29b29330") },
  { id: "jonas", name: "Jonas Berg", color: "teal", avatar: PORTRAIT("photo-1500648767791-00dcc994a43e") },
  { id: "priya", name: "Priya Raman", color: "rose", avatar: PORTRAIT("photo-1524504388940-b1c1722653e1") },
  { id: "leo", name: "Leo Martins", color: "amber", avatar: PORTRAIT("photo-1507003211169-0a1dd7228f2d") },
];

export function buildSampleEvents(initialDate: Date): CalendarEvent[] {
  const monday = startOfWeek(initialDate, 1);
  const at = (dayOffset: number, h: number, m = 0) => atMinutes(addDays(monday, dayOffset), h * 60 + m);
  const person = (id: string, rsvp: CalendarRsvp = "accepted"): CalendarAttendee => {
    const cal = SAMPLE_CALENDARS.find((c) => c.id === id);
    return { id, name: cal?.name ?? id, avatar: cal?.avatar, rsvp };
  };
  return [
    {
      id: "e1",
      title: "Weekly planning",
      start: at(0, 9, 30),
      end: at(0, 10, 30),
      calendarId: "work",
      meetingUrl: "https://meet.example.com/planning",
      description: "Review last week, pick this week's priorities.",
      attendees: [person("maya"), person("jonas"), person("priya", "tentative")],
    },
    { id: "e2", title: "Design review", start: at(0, 14), end: at(0, 15), calendarId: "maya", location: "Studio 2", attendees: [person("leo")] },
    { id: "e3", title: "Launch checklist", start: at(1, 11), end: at(1, 12, 30), calendarId: "launch", attendees: [person("jonas"), person("priya")] },
    { id: "e4", title: "1:1 Jonas", start: at(1, 15, 30), end: at(1, 16), calendarId: "jonas", meetingUrl: "https://meet.example.com/1on1" },
    { id: "e5", title: "Gym", start: at(1, 7), end: at(1, 8), calendarId: "personal" },
    { id: "e6", title: "Customer interview", start: at(2, 10), end: at(2, 11), calendarId: "priya", location: "Zoom", attendees: [person("maya", "pending")] },
    { id: "e7", title: "Focus time", start: at(2, 13), end: at(2, 16), calendarId: "work" },
    { id: "e8", title: "Pricing sync", start: at(2, 13, 30), end: at(2, 14, 30), calendarId: "leo", attendees: [person("maya")] },
    { id: "e9", title: "Launch rehearsal", start: at(3, 16), end: at(3, 17, 30), calendarId: "launch", location: "Main room", attendees: [person("maya"), person("jonas"), person("priya"), person("leo")] },
    { id: "e10", title: "Dentist", start: at(3, 8, 30), end: at(3, 9, 15), calendarId: "personal", location: "Rue Clair 4" },
    { id: "e11", title: "Ship v2.4", start: at(4, 0), end: at(5, 0), allDay: true, calendarId: "launch" },
    { id: "e12", title: "Team lunch", start: at(4, 12, 30), end: at(4, 13, 30), calendarId: "work", location: "Nori bar", attendees: [person("maya"), person("leo")] },
    { id: "e13", title: "Hiring panel", start: at(4, 10), end: at(4, 11, 30), calendarId: "jonas", attendees: [person("priya")] },
    { id: "e14", title: "Offsite", start: at(7, 0), end: at(9, 0), allDay: true, calendarId: "work" },
    { id: "e15", title: "Roadmap draft", start: at(8, 10), end: at(8, 11, 30), calendarId: "maya" },
    { id: "e16", title: "Quarterly review", start: at(10, 14), end: at(10, 15, 30), calendarId: "work", attendees: [person("leo"), person("jonas")] },
    { id: "e17", title: "Climbing", start: at(-2, 18), end: at(-2, 20), calendarId: "personal" },
    { id: "e18", title: "Sprint demo", start: at(-3, 15), end: at(-3, 16), calendarId: "launch", attendees: [person("priya")] },
  ];
}

// ─── Small pieces ────────────────────────────────────────────────────────────

function initialsOf(name: string) {
  return name
    .split(" ")
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function Avatar({ name, src, color, className }: { name: string; src?: string; color?: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-muted bg-center bg-cover font-medium text-[10px] text-muted-foreground ring-2 ring-card",
        className,
      )}
      style={{
        backgroundImage: src ? `url("${src}")` : undefined,
        backgroundColor: !src && color ? `color-mix(in oklab, ${color} 25%, transparent)` : undefined,
      }}
    >
      {src ? null : initialsOf(name)}
    </span>
  );
}

function useIsNarrow() {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const update = () => setNarrow(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return narrow;
}

interface Placed {
  lane: number;
  lanes: number;
}

/** Side-by-side lanes for overlapping timed events in one column. */
function layoutLanes(items: CalendarEvent[]) {
  const sorted = [...items].sort((a, b) => a.start.getTime() - b.start.getTime() || b.end.getTime() - a.end.getTime());
  const placed = new Map<string, Placed>();
  let cluster: CalendarEvent[] = [];
  let laneEnds: number[] = [];
  let clusterEnd = 0;
  const flush = () => {
    for (const e of cluster) {
      const p = placed.get(e.id);
      if (p) p.lanes = laneEnds.length;
    }
    cluster = [];
    laneEnds = [];
  };
  for (const e of sorted) {
    if (cluster.length && e.start.getTime() >= clusterEnd) flush();
    let lane = laneEnds.findIndex((end) => end <= e.start.getTime());
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(e.end.getTime());
    } else laneEnds[lane] = e.end.getTime();
    placed.set(e.id, { lane, lanes: 1 });
    cluster.push(e);
    clusterEnd = Math.max(clusterEnd, e.end.getTime());
  }
  flush();
  return placed;
}

// ─── Component ───────────────────────────────────────────────────────────────

interface Column {
  key: string;
  date: Date;
  personId?: string;
}

type Drag =
  | { kind: "create"; col: number; anchor: number; current: number }
  | {
      kind: "move";
      id: string;
      grab: number;
      duration: number;
      col: number;
      start: number;
      moved: boolean;
      x: number;
      y: number;
      el: HTMLElement;
    }
  | { kind: "resize"; id: string; end: number }
  | { kind: "month"; id: string; date: string | null; moved: boolean; x: number; y: number; el: HTMLElement };

interface Draft {
  event: CalendarEvent;
  isNew: boolean;
}

interface Toast {
  id: number;
  message: string;
  undoable: boolean;
}

export function CalendarWorkspace({
  events: eventsProp,
  defaultEvents,
  onEventsChange,
  onEventCreate,
  onEventUpdate,
  onEventDelete,
  calendars = SAMPLE_CALENDARS,
  directory: directoryProp,
  initialDate,
  initialView = "week",
  weekStartsOn = 1,
  workingHours = { start: 9, end: 18 },
  hour12 = true,
  locale = "en-US",
  onCreateRequest,
  renderEventDetails,
  selectedEventId,
  defaultSelectedEventId,
  onSelectedEventChange,
  canDelete,
  showTimeZone = true,
  labels: labelsProp,
  className,
}: CalendarWorkspaceProps) {
  const t = useMemo(() => ({ ...DEFAULT_CALENDAR_LABELS, ...labelsProp }), [labelsProp]);
  const reduce = useReducedMotion();
  const uid = useId();
  const narrow = useIsNarrow();
  const rootRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const colRefs = useRef<(HTMLDivElement | null)[]>([]);
  const popoverRef = useRef<HTMLDivElement>(null);
  const idCounter = useRef(0);

  const [today] = useState(() => startOfDay(initialDate ?? new Date()));
  const [inner, setInner] = useState<CalendarEvent[]>(() => defaultEvents ?? buildSampleEvents(today));
  const events = eventsProp ?? inner;
  const eventsRef = useRef(events);
  useLayoutEffect(() => {
    eventsRef.current = events;
  });

  const [cursor, setCursor] = useState(() => {
    const initial = defaultSelectedEventId ? events.find((e) => e.id === defaultSelectedEventId) : undefined;
    return startOfDay(initial?.start ?? today);
  });
  const [view, setView] = useState<CalendarView>(initialView);
  const [hidden, setHidden] = useState<ReadonlySet<string>>(
    () => new Set(calendars.filter((c) => c.visible === false).map((c) => c.id)),
  );
  const [query, setQuery] = useState("");
  const [innerSelected, setInnerSelected] = useState<string | null>(defaultSelectedEventId ?? null);
  const selectedId = selectedEventId !== undefined ? selectedEventId : innerSelected;
  const [anchor, setAnchor] = useState<{ top: number; left: number; right: number; bottom: number } | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const history = useRef<CalendarEvent[][]>([]);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const effectiveView: CalendarView = narrow && (view === "week" || view === "team") ? "day" : view;
  const calendarMap = useMemo(() => new Map(calendars.map((c) => [c.id, c])), [calendars]);
  const people = useMemo(() => calendars.filter((c) => c.avatar !== undefined), [calendars]);
  const defaultCalendarId =
    calendars.find((c) => c.avatar === undefined && !hidden.has(c.id))?.id ?? calendars[0]?.id ?? "default";

  const directory = useMemo<CalendarAttendee[]>(() => {
    if (directoryProp) return directoryProp;
    const list: CalendarAttendee[] = people.map((p) => ({ id: p.id, name: p.name, avatar: p.avatar }));
    for (const e of events)
      for (const a of e.attendees ?? [])
        if (!list.some((l) => (a.id && l.id === a.id) || l.name === a.name)) list.push({ id: a.id, name: a.name, avatar: a.avatar });
    return list;
  }, [directoryProp, people, events]);

  const hour = useMemo(
    () => new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", hour12 }),
    [locale, hour12],
  );
  const fmtTime = useCallback((d: Date) => hour.format(d), [hour]);
  const timeZoneName = useMemo(() => {
    const part = new Intl.DateTimeFormat(locale, { timeZoneName: "short" })
      .formatToParts(today)
      .find((p) => p.type === "timeZoneName");
    return part?.value ?? "";
  }, [locale, today]);

  const visibleEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((e) => {
      const ownerVisible = !hidden.has(e.calendarId);
      if (!ownerVisible) return false;
      if (!q) return true;
      return [e.title, e.location, e.description].some((v) => v?.toLowerCase().includes(q));
    });
  }, [events, hidden, query]);

  // ─── Mutations with undo ───
  const commit = useCallback(
    (next: CalendarEvent[], message: string | null) => {
      history.current.push(eventsRef.current);
      if (history.current.length > 50) history.current.shift();
      if (eventsProp === undefined) setInner(next);
      onEventsChange?.(next);
      if (message) setToast({ id: Date.now(), message, undoable: true });
    },
    [eventsProp, onEventsChange],
  );

  const undo = useCallback(() => {
    const previous = history.current.pop();
    if (!previous) return;
    if (eventsProp === undefined) setInner(previous);
    onEventsChange?.(previous);
    setToast(null);
  }, [eventsProp, onEventsChange]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  const select = useCallback(
    (id: string | null, el?: HTMLElement | null) => {
      if (el && rootRef.current) {
        const root = rootRef.current.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        setAnchor({ top: r.top - root.top, bottom: r.bottom - root.top, left: r.left - root.left, right: r.right - root.left });
      } else if (!id) setAnchor(null);
      setInnerSelected(id);
      onSelectedEventChange?.(id);
    },
    [onSelectedEventChange],
  );

  const selectedEvent = selectedId ? events.find((e) => e.id === selectedId) ?? null : null;

  // Externally selected event: jump to its day.
  const lastExternal = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (selectedEventId === undefined || selectedEventId === lastExternal.current) return;
    lastExternal.current = selectedEventId;
    const target = selectedEventId ? eventsRef.current.find((e) => e.id === selectedEventId) : undefined;
    if (target) setCursor(startOfDay(target.start));
    setAnchor(null);
  }, [selectedEventId]);

  // Selected without an anchor (deep link or controlled): anchor to its rendered block.
  useLayoutEffect(() => {
    if (!selectedId || anchor || !rootRef.current) return;
    const el = rootRef.current.querySelector<HTMLElement>(`[data-event-id="${CSS.escape(selectedId)}"]`);
    if (el) el.scrollIntoView({ block: "nearest" });
    const root = rootRef.current.getBoundingClientRect();
    const r = el?.getBoundingClientRect();
    setAnchor(
      r
        ? { top: r.top - root.top, bottom: r.bottom - root.top, left: r.left - root.left, right: r.right - root.left }
        : { top: root.height / 3, bottom: root.height / 3, left: root.width / 2 - 160, right: root.width / 2 - 160 },
    );
  }, [selectedId, anchor]);

  const deletable = (e: CalendarEvent) => (canDelete ? canDelete(e) : true);

  const deleteEvent = useCallback(
    (event: CalendarEvent) => {
      if (canDelete && !canDelete(event)) return;
      commit(
        eventsRef.current.filter((e) => e.id !== event.id),
        t.deleted,
      );
      onEventDelete?.(event);
      select(null);
      setDraft(null);
    },
    [canDelete, commit, onEventDelete, select, t.deleted],
  );

  const updateEvent = useCallback(
    (event: CalendarEvent, message: string) => {
      commit(
        eventsRef.current.map((e) => (e.id === event.id ? event : e)),
        message,
      );
      onEventUpdate?.(event);
    },
    [commit, onEventUpdate],
  );

  const createEvent = useCallback(
    (event: CalendarEvent) => {
      commit([...eventsRef.current, event], t.created);
      onEventCreate?.(event);
    },
    [commit, onEventCreate, t.created],
  );

  const newId = () => {
    idCounter.current += 1;
    return `evt-${Date.now().toString(36)}-${idCounter.current}`;
  };

  const requestCreate = useCallback(
    (request: CalendarCreateRequest) => {
      select(null);
      if (onCreateRequest) {
        onCreateRequest(request);
        return;
      }
      idCounter.current += 1;
      const person = people.find((p) => p.id === request.calendarId);
      setDraft({
        isNew: true,
        event: {
          id: `evt-${Date.now().toString(36)}-${idCounter.current}`,
          title: "",
          start: request.start,
          end: request.end,
          allDay: request.allDay,
          calendarId: request.calendarId,
          attendees: person ? [] : undefined,
        },
      });
    },
    [onCreateRequest, people, select],
  );

  // Keyboard: undo, delete selected, escape.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target?.closest("input, textarea, select, [contenteditable='true']");
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z" && !typing) {
        if (!rootRef.current?.contains(document.activeElement) && document.activeElement !== document.body) return;
        event.preventDefault();
        undo();
        return;
      }
      if (event.key === "Escape") {
        if (draft) setDraft(null);
        else if (selectedId) select(null);
        return;
      }
      if ((event.key === "Delete" || event.key === "Backspace") && !typing && selectedEvent && !draft) {
        event.preventDefault();
        deleteEvent(selectedEvent);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, draft, selectedId, selectedEvent, deleteEvent, select]);

  // Dismiss the popover on outside press.
  useEffect(() => {
    if (!selectedId) return;
    const onDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (popoverRef.current?.contains(target)) return;
      if ((target as HTMLElement).closest?.("[data-event-id]")) return;
      select(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [selectedId, select]);

  // ─── Columns ───
  const columns = useMemo<Column[]>(() => {
    if (effectiveView === "day") return [{ key: dayKey(cursor), date: cursor }];
    if (effectiveView === "week") {
      const start = startOfWeek(cursor, weekStartsOn);
      return Array.from({ length: 7 }, (_, i) => {
        const date = addDays(start, i);
        return { key: dayKey(date), date };
      });
    }
    if (effectiveView === "team")
      return people.filter((p) => !hidden.has(p.id)).map((p) => ({ key: p.id, date: cursor, personId: p.id }));
    return [];
  }, [effectiveView, cursor, weekStartsOn, people, hidden]);

  // Scroll the time grid to the morning once.
  const scrolled = useRef(false);
  useLayoutEffect(() => {
    if (scrolled.current || !scrollRef.current) return;
    scrollRef.current.scrollTop = Math.max(0, (workingHours.start - 1) * HOUR);
    scrolled.current = true;
  });

  const locate = useCallback((clientX: number, clientY: number) => {
    const cols = colRefs.current;
    let index = 0;
    let rect: DOMRect | null = null;
    for (let i = 0; i < cols.length; i++) {
      const el = cols[i];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (!rect || clientX >= r.left) {
        index = i;
        rect = r;
      }
      if (clientX < r.right) break;
    }
    const minutes = rect ? ((clientY - rect.top) / HOUR) * 60 : 0;
    return { col: index, minutes: clamp(minutes, 0, DAY_MIN) };
  }, []);

  // Window listeners while a drag is live.
  const dragging = drag !== null;
  useEffect(() => {
    if (!dragging) return;
    const onMove = (event: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      let next: Drag = d;
      if (d.kind === "create") {
        const { minutes } = locate(event.clientX, event.clientY);
        next = { ...d, current: Math.round(minutes / SNAP) * SNAP };
      } else if (d.kind === "move") {
        const moved = d.moved || Math.hypot(event.clientX - d.x, event.clientY - d.y) > 4;
        const { col, minutes } = locate(event.clientX, event.clientY);
        const start = clamp(Math.round((minutes - d.grab) / SNAP) * SNAP, 0, DAY_MIN - d.duration);
        next = { ...d, moved, col, start };
      } else if (d.kind === "resize") {
        const { minutes } = locate(event.clientX, event.clientY);
        next = { ...d, end: Math.round(minutes / SNAP) * SNAP };
      } else {
        const moved = d.moved || Math.hypot(event.clientX - d.x, event.clientY - d.y) > 4;
        const cell = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-date]");
        next = { ...d, moved, date: cell?.dataset.date ?? d.date };
      }
      dragRef.current = next;
      setDrag(next);
    };
    const onUp = () => {
      const d = dragRef.current;
      dragRef.current = null;
      setDrag(null);
      if (!d) return;
      const all = eventsRef.current;
      if (d.kind === "create") {
        const col = columns[d.col];
        if (!col) return;
        let start = Math.min(d.anchor, d.current);
        let end = Math.max(d.anchor, d.current);
        if (end - start < SNAP) {
          start = Math.floor(d.anchor / 30) * 30;
          end = Math.min(DAY_MIN, start + 60);
        }
        requestCreate({
          start: atMinutes(col.date, start),
          end: atMinutes(col.date, end),
          allDay: false,
          calendarId: col.personId ?? defaultCalendarId,
        });
      } else if (d.kind === "move") {
        const original = all.find((e) => e.id === d.id);
        if (!original) return;
        if (!d.moved) {
          select(d.id, d.el);
          return;
        }
        const col = columns[d.col];
        if (!col) return;
        const start = atMinutes(col.date, d.start);
        const next: CalendarEvent = {
          ...original,
          start,
          end: new Date(start.getTime() + d.duration * 60_000),
          calendarId: col.personId ?? original.calendarId,
        };
        if (next.start.getTime() === original.start.getTime() && next.calendarId === original.calendarId) return;
        updateEvent(next, t.moved);
      } else if (d.kind === "resize") {
        const original = all.find((e) => e.id === d.id);
        if (!original) return;
        const startMin = minutesOf(original.start);
        const endMin = clamp(d.end, startMin + SNAP, DAY_MIN);
        const end = atMinutes(startOfDay(original.start), endMin);
        if (end.getTime() !== original.end.getTime()) updateEvent({ ...original, end }, t.updated);
      } else {
        const original = all.find((e) => e.id === d.id);
        if (!original) return;
        if (!d.moved) {
          select(d.id, d.el);
          return;
        }
        if (!d.date) return;
        const deltaDays = Math.round(
          (parseDayKey(d.date).getTime() - startOfDay(original.start).getTime()) / 86_400_000,
        );
        if (deltaDays === 0) return;
        updateEvent({ ...original, start: addDays(original.start, deltaDays), end: addDays(original.end, deltaDays) }, t.moved);
      }
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [dragging, locate, columns, requestCreate, defaultCalendarId, select, updateEvent, t.moved, t.updated]);

  const beginDrag = (d: Drag) => {
    dragRef.current = d;
    setDrag(d);
  };

  // Events as they should render this frame, with any live drag applied.
  const renderEvents = useMemo(() => {
    if (!drag || (drag.kind !== "move" && drag.kind !== "resize" && drag.kind !== "month")) return visibleEvents;
    return visibleEvents.map((e) => {
      if (e.id !== drag.id) return e;
      if (drag.kind === "move") {
        if (!drag.moved) return e;
        const col = columns[drag.col];
        if (!col) return e;
        const start = atMinutes(col.date, drag.start);
        return {
          ...e,
          start,
          end: new Date(start.getTime() + drag.duration * 60_000),
          calendarId: col.personId ?? e.calendarId,
        };
      }
      if (drag.kind === "resize") {
        const startMin = minutesOf(e.start);
        return { ...e, end: atMinutes(startOfDay(e.start), clamp(drag.end, startMin + SNAP, DAY_MIN)) };
      }
      if (!drag.moved || !drag.date) return e;
      const delta = Math.round((parseDayKey(drag.date).getTime() - startOfDay(e.start).getTime()) / 86_400_000);
      return { ...e, start: addDays(e.start, delta), end: addDays(e.end, delta) };
    });
  }, [visibleEvents, drag, columns]);

  // ─── Navigation ───
  function shift(direction: -1 | 1) {
    select(null);
    setCursor((c) => {
      if (effectiveView === "month") return new Date(c.getFullYear(), c.getMonth() + direction, 1);
      if (effectiveView === "week") return addDays(c, 7 * direction);
      if (effectiveView === "agenda") return addDays(c, 14 * direction);
      return addDays(c, direction);
    });
  }

  const title = useMemo(() => {
    if (effectiveView === "month") return new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(cursor);
    if (effectiveView === "week") {
      const start = startOfWeek(cursor, weekStartsOn);
      const end = addDays(start, 6);
      return new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric" }).formatRange(start, end);
    }
    if (effectiveView === "agenda") {
      return new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric" }).formatRange(
        cursor,
        addDays(cursor, 13),
      );
    }
    return new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric" }).format(cursor);
  }, [effectiveView, cursor, locale, weekStartsOn]);

  // ─── Event block in the time grid ───
  function renderTimedBlock(event: CalendarEvent, placed: Placed | undefined, invite: boolean) {
    const cal = calendarMap.get(event.calendarId);
    const color = colorOf(cal);
    const startMin = minutesOf(event.start);
    const endMin = sameDay(event.start, event.end) ? minutesOf(event.end) : DAY_MIN;
    const top = (startMin / 60) * HOUR;
    const height = Math.max(((endMin - startMin) / 60) * HOUR, 18);
    const lanes = placed?.lanes ?? 1;
    const lane = placed?.lane ?? 0;
    const active = drag && "id" in drag && drag.id === event.id;
    const compact = height < 40;
    return (
      <motion.button
        key={event.id}
        type="button"
        data-event-id={event.id}
        layout={!reduce && !active ? "position" : false}
        transition={SPRING_LAYOUT}
        aria-label={`${event.title || t.untitled}, ${fmtTime(event.start)} – ${fmtTime(event.end)}`}
        onPointerDown={(e: ReactPointerEvent<HTMLButtonElement>) => {
          if (e.button !== 0) return;
          e.stopPropagation();
          const { minutes, col } = locate(e.clientX, e.clientY);
          beginDrag({
            kind: "move",
            id: event.id,
            grab: minutes - startMin,
            duration: Math.round((event.end.getTime() - event.start.getTime()) / 60_000),
            col,
            start: startMin,
            moved: false,
            x: e.clientX,
            y: e.clientY,
            el: e.currentTarget,
          });
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            select(event.id, e.currentTarget);
          }
        }}
        style={{
          top,
          height,
          left: `calc(${(lane / lanes) * 100}% + 2px)`,
          width: `calc(${100 / lanes}% - 4px)`,
          ...(invite
            ? {
                backgroundImage: `repeating-linear-gradient(135deg, color-mix(in oklab, ${color} 14%, transparent) 0 6px, transparent 6px 12px)`,
                borderLeftColor: color,
              }
            : eventSurface(color)),
        }}
        className={cn(
          "group absolute touch-none overflow-hidden rounded-md border-l-[3px] bg-card px-1.5 py-1 text-left text-[11px] leading-tight shadow-sm outline-none ring-1 ring-border/60 focus-visible:ring-2 focus-visible:ring-ring",
          active && drag?.kind !== "resize" && "z-20 cursor-grabbing opacity-90 shadow-lg",
          selectedId === event.id && "z-10 ring-2 ring-ring",
          invite && "text-muted-foreground",
        )}
      >
        <span className={cn("block truncate font-medium", !invite && "text-foreground")}>
          {invite ? `${t.busyInvite} · ` : ""}
          {event.title || t.untitled}
        </span>
        {!compact && (
          <span className="block truncate text-muted-foreground">
            {fmtTime(event.start)} – {fmtTime(event.end)}
          </span>
        )}
        {!compact && event.location && <span className="block truncate text-muted-foreground">{event.location}</span>}
        {!invite && (
          // biome-ignore lint/a11y/noStaticElementInteractions: resize grip inside the event button; keyboard users change the end time in the editor.
          <span
            aria-hidden
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              e.stopPropagation();
              beginDrag({ kind: "resize", id: event.id, end: endMin });
            }}
            className="absolute inset-x-0 bottom-0 h-2 cursor-ns-resize opacity-0 group-hover:opacity-100"
          >
            <span className="mx-auto mt-0.5 block h-0.5 w-6 rounded-full bg-foreground/40" />
          </span>
        )}
      </motion.button>
    );
  }

  function eventsForColumn(col: Column) {
    const dayStart = startOfDay(col.date);
    const dayEnd = addDays(dayStart, 1);
    return renderEvents.filter((e) => {
      if (e.allDay || !overlaps(e, dayStart, dayEnd) || !sameDay(e.start, col.date)) return false;
      if (!col.personId) return true;
      return e.calendarId === col.personId || (e.attendees ?? []).some((a) => a.id === col.personId);
    });
  }

  function allDayForColumn(col: Column) {
    return renderEvents.filter((e) => {
      if (!e.allDay || !coversDay(e, col.date)) return false;
      if (!col.personId) return true;
      return e.calendarId === col.personId || (e.attendees ?? []).some((a) => a.id === col.personId);
    });
  }

  function openChip(event: CalendarEvent, el: HTMLElement) {
    select(event.id, el);
  }

  const timeGrid = (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Column headers */}
      <div className="flex border-border border-b">
        <div className="flex w-14 shrink-0 items-end justify-end pr-2 pb-1 text-[10px] text-muted-foreground">
          {showTimeZone ? <span title={t.timeZone}>{timeZoneName}</span> : null}
        </div>
        <div className="grid flex-1" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
          {columns.map((col) => {
            const person = col.personId ? calendarMap.get(col.personId) : undefined;
            const isToday = sameDay(col.date, today);
            return (
              <div key={col.key} className="flex min-w-0 items-center justify-center gap-2 border-border border-l px-1 py-2">
                {person ? (
                  <>
                    <Avatar name={person.name} src={person.avatar} color={colorOf(person)} />
                    <span className="truncate font-medium text-xs">{person.name}</span>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setCursor(col.date);
                      setView("day");
                    }}
                    className="flex flex-col items-center rounded-lg px-2 leading-tight hover:bg-muted"
                  >
                    <span className="text-[10px] text-muted-foreground uppercase">
                      {new Intl.DateTimeFormat(locale, { weekday: "short" }).format(col.date)}
                    </span>
                    <span
                      className={cn(
                        "mt-0.5 flex size-7 items-center justify-center rounded-full font-semibold text-sm tabular-nums",
                        isToday && "bg-primary text-primary-foreground",
                      )}
                    >
                      {col.date.getDate()}
                    </span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
      {/* All-day row */}
      <div className="flex border-border border-b">
        <div className="flex w-14 shrink-0 items-center justify-end pr-2 text-[10px] text-muted-foreground">{t.allDay}</div>
        <div className="grid flex-1" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
          {columns.map((col) => {
            const list = allDayForColumn(col);
            return (
              <div key={col.key} className="relative min-h-8 space-y-0.5 border-border border-l p-0.5">
                <button
                  type="button"
                  aria-label={`${t.newEvent}, ${t.allDay}`}
                  onClick={() =>
                    requestCreate({
                      start: startOfDay(col.date),
                      end: addDays(startOfDay(col.date), 1),
                      allDay: true,
                      calendarId: col.personId ?? defaultCalendarId,
                    })
                  }
                  className="absolute inset-0 hover:bg-muted/50"
                />
                {list.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    data-event-id={e.id}
                    onClick={(ev) => openChip(e, ev.currentTarget)}
                    style={eventSurface(colorOf(calendarMap.get(e.calendarId)))}
                    className="relative block w-full truncate rounded border-l-[3px] bg-card px-1.5 py-0.5 text-left font-medium text-[11px]"
                  >
                    {e.title || t.untitled}
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      </div>
      {/* Hours */}
      <div ref={scrollRef} className="relative min-h-0 flex-1 overflow-y-auto">
        <div className="flex" style={{ height: 24 * HOUR }}>
          <div className="relative w-14 shrink-0">
            {Array.from({ length: 24 }, (_, h) => `hour-${h}`).map((hourKey, h) =>
              h === 0 ? null : (
                <span
                  key={hourKey}
                  className="absolute right-2 -translate-y-1/2 text-[10px] text-muted-foreground tabular-nums"
                  style={{ top: h * HOUR }}
                >
                  {new Intl.DateTimeFormat(locale, { hour: "numeric", hour12 }).format(atMinutes(today, h * 60))}
                </span>
              ),
            )}
          </div>
          <div className="grid flex-1" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
            {columns.map((col, index) => {
              const list = eventsForColumn(col);
              const placed = layoutLanes(list);
              const isToday = sameDay(col.date, today);
              const createDrag = drag?.kind === "create" && drag.col === index ? drag : null;
              return (
                // biome-ignore lint/a11y/noStaticElementInteractions: pointer surface for drag-to-create; keyboard users create from the New event button and all-day row.
                <div
                  key={col.key}
                  ref={(el) => {
                    colRefs.current[index] = el;
                  }}
                  onPointerDown={(e) => {
                    if (e.button !== 0 || e.target !== e.currentTarget) return;
                    e.preventDefault();
                    const { minutes } = locate(e.clientX, e.clientY);
                    const m = Math.floor(minutes / SNAP) * SNAP;
                    beginDrag({ kind: "create", col: index, anchor: m, current: m });
                  }}
                  className="relative touch-none border-border border-l"
                  style={{
                    backgroundImage: `repeating-linear-gradient(to bottom, var(--color-border) 0 1px, transparent 1px ${HOUR}px)`,
                  }}
                >
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 top-0 bg-muted/50"
                    style={{ height: workingHours.start * HOUR }}
                  />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 bottom-0 bg-muted/50"
                    style={{ top: workingHours.end * HOUR }}
                  />
                  {list.map((e) =>
                    renderTimedBlock(e, placed.get(e.id), Boolean(col.personId && e.calendarId !== col.personId)),
                  )}
                  {createDrag && (
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-x-1 z-20 rounded-md border border-primary border-dashed bg-primary/10 px-1.5 py-1 text-[11px] text-primary"
                      style={{
                        top: (Math.min(createDrag.anchor, createDrag.current) / 60) * HOUR,
                        height: Math.max((Math.abs(createDrag.current - createDrag.anchor) / 60) * HOUR, HOUR / 4),
                      }}
                    >
                      {fmtTime(atMinutes(col.date, Math.min(createDrag.anchor, createDrag.current)))} –{" "}
                      {fmtTime(atMinutes(col.date, Math.max(createDrag.anchor, createDrag.current, Math.min(createDrag.anchor, createDrag.current) + SNAP)))}
                    </div>
                  )}
                  {isToday && now && (
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-x-0 z-10 h-0.5 bg-rose-500"
                      style={{ top: (minutesOf(now) / 60) * HOUR }}
                    >
                      <span className="absolute -top-1 -left-1 size-2.5 rounded-full bg-rose-500" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );

  // ─── Month ───
  const monthGrid = (() => {
    if (effectiveView !== "month") return null;
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const start = startOfWeek(first, weekStartsOn);
    const days = Array.from({ length: 42 }, (_, i) => addDays(start, i));
    const weekdays = days.slice(0, 7);
    const target = drag?.kind === "month" && drag.moved ? drag.date : null;
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="grid grid-cols-7 border-border border-b">
          {weekdays.map((d) => (
            <div key={dayKey(d)} className="py-2 text-center text-[11px] text-muted-foreground uppercase">
              {new Intl.DateTimeFormat(locale, { weekday: "short" }).format(d)}
            </div>
          ))}
        </div>
        <div className="grid min-h-0 flex-1 grid-cols-7 grid-rows-6">
          {days.map((day) => {
            const key = dayKey(day);
            const list = renderEvents
              .filter((e) => coversDay(e, day))
              .sort((a, b) => Number(Boolean(b.allDay)) - Number(Boolean(a.allDay)) || a.start.getTime() - b.start.getTime());
            const inMonth = day.getMonth() === cursor.getMonth();
            const shown = list.slice(0, 3);
            return (
              <div
                key={key}
                data-date={key}
                className={cn(
                  "relative min-h-24 space-y-0.5 overflow-hidden border-border border-r border-b p-1",
                  !inMonth && "bg-muted/30",
                  target === key && "bg-primary/10",
                )}
              >
                <button
                  type="button"
                  aria-label={`${t.newEvent}, ${new Intl.DateTimeFormat(locale, { dateStyle: "full" }).format(day)}`}
                  onClick={() =>
                    requestCreate({ start: startOfDay(day), end: addDays(startOfDay(day), 1), allDay: true, calendarId: defaultCalendarId })
                  }
                  className="absolute inset-0 hover:bg-muted/40"
                />
                <span
                  className={cn(
                    "relative flex size-6 items-center justify-center rounded-full text-xs tabular-nums",
                    sameDay(day, today) && "bg-primary font-semibold text-primary-foreground",
                    !inMonth && "text-muted-foreground",
                  )}
                >
                  {day.getDate()}
                </span>
                {shown.map((e) => {
                  const color = colorOf(calendarMap.get(e.calendarId));
                  return (
                    <button
                      key={e.id}
                      type="button"
                      data-event-id={e.id}
                      onPointerDown={(ev) => {
                        if (ev.button !== 0) return;
                        beginDrag({ kind: "month", id: e.id, date: key, moved: false, x: ev.clientX, y: ev.clientY, el: ev.currentTarget });
                      }}
                      onKeyDown={(ev) => {
                        if (ev.key === "Enter" || ev.key === " ") {
                          ev.preventDefault();
                          openChip(e, ev.currentTarget);
                        }
                      }}
                      style={e.allDay ? eventSurface(color) : undefined}
                      className={cn(
                        "relative flex w-full touch-none items-center gap-1 truncate rounded px-1 py-0.5 text-left text-[11px]",
                        e.allDay ? "border-l-[3px] bg-card font-medium" : "hover:bg-muted",
                        selectedId === e.id && "ring-2 ring-ring",
                      )}
                    >
                      {!e.allDay && <span className="size-1.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />}
                      {!e.allDay && <span className="shrink-0 text-muted-foreground tabular-nums">{fmtTime(e.start)}</span>}
                      <span className="truncate">{e.title || t.untitled}</span>
                    </button>
                  );
                })}
                {list.length > shown.length && (
                  <button
                    type="button"
                    onClick={() => {
                      setCursor(day);
                      setView("day");
                    }}
                    className="relative px-1 font-medium text-[11px] text-muted-foreground hover:text-foreground"
                  >
                    {t.more(list.length - shown.length)}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  })();

  // ─── Agenda ───
  const agenda = (() => {
    if (effectiveView !== "agenda") return null;
    const days = Array.from({ length: 14 }, (_, i) => addDays(cursor, i));
    const groups = days
      .map((day) => ({
        day,
        list: renderEvents
          .filter((e) => coversDay(e, day))
          .sort((a, b) => Number(Boolean(b.allDay)) - Number(Boolean(a.allDay)) || a.start.getTime() - b.start.getTime()),
      }))
      .filter((g) => g.list.length > 0);
    return (
      <div className="min-h-0 flex-1 overflow-y-auto p-2 sm:p-4">
        {groups.length === 0 && <p className="py-16 text-center text-muted-foreground text-sm">{t.noEvents}</p>}
        <ol className="space-y-4">
          {groups.map(({ day, list }) => (
            <li key={dayKey(day)} className="flex gap-4">
              <div className="w-14 shrink-0 text-center">
                <p className="text-[11px] text-muted-foreground uppercase">
                  {new Intl.DateTimeFormat(locale, { weekday: "short" }).format(day)}
                </p>
                <p
                  className={cn(
                    "mx-auto mt-0.5 flex size-9 items-center justify-center rounded-full font-semibold text-lg tabular-nums",
                    sameDay(day, today) && "bg-primary text-primary-foreground",
                  )}
                >
                  {day.getDate()}
                </p>
              </div>
              <ul className="min-w-0 flex-1 space-y-1.5">
                {list.map((e) => {
                  const cal = calendarMap.get(e.calendarId);
                  return (
                    <li key={e.id}>
                      <button
                        type="button"
                        data-event-id={e.id}
                        onClick={(ev) => openChip(e, ev.currentTarget)}
                        style={eventSurface(colorOf(cal))}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-lg border-l-[3px] bg-card px-3 py-2 text-left text-sm",
                          selectedId === e.id && "ring-2 ring-ring",
                        )}
                      >
                        <span className="w-28 shrink-0 text-muted-foreground text-xs tabular-nums">
                          {e.allDay ? t.allDay : `${fmtTime(e.start)} – ${fmtTime(e.end)}`}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium">{e.title || t.untitled}</span>
                          <span className="block truncate text-muted-foreground text-xs">
                            {[cal?.name, e.location].filter(Boolean).join(" · ")}
                          </span>
                        </span>
                        {e.attendees && e.attendees.length > 0 && (
                          <span className="hidden -space-x-1.5 sm:flex">
                            {e.attendees.slice(0, 3).map((a) => (
                              <Avatar key={a.id ?? a.name} name={a.name} src={a.avatar} />
                            ))}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    );
  })();

  // ─── Mini month ───
  const miniStart = startOfWeek(new Date(cursor.getFullYear(), cursor.getMonth(), 1), weekStartsOn);
  const miniDays = Array.from({ length: 42 }, (_, i) => addDays(miniStart, i));
  const busyDays = useMemo(() => {
    const set = new Set<string>();
    for (const e of visibleEvents) set.add(dayKey(e.start));
    return set;
  }, [visibleEvents]);

  const toggleCalendar = (id: string) =>
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const nonPeople = calendars.filter((c) => c.avatar === undefined);

  // ─── Popover placement ───
  const popoverWidth = 320;
  const rootWidth = rootRef.current?.clientWidth ?? 1000;
  const rootHeight = rootRef.current?.clientHeight ?? 700;
  const popoverPos = anchor
    ? (() => {
        const roomRight = rootWidth - anchor.right;
        const left =
          roomRight >= popoverWidth + 16
            ? anchor.right + 8
            : anchor.left >= popoverWidth + 16
              ? anchor.left - popoverWidth - 8
              : clamp(anchor.left, 8, rootWidth - popoverWidth - 8);
        const top = clamp(anchor.top, 8, Math.max(8, rootHeight - 340));
        return { left, top };
      })()
    : null;

  return (
    <section
      ref={rootRef}
      aria-label="Calendar"
      className={cn(
        "relative flex h-[44rem] w-full overflow-hidden rounded-2xl border border-border bg-card text-foreground",
        drag && "select-none",
        className,
      )}
    >
      {/* Sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col gap-5 overflow-y-auto border-border border-r p-4 lg:flex">
        <button
          type="button"
          onClick={() =>
            requestCreate({
              start: atMinutes(cursor, Math.max(workingHours.start, 10) * 60),
              end: atMinutes(cursor, Math.max(workingHours.start, 10) * 60 + 60),
              allDay: false,
              calendarId: defaultCalendarId,
            })
          }
          className="flex h-10 items-center justify-center gap-2 rounded-xl bg-primary font-medium text-primary-foreground text-sm transition-opacity hover:opacity-90"
        >
          <Plus className="size-4" aria-hidden />
          {t.newEvent}
        </button>
        <div>
          <div className="flex items-center justify-between">
            <p className="font-medium text-sm">
              {new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(cursor)}
            </p>
            <div className="flex">
              <button
                type="button"
                aria-label={t.previous}
                onClick={() => setCursor((c) => new Date(c.getFullYear(), c.getMonth() - 1, 1))}
                className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <ChevronLeft className="size-4" aria-hidden />
              </button>
              <button
                type="button"
                aria-label={t.next}
                onClick={() => setCursor((c) => new Date(c.getFullYear(), c.getMonth() + 1, 1))}
                className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <ChevronRight className="size-4" aria-hidden />
              </button>
            </div>
          </div>
          <div className="mt-2 grid grid-cols-7 gap-y-0.5 text-center text-[11px]">
            {miniDays.slice(0, 7).map((d) => (
              <span key={`h-${dayKey(d)}`} className="py-1 text-muted-foreground">
                {new Intl.DateTimeFormat(locale, { weekday: "narrow" }).format(d)}
              </span>
            ))}
            {miniDays.map((d) => {
              const selectedDay = sameDay(d, cursor);
              return (
                <button
                  key={dayKey(d)}
                  type="button"
                  aria-label={new Intl.DateTimeFormat(locale, { dateStyle: "full" }).format(d)}
                  aria-current={sameDay(d, today) ? "date" : undefined}
                  onClick={() => setCursor(startOfDay(d))}
                  className={cn(
                    "relative mx-auto flex size-7 items-center justify-center rounded-full tabular-nums transition-colors",
                    d.getMonth() !== cursor.getMonth() && "text-muted-foreground/60",
                    selectedDay ? "text-primary-foreground" : "hover:bg-muted",
                    sameDay(d, today) && !selectedDay && "font-semibold text-primary",
                  )}
                >
                  {selectedDay && (
                    <motion.span
                      layoutId={`${uid}-mini`}
                      transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
                      className="absolute inset-0 rounded-full bg-primary"
                    />
                  )}
                  <span className="relative">{d.getDate()}</span>
                  {busyDays.has(dayKey(d)) && !selectedDay && (
                    <span className="absolute bottom-0.5 size-1 rounded-full bg-muted-foreground/60" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <p className="mb-2 font-medium text-muted-foreground text-xs uppercase tracking-wide">{t.calendars}</p>
          <ul className="space-y-0.5">
            {nonPeople.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  aria-pressed={!hidden.has(c.id)}
                  onClick={() => toggleCalendar(c.id)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-muted"
                >
                  <span
                    className="flex size-4 items-center justify-center rounded border-2"
                    style={{ borderColor: colorOf(c), backgroundColor: hidden.has(c.id) ? "transparent" : colorOf(c) }}
                  >
                    {!hidden.has(c.id) && <Check className="size-3 text-white" aria-hidden />}
                  </span>
                  <span className="truncate">{c.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        {people.length > 0 && (
          <div>
            <p className="mb-2 font-medium text-muted-foreground text-xs uppercase tracking-wide">{t.people}</p>
            <ul className="space-y-0.5">
              {people.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    aria-pressed={!hidden.has(p.id)}
                    onClick={() => toggleCalendar(p.id)}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm transition-opacity hover:bg-muted",
                      hidden.has(p.id) && "opacity-50",
                    )}
                  >
                    <span className="relative">
                      <Avatar name={p.name} src={p.avatar} color={colorOf(p)} />
                      <span
                        className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full ring-2 ring-card"
                        style={{ backgroundColor: colorOf(p) }}
                      />
                    </span>
                    <span className="min-w-0 flex-1 truncate">{p.name}</span>
                    {!hidden.has(p.id) && <Check className="size-3.5 text-muted-foreground" aria-hidden />}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center gap-2 border-border border-b p-3">
          <button
            type="button"
            onClick={() => {
              setCursor(today);
              select(null);
            }}
            className="h-8 rounded-lg border border-border px-3 font-medium text-sm hover:bg-muted"
          >
            {t.today}
          </button>
          <div className="flex">
            <button
              type="button"
              aria-label={t.previous}
              onClick={() => shift(-1)}
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <ChevronLeft className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              aria-label={t.next}
              onClick={() => shift(1)}
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <ChevronRight className="size-4" aria-hidden />
            </button>
          </div>
          <h2 className="min-w-0 flex-1 truncate font-semibold text-base" aria-live="polite">
            {title}
          </h2>
          <label className="relative hidden md:block">
            <span className="sr-only">{t.search}</span>
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.search}
              className="h-8 w-44 rounded-lg border border-border bg-background pr-2 pl-8 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </label>
          <div className="inline-flex rounded-lg bg-muted p-0.5 text-xs">
            {(["day", "week", "month", "agenda", ...(people.length ? (["team"] as const) : [])] as CalendarView[]).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => {
                  setView(v);
                  select(null);
                }}
                className={cn(
                  "relative rounded-md px-2.5 py-1 font-medium transition-colors",
                  view === v ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {view === v && (
                  <motion.span
                    layoutId={`${uid}-view`}
                    transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
                    className="absolute inset-0 rounded-md bg-card shadow-sm"
                  />
                )}
                <span className="relative">{t.views[v]}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-label={t.newEvent}
            onClick={() =>
              requestCreate({
                start: atMinutes(cursor, Math.max(workingHours.start, 10) * 60),
                end: atMinutes(cursor, Math.max(workingHours.start, 10) * 60 + 60),
                allDay: false,
                calendarId: defaultCalendarId,
              })
            }
            className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground lg:hidden"
          >
            <Plus className="size-4" aria-hidden />
          </button>
        </header>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={effectiveView}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15, ease: EASE_OUT }}
            className="flex min-h-0 flex-1 flex-col"
          >
            {effectiveView === "month"
              ? monthGrid
              : effectiveView === "agenda"
                ? agenda
                : columns.length > 0
                  ? timeGrid
                  : (
                    <p className="flex flex-1 items-center justify-center text-muted-foreground text-sm">
                      <Users className="mr-2 size-4" aria-hidden />
                      {t.people}
                    </p>
                  )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Details popover */}
      <AnimatePresence>
        {selectedEvent && popoverPos && !drag && (
          <motion.div
            ref={popoverRef}
            key="popover"
            role="dialog"
            aria-label={selectedEvent.title || t.untitled}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, transition: { duration: 0.12 } }}
            transition={SPRING_PANEL}
            style={{ left: popoverPos.left, top: popoverPos.top, width: popoverWidth }}
            className="absolute z-40 rounded-2xl border border-border bg-popover p-4 text-popover-foreground shadow-xl"
          >
            {renderEventDetails ? (
              renderEventDetails(selectedEvent, () => select(null))
            ) : (
              <EventDetails
                event={selectedEvent}
                source={calendarMap.get(selectedEvent.calendarId)}
                labels={t}
                locale={locale}
                fmtTime={fmtTime}
                canDelete={deletable(selectedEvent)}
                onClose={() => select(null)}
                onEdit={() => {
                  setDraft({ event: selectedEvent, isNew: false });
                  select(null);
                }}
                onDuplicate={() => {
                  const copy: CalendarEvent = { ...selectedEvent, id: newId(), title: `${selectedEvent.title} (copy)` };
                  createEvent(copy);
                  select(null);
                }}
                onDelete={() => deleteEvent(selectedEvent)}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Editor */}
      <AnimatePresence>
        {draft && (
          <EventEditor
            key={draft.event.id}
            draft={draft}
            calendars={calendars}
            directory={directory}
            events={events}
            labels={t}
            fmtTime={fmtTime}
            reduce={Boolean(reduce)}
            canDelete={!draft.isNew && deletable(draft.event)}
            onCancel={() => setDraft(null)}
            onDelete={() => deleteEvent(draft.event)}
            onSave={(event) => {
              setDraft(null);
              if (draft.isNew) {
                createEvent(event);
                setCursor(startOfDay(event.start));
              } else updateEvent(event, t.updated);
            }}
          />
        )}
      </AnimatePresence>

      {/* Toast */}
      <div aria-live="polite" className="pointer-events-none absolute inset-x-0 bottom-4 z-50 flex justify-center">
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8, transition: { duration: 0.15 } }}
              transition={SPRING_PANEL}
              className="pointer-events-auto flex items-center gap-3 rounded-full bg-foreground py-2 pr-2 pl-4 text-background text-sm shadow-lg"
            >
              {toast.message}
              {toast.undoable && (
                <button
                  type="button"
                  onClick={undo}
                  className="inline-flex items-center gap-1 rounded-full bg-background/15 px-3 py-1 font-medium hover:bg-background/25"
                >
                  <Undo2 className="size-3.5" aria-hidden />
                  {t.undo}
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

// ─── Details ─────────────────────────────────────────────────────────────────

function EventDetails({
  event,
  source,
  labels: t,
  locale,
  fmtTime,
  canDelete,
  onClose,
  onEdit,
  onDuplicate,
  onDelete,
}: {
  event: CalendarEvent;
  source: CalendarSource | undefined;
  labels: CalendarLabels;
  locale: string;
  fmtTime: (d: Date) => string;
  canDelete: boolean;
  onClose: () => void;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const color = colorOf(source);
  const dateText = new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric" }).format(event.start);
  const iconBtn = "rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground";
  return (
    <div>
      <div className="flex items-center justify-end gap-0.5">
        <button type="button" aria-label={t.edit} onClick={onEdit} className={iconBtn}>
          <Pencil className="size-4" aria-hidden />
        </button>
        <button type="button" aria-label={t.duplicate} onClick={onDuplicate} className={iconBtn}>
          <Copy className="size-4" aria-hidden />
        </button>
        {canDelete && (
          <button type="button" aria-label={t.delete} onClick={onDelete} className={cn(iconBtn, "hover:text-rose-600 dark:hover:text-rose-400")}>
            <Trash2 className="size-4" aria-hidden />
          </button>
        )}
        <button type="button" aria-label={t.close} onClick={onClose} className={iconBtn}>
          <X className="size-4" aria-hidden />
        </button>
      </div>
      <div className="mt-1 flex items-start gap-3">
        <span className="mt-1.5 size-3 shrink-0 rounded" style={{ backgroundColor: color }} />
        <div className="min-w-0">
          <h3 className="font-semibold text-base leading-snug">{event.title || t.untitled}</h3>
          <p className="mt-0.5 text-muted-foreground text-sm">
            {dateText}
            {event.allDay ? ` · ${t.allDay}` : ` · ${fmtTime(event.start)} – ${fmtTime(event.end)}`}
          </p>
        </div>
      </div>
      <ul className="mt-3 space-y-2 text-sm">
        {source && (
          <li className="flex items-center gap-3 text-muted-foreground">
            <CalendarDays className="size-4 shrink-0" aria-hidden />
            {source.name}
          </li>
        )}
        {event.location && (
          <li className="flex items-center gap-3 text-muted-foreground">
            <MapPin className="size-4 shrink-0" aria-hidden />
            <span className="truncate">{event.location}</span>
          </li>
        )}
        {event.description && <li className="pl-7 text-muted-foreground">{event.description}</li>}
      </ul>
      {event.meetingUrl && (
        <a
          href={event.meetingUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-3 flex h-9 items-center justify-center gap-2 rounded-xl bg-primary font-medium text-primary-foreground text-sm"
        >
          <Video className="size-4" aria-hidden />
          {t.join}
        </a>
      )}
      {event.attendees && event.attendees.length > 0 && (
        <div className="mt-3 border-border border-t pt-3">
          <p className="mb-2 text-muted-foreground text-xs">
            {t.guests} · {event.attendees.length}
          </p>
          <ul className="space-y-1.5">
            {event.attendees.map((a) => {
              const rsvp = a.rsvp ?? "pending";
              return (
                <li key={a.id ?? a.name} className="flex items-center gap-2 text-sm">
                  <Avatar name={a.name} src={a.avatar} />
                  <span className="min-w-0 flex-1 truncate">{a.name}</span>
                  <span
                    className={cn(
                      "text-xs",
                      rsvp === "accepted" && "text-emerald-600 dark:text-emerald-400",
                      rsvp === "declined" && "text-rose-600 dark:text-rose-400",
                      (rsvp === "pending" || rsvp === "tentative") && "text-muted-foreground",
                    )}
                  >
                    {t.rsvp[rsvp]}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

// ─── Editor ──────────────────────────────────────────────────────────────────

function EventEditor({
  draft,
  calendars,
  directory,
  events,
  labels: t,
  fmtTime,
  reduce,
  canDelete,
  onCancel,
  onDelete,
  onSave,
}: {
  draft: Draft;
  calendars: CalendarSource[];
  directory: CalendarAttendee[];
  events: CalendarEvent[];
  labels: CalendarLabels;
  fmtTime: (d: Date) => string;
  reduce: boolean;
  canDelete: boolean;
  onCancel: () => void;
  onDelete: () => void;
  onSave: (event: CalendarEvent) => void;
}) {
  const formId = useId();
  const [title, setTitle] = useState(draft.event.title);
  const [date, setDate] = useState(dayKey(draft.event.start));
  const [startTime, setStartTime] = useState(toTimeInput(draft.event.start));
  const [endTime, setEndTime] = useState(toTimeInput(draft.event.end));
  const [allDay, setAllDay] = useState(Boolean(draft.event.allDay));
  const [calendarId, setCalendarId] = useState(draft.event.calendarId);
  const [location, setLocation] = useState(draft.event.location ?? "");
  const [meetingUrl, setMeetingUrl] = useState(draft.event.meetingUrl ?? "");
  const [description, setDescription] = useState(draft.event.description ?? "");
  const [guests, setGuests] = useState<CalendarAttendee[]>(draft.event.attendees ?? []);
  const [guestQuery, setGuestQuery] = useState("");
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  const day = parseDayKey(date);
  const allDaySpan = Math.max(
    1,
    Math.round((startOfDay(draft.event.end).getTime() - startOfDay(draft.event.start).getTime()) / 86_400_000),
  );
  const start = allDay ? startOfDay(day) : fromTimeInput(day, startTime);
  let end = allDay ? addDays(startOfDay(day), draft.event.allDay ? allDaySpan : 1) : fromTimeInput(day, endTime);
  if (!allDay && end <= start) end = new Date(start.getTime() + 30 * 60_000);

  const isBusy = (person: CalendarAttendee) =>
    events.some(
      (e) =>
        e.id !== draft.event.id &&
        !e.allDay &&
        overlaps(e, start, end) &&
        ((person.id && e.calendarId === person.id) ||
          (e.attendees ?? []).some((a) => (person.id ? a.id === person.id : a.name === person.name) && a.rsvp !== "declined")),
    );

  const isGuest = (person: CalendarAttendee) =>
    guests.some((g) => (person.id ? g.id === person.id : g.name === person.name));

  const candidates = directory.filter(
    (p) => p.id !== calendarId && p.name.toLowerCase().includes(guestQuery.trim().toLowerCase()),
  );

  function submit(event: FormEvent) {
    event.preventDefault();
    onSave({
      ...draft.event,
      title: title.trim(),
      start,
      end,
      allDay,
      calendarId,
      location: location.trim() || undefined,
      meetingUrl: meetingUrl.trim() || undefined,
      description: description.trim() || undefined,
      attendees: guests.length ? guests : undefined,
    });
  }

  const field =
    "h-9 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition-shadow focus:ring-2 focus:ring-ring";

  return (
    <motion.div
      key="editor-layer"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      className="absolute inset-0 z-50 flex items-center justify-center bg-background/70 p-4 backdrop-blur-[2px]"
    >
      <button type="button" aria-label={t.cancel} tabIndex={-1} onClick={onCancel} className="absolute inset-0 cursor-default" />
      <motion.form
        id={formId}
        role="dialog"
        aria-modal="true"
        aria-label={draft.isNew ? t.newEventTitle : t.editEvent}
        onSubmit={submit}
        initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 4, transition: { duration: 0.15 } }}
        transition={SPRING_PANEL}
        className="relative flex max-h-full w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
      >
        <div className="flex items-center justify-between border-border border-b px-5 py-3">
          <p className="font-semibold text-sm">{draft.isNew ? t.newEventTitle : t.editEvent}</p>
          <button
            type="button"
            aria-label={t.close}
            onClick={onCancel}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
          <input
            ref={titleRef}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t.titlePlaceholder}
            aria-label={t.titlePlaceholder}
            className="w-full border-0 border-border border-b bg-transparent pb-2 font-semibold text-lg outline-none placeholder:text-muted-foreground/70 focus:border-primary"
          />
          <div className="grid grid-cols-[1fr_auto_auto] items-end gap-2">
            <label className="text-xs">
              <span className="text-muted-foreground">{t.date}</span>
              <input type="date" required value={date} onChange={(e) => e.target.value && setDate(e.target.value)} className={cn(field, "mt-1")} />
            </label>
            {!allDay && (
              <>
                <label className="text-xs">
                  <span className="text-muted-foreground">{t.start}</span>
                  <input type="time" step={900} value={startTime} onChange={(e) => setStartTime(e.target.value)} className={cn(field, "mt-1 w-28")} />
                </label>
                <label className="text-xs">
                  <span className="text-muted-foreground">{t.end}</span>
                  <input type="time" step={900} value={endTime} onChange={(e) => setEndTime(e.target.value)} className={cn(field, "mt-1 w-28")} />
                </label>
              </>
            )}
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={allDay} onChange={(e) => setAllDay(e.target.checked)} className="size-4 accent-primary" />
            {t.allDay}
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs">
              <span className="text-muted-foreground">{t.calendar}</span>
              <select value={calendarId} onChange={(e) => setCalendarId(e.target.value)} className={cn(field, "mt-1")}>
                {calendars.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs">
              <span className="text-muted-foreground">{t.location}</span>
              <input value={location} onChange={(e) => setLocation(e.target.value)} className={cn(field, "mt-1")} />
            </label>
          </div>
          <label className="block text-xs">
            <span className="text-muted-foreground">{t.meetingUrl}</span>
            <input type="url" value={meetingUrl} onChange={(e) => setMeetingUrl(e.target.value)} placeholder="https://" className={cn(field, "mt-1")} />
          </label>
          <label className="block text-xs">
            <span className="text-muted-foreground">{t.description}</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className={cn(field, "mt-1 h-auto resize-none py-2")}
            />
          </label>
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-muted-foreground text-xs">
                {t.guests}
                {!allDay && (
                  <span className="ml-1.5 tabular-nums">
                    · {fmtTime(start)} – {fmtTime(end)}
                  </span>
                )}
              </p>
              <label className="relative">
                <span className="sr-only">{t.findGuests}</span>
                <Search className="pointer-events-none absolute top-1/2 left-2 size-3 -translate-y-1/2 text-muted-foreground" aria-hidden />
                <input
                  type="search"
                  value={guestQuery}
                  onChange={(e) => setGuestQuery(e.target.value)}
                  placeholder={t.findGuests}
                  className="h-7 w-36 rounded-md border border-border bg-background pr-2 pl-6 text-xs outline-none focus:ring-2 focus:ring-ring"
                />
              </label>
            </div>
            <ul className="mt-2 max-h-44 space-y-0.5 overflow-y-auto">
              {candidates.map((person) => {
                const busy = !allDay && isBusy(person);
                const invited = isGuest(person);
                return (
                  <li key={person.id ?? person.name}>
                    <button
                      type="button"
                      aria-pressed={invited}
                      onClick={() =>
                        setGuests((prev) =>
                          invited
                            ? prev.filter((g) => (person.id ? g.id !== person.id : g.name !== person.name))
                            : [...prev, { id: person.id, name: person.name, avatar: person.avatar, rsvp: "pending" }],
                        )
                      }
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm transition-colors hover:bg-muted",
                        invited && "bg-muted",
                      )}
                    >
                      <Avatar name={person.name} src={person.avatar} />
                      <span className="min-w-0 flex-1 truncate">{person.name}</span>
                      {!allDay && (
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium text-[11px]",
                            busy
                              ? "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                              : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
                          )}
                        >
                          <Clock className="size-3" aria-hidden />
                          {busy ? t.busy : t.free}
                        </span>
                      )}
                      <span
                        className={cn(
                          "flex size-4 items-center justify-center rounded border",
                          invited ? "border-primary bg-primary text-primary-foreground" : "border-border",
                        )}
                      >
                        {invited && <Check className="size-3" aria-hidden />}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        <div className="flex items-center gap-2 border-border border-t px-5 py-3">
          {canDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 font-medium text-rose-600 text-sm hover:bg-rose-500/10 dark:text-rose-400"
            >
              <Trash2 className="size-4" aria-hidden />
              {t.delete}
            </button>
          )}
          <span className="flex-1" />
          <button type="button" onClick={onCancel} className="h-9 rounded-lg px-3 font-medium text-sm hover:bg-muted">
            {t.cancel}
          </button>
          <button type="submit" className="h-9 rounded-lg bg-primary px-4 font-medium text-primary-foreground text-sm hover:opacity-90">
            {draft.isNew ? t.create : t.save}
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}
