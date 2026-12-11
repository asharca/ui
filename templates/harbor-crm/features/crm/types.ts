export type StageId = "lead" | "qualified" | "proposal" | "negotiation" | "won";

export type Stage = {
  id: StageId;
  label: string;
  /** Win probability used for the weighted forecast. */
  probability: number;
  /** Stage accent used by board columns, funnels and steppers. */
  color: string;
};

export type Rep = {
  id: string;
  name: string;
  email: string;
  role: string;
  /** Quarterly quota in dollars. */
  quota: number;
  color: string;
};

export type Company = {
  id: string;
  name: string;
  domain: string;
  industry: string;
  /** Current annual recurring revenue the account pays you. */
  arr: number;
  employees: number;
  location: string;
  ownerId: string;
  color: string;
  tier: "Enterprise" | "Mid-market" | "Startup";
};

export type ContactStatus = "champion" | "engaged" | "new" | "cold";

export type Contact = {
  id: string;
  name: string;
  role: string;
  companyId: string;
  email: string;
  phone: string;
  location: string;
  /** Days since the last logged email, call or meeting. */
  lastTouchDays: number;
  ownerId: string;
  status: ContactStatus;
};

export type LineItem = {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
};

export type Note = {
  id: string;
  body: string;
  authorId: string;
  /** Minutes since the note was written. */
  minutesAgo: number;
};

export type ActivityKind = "email" | "call" | "meeting" | "stage" | "note" | "task";

export type Activity = {
  id: string;
  kind: ActivityKind;
  text: string;
  actorId: string;
  dealId?: string;
  minutesAgo: number;
};

export type Deal = {
  id: string;
  name: string;
  companyId: string;
  contactId: string;
  ownerId: string;
  value: number;
  stage: StageId;
  /** Days until the expected close date; negative means overdue. */
  closeInDays: number;
  lastTouchDays: number;
  /** The buyer-side sponsor is actively engaged. */
  championEngaged: boolean;
  nextStep: string;
  competitor?: string;
  source: "Inbound" | "Outbound" | "Referral" | "Partner" | "Expansion";
  lineItems: LineItem[];
  notes: Note[];
};

export type TaskKind = "call" | "email" | "meeting" | "todo";
export type TaskDue = "today" | "tomorrow" | "week";

export type Task = {
  id: string;
  title: string;
  kind: TaskKind;
  due: TaskDue;
  priority: "high" | "medium" | "low";
  dealId?: string;
  done: boolean;
  /** Tasks proposed by Harbor carry a reason the rep confirmed. */
  suggestedBy?: "harbor";
};

export type ThreadMessage = {
  id: string;
  from: "them" | "me";
  authorName: string;
  body: string;
  time: string;
};

export type Thread = {
  id: string;
  subject: string;
  contactId: string;
  dealId?: string;
  day: "Today" | "Yesterday" | "Earlier this week";
  unread: boolean;
  /** One-line intent Harbor detected in the latest inbound message. */
  intent: string;
  sentiment: "positive" | "neutral" | "concerned";
  messages: ThreadMessage[];
};

export type MonthRevenue = {
  month: string;
  won: number;
  target: number;
};

export type CrmData = {
  deals: Deal[];
  tasks: Task[];
  threads: Thread[];
  activities: Activity[];
};
