// Every piece of copy, every bot and every number on the site lives here.
// Edit this file to rebrand Orbit; components only read from it.

export const site = {
  name: "Orbit",
  tagline: "AI teammates that sign in to your tools and finish the work.",
  announcement: { label: "Orbit 2.0 is here", cta: "See what bots can do now", href: "/bots/" },
  salesEmail: "sales@orbit.example",
  version: "2.0.0",
};

export const nav = [
  { href: "/bots/", label: "Bots" },
  { href: "/pricing/", label: "Pricing" },
  { href: "/security/", label: "Security" },
  { href: "/download/", label: "Download" },
] as const;

export type Role = "Sales" | "Marketing" | "Support" | "Product" | "Finance" | "Ops";
export const roles: readonly Role[] = ["Sales", "Marketing", "Support", "Finance", "Product", "Ops"];
export const directoryFilters: readonly ("All" | Role)[] = ["All", "Sales", "Marketing", "Support", "Product", "Finance", "Ops"];

export type Tool = { name: string; color: string; mark: string };

/** Connected apps. `mark` is the monogram drawn on the tile; no third-party logos ship. */
export const tools = {
  gmail: { name: "Gmail", color: "#ea4335", mark: "M" },
  slack: { name: "Slack", color: "#a855f7", mark: "#" },
  hubspot: { name: "HubSpot", color: "#ff7a59", mark: "H" },
  linkedin: { name: "LinkedIn", color: "#0a66c2", mark: "in" },
  calendar: { name: "Calendar", color: "#3b82f6", mark: "31" },
  notion: { name: "Notion", color: "#e4e4e7", mark: "N" },
  figma: { name: "Figma", color: "#f24e1e", mark: "F" },
  webflow: { name: "Webflow", color: "#4353ff", mark: "W" },
  zendesk: { name: "Zendesk", color: "#17494d", mark: "Z" },
  stripe: { name: "Stripe", color: "#635bff", mark: "S" },
  shopify: { name: "Shopify", color: "#5e8e3e", mark: "S" },
  amplitude: { name: "Amplitude", color: "#1e61f0", mark: "A" },
  bigquery: { name: "BigQuery", color: "#4285f4", mark: "BQ" },
  sheets: { name: "Sheets", color: "#0f9d58", mark: "▦" },
  linear: { name: "Linear", color: "#5e6ad2", mark: "L" },
  workspace: { name: "Workspace", color: "#fbbc04", mark: "G" },
  okta: { name: "Okta", color: "#007dc1", mark: "O" },
  quickbooks: { name: "QuickBooks", color: "#2ca01c", mark: "qb" },
  ramp: { name: "Ramp", color: "#d4f34a", mark: "R" },
  navan: { name: "Navan", color: "#0ea5e9", mark: "N" },
  expensify: { name: "Expensify", color: "#03d47c", mark: "E" },
} satisfies Record<string, Tool>;

export type ToolId = keyof typeof tools;

export type ChatStep =
  | { kind: "user"; text: string }
  | { kind: "bot"; text: string }
  | { kind: "tool"; tool: ToolId; action: string }
  | { kind: "task"; title: string; detail: string; stats: { label: string; value: string }[] };

export type PermissionLevel = "write" | "read" | "approval" | "blocked";

export type Bot = {
  slug: string;
  name: string;
  role: Role;
  /** Mascot body color. */
  color: string;
  tagline: string;
  summary: string;
  capabilities: string[];
  tools: ToolId[];
  day: { time: string; title: string; detail: string }[];
  rules: string[];
  report: { title: string; lines: { label: string; value: string }[]; note: string };
  status: string[];
  preview: string;
  thread: ChatStep[];
  samples: { prompt: string; reply: ChatStep[] }[];
  permissions: { tool: ToolId; level: PermissionLevel; scope: string }[];
};

export const bots: Bot[] = [
  {
    slug: "outbound",
    name: "Outbound",
    role: "Sales",
    color: "#a78bfa",
    tagline: "Books qualified meetings while you sleep.",
    summary:
      "Researches every account on your list, writes first touches that sound like your best rep, works the replies, and keeps the CRM honest.",
    capabilities: ["Account research", "Personal first touches", "Reply handling", "CRM hygiene"],
    tools: ["hubspot", "gmail", "linkedin", "calendar", "slack"],
    day: [
      { time: "07:30", title: "Researches 40 new accounts", detail: "Reads funding news, job posts and product pages, then scores fit against your ICP." },
      { time: "09:00", title: "Sends first touches", detail: "One email per contact, written from what it found. Nothing templated goes out." },
      { time: "11:30", title: "Works the replies", detail: "Answers questions, handles timing objections and books time on your calendar." },
      { time: "15:00", title: "Cleans up HubSpot", detail: "Logs every touch, merges duplicates and moves stale deals to the right stage." },
      { time: "17:30", title: "Leaves a pipeline report", detail: "Meetings booked, replies worth your time, and the accounts it skipped and why." },
    ],
    rules: [
      "Never emails the same person twice in five days",
      "Hands any warm reply to an AE within 10 minutes",
      "Quotes only approved case studies and numbers",
      "Stops every sequence the moment someone unsubscribes",
    ],
    report: {
      title: "Pipeline report",
      lines: [
        { label: "Accounts researched", value: "38" },
        { label: "Replies", value: "12" },
        { label: "Meetings booked", value: "4" },
        { label: "Pipeline added", value: "$86k" },
      ],
      note: "Acme asked for SOC 2 docs. I sent the trust page and held the call for Tuesday.",
    },
    status: ["Reading Acme's funding news", "Writing a first touch", "Booking Tuesday 2 PM"],
    preview: "Booked a call with Acme for Tue",
    thread: [
      { kind: "user", text: "Find 20 fintech teams hiring RevOps and start a sequence." },
      { kind: "tool", tool: "linkedin", action: "Scanning 312 job posts" },
      { kind: "tool", tool: "hubspot", action: "Checking for existing contacts" },
      { kind: "bot", text: "Found 23 teams. 3 are already customers, so I skipped them. First touches go out at 9:05 AM in each contact's time zone." },
      { kind: "task", title: "Sequence started", detail: "20 accounts · 41 contacts", stats: [{ label: "Accounts", value: "20" }, { label: "Contacts", value: "41" }, { label: "Sends", value: "9:05 AM" }] },
    ],
    samples: [
      {
        prompt: "Who replied overnight?",
        reply: [
          { kind: "tool", tool: "gmail", action: "Reading 12 replies" },
          { kind: "bot", text: "12 replies. 4 want a call and I booked them, 5 asked to reconnect next quarter, and 3 were out of office. Acme is the hottest: their VP asked for SOC 2 docs." },
        ],
      },
      {
        prompt: "Prep me for the Acme call",
        reply: [
          { kind: "tool", tool: "hubspot", action: "Pulling Acme history" },
          { kind: "bot", text: "Acme raised a $40M Series B in March and is hiring 6 RevOps roles. They use a homegrown CRM sync that breaks weekly. Lead with the HubSpot two-way sync story." },
          { kind: "task", title: "Call brief ready", detail: "Shared in #deals-acme", stats: [{ label: "Pages", value: "1" }, { label: "Stakeholders", value: "3" }] },
        ],
      },
    ],
    permissions: [
      { tool: "hubspot", level: "write", scope: "Contacts, deals, notes" },
      { tool: "gmail", level: "write", scope: "Sends from sales@ only" },
      { tool: "calendar", level: "write", scope: "Books on AE calendars" },
      { tool: "stripe", level: "blocked", scope: "No billing access" },
    ],
  },
  {
    slug: "launch",
    name: "Launch Bot",
    role: "Marketing",
    color: "#34d399",
    tagline: "Ships the post, the changelog and the thread.",
    summary:
      "Turns a launch brief into a blog post, changelog, social thread and email, pulls the visuals from Figma, and publishes on schedule.",
    capabilities: ["Launch posts", "Changelogs", "Social threads", "Asset exports"],
    tools: ["notion", "figma", "webflow", "slack", "gmail"],
    day: [
      { time: "08:00", title: "Reads what shipped", detail: "Scans merged PRs and release notes to find what is worth announcing." },
      { time: "09:30", title: "Drafts the changelog", detail: "Writes entries in your voice, with before and after screenshots." },
      { time: "12:00", title: "Exports launch visuals", detail: "Pulls frames from Figma at every size each channel needs." },
      { time: "14:00", title: "Schedules the posts", detail: "Blog, social and email, staggered for each audience's time zone." },
      { time: "18:00", title: "Reports what landed", detail: "Clicks, signups and replies per channel, with the best performing line." },
    ],
    rules: [
      "Publishes only after a human approves the final draft",
      "Uses the brand voice guide in Notion, every time",
      "Never posts on Fridays after 3 PM",
      "Credits every teammate who shipped the feature",
    ],
    report: {
      title: "Launch recap",
      lines: [
        { label: "Posts published", value: "4" },
        { label: "Signups from launch", value: "312" },
        { label: "Best channel", value: "Email" },
        { label: "Open rate", value: "48%" },
      ],
      note: "The bot demo GIF drove 3x the clicks of the static image. I swapped it into the email resend.",
    },
    status: ["Reading the launch brief", "Exporting images from Figma", "Scheduling the post"],
    preview: "Launch post is live",
    thread: [
      { kind: "user", text: "Ship the 2.0 launch post and tell the team when it's live." },
      { kind: "tool", tool: "notion", action: "Reading launch brief" },
      { kind: "tool", tool: "figma", action: "Exporting 3 hero images" },
      { kind: "bot", text: "Draft is ready. I tightened the headline, added the three new bot demos, and scheduled it for 9:00 AM PT next to the changelog." },
      { kind: "tool", tool: "webflow", action: "Publishing /blog/orbit-2" },
      { kind: "task", title: "Launch post is live", detail: "Shared in #launch", stats: [{ label: "Images", value: "3" }, { label: "Channels", value: "4" }, { label: "Live at", value: "9:00 AM" }] },
    ],
    samples: [
      {
        prompt: "Write this week's changelog",
        reply: [
          { kind: "tool", tool: "notion", action: "Reading 14 release notes" },
          { kind: "bot", text: "Seven entries this week. I led with call notes since it touches every plan, grouped the five fixes at the bottom, and added a GIF for the new sidebar." },
          { kind: "task", title: "Changelog drafted", detail: "Waiting for your review", stats: [{ label: "Entries", value: "7" }, { label: "Visuals", value: "2" }] },
        ],
      },
      {
        prompt: "How did the launch do?",
        reply: [
          { kind: "tool", tool: "webflow", action: "Reading page analytics" },
          { kind: "bot", text: "312 signups in 24 hours, 2.4x our last launch. Email drove 41% of them. The social thread underperformed, so I drafted a shorter version for tomorrow." },
        ],
      },
    ],
    permissions: [
      { tool: "webflow", level: "approval", scope: "Publishes after sign-off" },
      { tool: "figma", level: "read", scope: "Exports frames only" },
      { tool: "notion", level: "write", scope: "Marketing workspace" },
      { tool: "hubspot", level: "blocked", scope: "No CRM access" },
    ],
  },
  {
    slug: "support",
    name: "Support",
    role: "Support",
    color: "#60a5fa",
    tagline: "Clears the queue before your team logs on.",
    summary:
      "Answers tickets from your help center and order history, issues refunds inside your limits, and escalates the hard ones with full context.",
    capabilities: ["Ticket triage", "Order lookups", "Refunds within limits", "Escalations with context"],
    tools: ["zendesk", "stripe", "shopify", "slack", "notion"],
    day: [
      { time: "06:00", title: "Triages the overnight queue", detail: "Tags, prioritizes and merges duplicates across every channel." },
      { time: "07:00", title: "Answers what it can", detail: "Order status, returns and how-tos, cited from your help center." },
      { time: "10:00", title: "Handles refunds", detail: "Issues refunds under your limit and queues the rest for approval." },
      { time: "13:00", title: "Escalates with context", detail: "Hands tricky tickets to a human with a summary and suggested reply." },
      { time: "17:00", title: "Updates the help center", detail: "Drafts articles for the questions it answered most this week." },
    ],
    rules: [
      "Refunds over $50 always wait for a human",
      "Never promises a ship date it cannot see",
      "Escalates any angry customer on the second message",
      "Writes like a person, signs as Support",
    ],
    report: {
      title: "Morning queue",
      lines: [
        { label: "Tickets resolved", value: "58" },
        { label: "First response", value: "1m 40s" },
        { label: "CSAT", value: "96%" },
        { label: "Needs you", value: "1" },
      ],
      note: "One refund for $84.00 is over your limit. Everything else is answered.",
    },
    status: ["Triaging 64 tickets", "Checking order #4821", "Drafting a reply"],
    preview: "Refund needs your approval",
    thread: [
      { kind: "user", text: "Clear the overnight queue. Flag anything over $50." },
      { kind: "tool", tool: "zendesk", action: "Triaging 64 tickets" },
      { kind: "tool", tool: "stripe", action: "Checking order #4821" },
      { kind: "bot", text: "Resolved 58 tickets and drafted replies for 5 more. One refund for $84.00 is over your limit, so I left it for you to approve." },
      { kind: "task", title: "Overnight queue cleared", detail: "Average reply in 1m 40s", stats: [{ label: "Resolved", value: "58" }, { label: "Drafted", value: "5" }, { label: "Needs you", value: "1" }] },
    ],
    samples: [
      {
        prompt: "Where is order #4821?",
        reply: [
          { kind: "tool", tool: "shopify", action: "Looking up #4821" },
          { kind: "bot", text: "It shipped Monday and the carrier marked it damaged in transit yesterday. Jamie asked for a refund of $84.00, which is over your $50 limit." },
          { kind: "task", title: "Refund queued for approval", detail: "Jamie Chen · $84.00", stats: [{ label: "Order", value: "#4821" }, { label: "Amount", value: "$84" }] },
        ],
      },
      {
        prompt: "What are people asking about most?",
        reply: [
          { kind: "tool", tool: "zendesk", action: "Clustering 410 tickets" },
          { kind: "bot", text: "Shipping times to Canada, 22% of tickets this week. Our help center article still says 3 to 5 days, but the carrier is running 7. I drafted an update." },
        ],
      },
    ],
    permissions: [
      { tool: "zendesk", level: "write", scope: "Replies, tags, macros" },
      { tool: "stripe", level: "approval", scope: "Refunds over $50" },
      { tool: "shopify", level: "read", scope: "Orders and shipping" },
      { tool: "quickbooks", level: "blocked", scope: "No ledger access" },
    ],
  },
  {
    slug: "growth",
    name: "Growth Data",
    role: "Product",
    color: "#ff7f6e",
    tagline: "Answers the why behind every chart.",
    summary:
      "Queries your product analytics and warehouse in plain English, spots what moved and why, and files the fix where your team will see it.",
    capabilities: ["Funnel analysis", "Warehouse queries", "Anomaly alerts", "Weekly metrics deck"],
    tools: ["amplitude", "bigquery", "sheets", "linear", "slack"],
    day: [
      { time: "07:00", title: "Checks overnight metrics", detail: "Compares every core metric to its trailing four-week baseline." },
      { time: "09:00", title: "Posts the daily pulse", detail: "Three numbers and one sentence in #product, nothing more." },
      { time: "11:00", title: "Digs into anomalies", detail: "Segments by platform, plan and cohort until the cause is clear." },
      { time: "14:00", title: "Answers ad hoc questions", detail: "Writes the SQL, shows its work and links the saved chart." },
      { time: "16:30", title: "Files what it found", detail: "Opens Linear issues with the evidence and the likely owner." },
    ],
    rules: [
      "Shows the query behind every number it reports",
      "Flags any metric that moves more than 5% in a day",
      "Never edits production tables",
      "Rounds nothing in the appendix",
    ],
    report: {
      title: "Daily pulse",
      lines: [
        { label: "Trial starts", value: "1,284" },
        { label: "Activation", value: "41%" },
        { label: "Trial to paid", value: "−6.2%" },
        { label: "Issues filed", value: "1" },
      ],
      note: "The dip is mobile only. The plan toggle sits below the fold under 390px. Filed GROW-212.",
    },
    status: ["Querying the trial funnel", "Joining billing events", "Filing GROW-212"],
    preview: "Weekly metrics deck is ready",
    thread: [
      { kind: "user", text: "Why did trial conversions dip last week?" },
      { kind: "tool", tool: "amplitude", action: "Querying trial funnel, 14 days" },
      { kind: "tool", tool: "bigquery", action: "Joining billing events" },
      { kind: "bot", text: "Conversions fell 6.2% on mobile only. The new pricing page hides the plan toggle below the fold on screens under 390px. Desktop is flat." },
      { kind: "tool", tool: "linear", action: "Filing GROW-212" },
      { kind: "task", title: "Root cause found", detail: "Assigned to the web team", stats: [{ label: "Drop", value: "6.2%" }, { label: "Segment", value: "Mobile" }, { label: "Issue", value: "GROW-212" }] },
    ],
    samples: [
      {
        prompt: "Which feature drives retention?",
        reply: [
          { kind: "tool", tool: "amplitude", action: "Comparing 8 week cohorts" },
          { kind: "bot", text: "Teams that record a skill in week one retain at 2.1x the rate of teams that don't. It holds across every plan, so it's worth pushing in onboarding." },
        ],
      },
      {
        prompt: "Build the weekly metrics deck",
        reply: [
          { kind: "tool", tool: "bigquery", action: "Running 12 saved queries" },
          { kind: "tool", tool: "sheets", action: "Updating charts" },
          { kind: "task", title: "Weekly deck ready", detail: "Linked in #leadership", stats: [{ label: "Slides", value: "9" }, { label: "Charts", value: "14" }] },
        ],
      },
    ],
    permissions: [
      { tool: "bigquery", level: "read", scope: "Analytics datasets only" },
      { tool: "amplitude", level: "read", scope: "All projects" },
      { tool: "linear", level: "write", scope: "Creates issues" },
      { tool: "gmail", level: "blocked", scope: "No email access" },
    ],
  },
  {
    slug: "onboarding",
    name: "Onboarding",
    role: "Ops",
    color: "#fbbf24",
    tagline: "Makes day one feel like day thirty.",
    summary:
      "Creates accounts, assigns apps, ships the laptop and books the intros, so every new hire starts with everything already working.",
    capabilities: ["Account setup", "App provisioning", "Hardware orders", "Intro scheduling"],
    tools: ["workspace", "okta", "slack", "notion", "linear"],
    day: [
      { time: "08:00", title: "Checks who starts soon", detail: "Reads signed offers and start dates from your HR inbox." },
      { time: "09:00", title: "Creates accounts", detail: "Email, chat and every app the role needs, with the right groups." },
      { time: "11:00", title: "Orders the laptop", detail: "Picks the standard spec for the role and ships it to arrive early." },
      { time: "14:00", title: "Books the intros", detail: "Finds time with the manager, a buddy and key teammates." },
      { time: "16:00", title: "Offboards cleanly", detail: "Revokes access for leavers the minute HR confirms their last day." },
    ],
    rules: [
      "Grants only the apps listed for the role",
      "Admin access always needs IT approval",
      "Revokes every account within an hour of offboarding",
      "Sends the welcome note from the manager, not itself",
    ],
    report: {
      title: "Starts this week",
      lines: [
        { label: "New hires", value: "3" },
        { label: "Apps assigned", value: "27" },
        { label: "Laptops shipped", value: "3" },
        { label: "Intros booked", value: "11" },
      ],
      note: "Priya's laptop arrives Friday. Her Figma seat is waiting on a license, so I asked IT for one.",
    },
    status: ["Creating priya@ account", "Assigning Figma and Linear", "Booking intros"],
    preview: "Priya is ready for Monday",
    thread: [
      { kind: "user", text: "Priya starts Monday on the design team." },
      { kind: "tool", tool: "workspace", action: "Creating priya@ account" },
      { kind: "tool", tool: "okta", action: "Assigning Figma, Linear, Notion" },
      { kind: "bot", text: "Accounts are ready and her laptop ships Friday. I added a welcome doc, booked intros with 4 teammates, and set her first-week checklist." },
      { kind: "task", title: "Day one is ready", detail: "Welcome doc shared with Priya", stats: [{ label: "Apps", value: "9" }, { label: "Intros", value: "4" }, { label: "Laptop", value: "Fri" }] },
    ],
    samples: [
      {
        prompt: "Who still has access after leaving?",
        reply: [
          { kind: "tool", tool: "okta", action: "Auditing 214 accounts" },
          { kind: "bot", text: "Two former contractors still have Notion guest access. I revoked both and logged it in the IT channel." },
        ],
      },
      {
        prompt: "Set up the new sales hire",
        reply: [
          { kind: "tool", tool: "workspace", action: "Creating marco@ account" },
          { kind: "tool", tool: "okta", action: "Assigning 7 sales apps" },
          { kind: "task", title: "Marco is set up", detail: "Starts Wednesday", stats: [{ label: "Apps", value: "7" }, { label: "Intros", value: "5" }] },
        ],
      },
    ],
    permissions: [
      { tool: "workspace", level: "write", scope: "Users and groups" },
      { tool: "okta", level: "approval", scope: "Admin roles need IT" },
      { tool: "slack", level: "write", scope: "Invites and channels" },
      { tool: "stripe", level: "blocked", scope: "No billing access" },
    ],
  },
  {
    slug: "finance",
    name: "Finance Ops",
    role: "Finance",
    color: "#f472b6",
    tagline: "Closes the books without the spreadsheet marathon.",
    summary:
      "Matches payouts to invoices, chases late payers politely, codes expenses and hands you a clean close with every exception explained.",
    capabilities: ["Reconciliation", "Collections", "Expense coding", "Month-end close"],
    tools: ["stripe", "quickbooks", "ramp", "gmail", "sheets"],
    day: [
      { time: "07:00", title: "Matches yesterday's payouts", detail: "Pairs every Stripe payout with its invoices and flags the gaps." },
      { time: "09:00", title: "Codes new expenses", detail: "Categorizes card spend and asks owners for missing receipts." },
      { time: "11:00", title: "Chases late invoices", detail: "Sends a friendly nudge, then a firmer one, then tells you." },
      { time: "14:00", title: "Updates the forecast", detail: "Rolls actuals into the cash model and notes what changed." },
      { time: "17:00", title: "Leaves a close checklist", detail: "What is reconciled, what is waiting and who it is waiting on." },
    ],
    rules: [
      "Never moves money, only prepares it",
      "Payments over $1,000 need two approvers",
      "Keeps every receipt attached to its line",
      "Explains every variance in one sentence",
    ],
    report: {
      title: "Close status",
      lines: [
        { label: "Payouts matched", value: "211 / 212" },
        { label: "Receipts missing", value: "3" },
        { label: "Overdue invoices", value: "$14.2k" },
        { label: "Variance", value: "$1.2k" },
      ],
      note: "Northwind paid $1,200 short. I emailed their AP team with the remittance details.",
    },
    status: ["Matching 212 payouts", "Reconciling the ledger", "Emailing Northwind AP"],
    preview: "November is reconciled",
    thread: [
      { kind: "user", text: "Close out November invoices." },
      { kind: "tool", tool: "stripe", action: "Matching 212 payouts" },
      { kind: "tool", tool: "quickbooks", action: "Reconciling ledger" },
      { kind: "bot", text: "211 of 212 payouts match. One invoice from Northwind is $1,200 short, so I emailed their AP team with the remittance details." },
      { kind: "task", title: "November reconciled", detail: "One exception explained", stats: [{ label: "Matched", value: "211" }, { label: "Chased", value: "1" }, { label: "Variance", value: "$1.2k" }] },
    ],
    samples: [
      {
        prompt: "What's our runway?",
        reply: [
          { kind: "tool", tool: "quickbooks", action: "Reading cash and burn" },
          { kind: "tool", tool: "sheets", action: "Updating forecast" },
          { kind: "bot", text: "22 months at November's burn. Burn rose 4% from October, almost entirely the two new hires. The forecast tab has the detail." },
        ],
      },
      {
        prompt: "Chase overdue invoices",
        reply: [
          { kind: "tool", tool: "stripe", action: "Finding 6 overdue invoices" },
          { kind: "tool", tool: "gmail", action: "Sending 6 reminders" },
          { kind: "task", title: "Reminders sent", detail: "$14.2k outstanding", stats: [{ label: "Invoices", value: "6" }, { label: "Oldest", value: "34 days" }] },
        ],
      },
    ],
    permissions: [
      { tool: "quickbooks", level: "write", scope: "Journal entries, coding" },
      { tool: "stripe", level: "read", scope: "Payouts and invoices" },
      { tool: "ramp", level: "approval", scope: "Bill pay over $1,000" },
      { tool: "linkedin", level: "blocked", scope: "No social access" },
    ],
  },
  {
    slug: "travel",
    name: "Travel Desk",
    role: "Ops",
    color: "#38bdf8",
    tagline: "Books the trip, moves the meetings, files the receipts.",
    summary:
      "Finds flights and hotels inside your travel policy, shuffles your calendar around them, checks you in, and files every receipt when you land.",
    capabilities: ["Policy-aware booking", "Calendar shuffles", "Check-in and changes", "Expense filing"],
    tools: ["navan", "calendar", "gmail", "slack", "expensify"],
    day: [
      { time: "06:30", title: "Watches today's flights", detail: "Tracks delays and rebooks before the gate announcement." },
      { time: "09:00", title: "Books new requests", detail: "Compares fares and hotels against policy and your preferences." },
      { time: "12:00", title: "Moves meetings", detail: "Turns in-person 1:1s into video calls while you travel." },
      { time: "15:00", title: "Checks you in", detail: "Aisle seat, priority boarding when policy allows it." },
      { time: "19:00", title: "Files receipts", detail: "Matches every charge to its receipt and submits the report." },
    ],
    rules: [
      "Stays inside the travel policy, no exceptions without approval",
      "Always books refundable fares for trips over a week out",
      "Prefers direct flights under $150 more",
      "Never books a red-eye unless you ask",
    ],
    report: {
      title: "Trips this week",
      lines: [
        { label: "Trips booked", value: "5" },
        { label: "Under policy", value: "100%" },
        { label: "Saved vs. average", value: "$1,140" },
        { label: "Receipts filed", value: "18" },
      ],
      note: "Your Berlin flight is on time. I moved Thursday's 1:1s to video.",
    },
    status: ["Comparing 18 flights", "Blocking travel time", "Checking you in"],
    preview: "Checked you in for LH 2471",
    thread: [
      { kind: "user", text: "Get me to Berlin for the summit, back Friday." },
      { kind: "tool", tool: "navan", action: "Comparing 18 flights" },
      { kind: "tool", tool: "calendar", action: "Blocking travel time" },
      { kind: "bot", text: "Booked the 7:40 AM direct, aisle seat, $612, under policy. Hotel is a 6-minute walk from the venue, and your Thursday 1:1s moved to video." },
      { kind: "task", title: "Trip booked", detail: "Itinerary sent to your inbox", stats: [{ label: "Flight", value: "$612" }, { label: "Hotel", value: "3 nights" }, { label: "Policy", value: "Within" }] },
    ],
    samples: [
      {
        prompt: "My flight got delayed",
        reply: [
          { kind: "tool", tool: "navan", action: "Finding alternatives" },
          { kind: "bot", text: "LH 2471 is 3 hours late. I moved you to the 10:15 direct, same fare, aisle seat. Your 4 PM is now 6 PM and the hotel knows you'll be late." },
        ],
      },
      {
        prompt: "File my Berlin receipts",
        reply: [
          { kind: "tool", tool: "gmail", action: "Collecting 9 receipts" },
          { kind: "tool", tool: "expensify", action: "Submitting report" },
          { kind: "task", title: "Expense report submitted", detail: "Berlin Summit · Dec 8 to 12", stats: [{ label: "Receipts", value: "9" }, { label: "Total", value: "$1,384" }] },
        ],
      },
    ],
    permissions: [
      { tool: "navan", level: "write", scope: "Bookings inside policy" },
      { tool: "calendar", level: "write", scope: "Your calendar only" },
      { tool: "expensify", level: "approval", scope: "Submits after review" },
      { tool: "hubspot", level: "blocked", scope: "No CRM access" },
    ],
  },
];

export const botBySlug = (slug: string) => bots.find((bot) => bot.slug === slug);
export const getBot = (slug: string): Bot => {
  const bot = botBySlug(slug);
  if (!bot) throw new Error(`Unknown bot: ${slug}`);
  return bot;
};

/** Which bot the home page job picker features for each role. */
export const jobPicks: Record<Role, string> = {
  Sales: "outbound",
  Marketing: "launch",
  Support: "support",
  Finance: "finance",
  Product: "growth",
  Ops: "onboarding",
};

export const appWindow = {
  pinned: ["launch", "support", "growth"],
  recent: ["onboarding", "finance", "travel"],
  /** Updates that float over the hero window, cycling. */
  updates: [
    { bot: "growth", text: "Weekly metrics deck is ready", time: "now" },
    { bot: "outbound", text: "Booked a call with Acme for Tue 2 PM", time: "2m" },
    { bot: "travel", text: "Checked you in for LH 2471, seat 14C", time: "6m" },
    { bot: "onboarding", text: "Priya's laptop shipped, arrives Friday", time: "12m" },
  ],
  refund: { bot: "support", customer: "Jamie Chen", amount: "$84.00", order: "#4821", reason: "Damaged in transit" },
};

export const features = {
  computer: {
    title: "Each bot gets its own computer",
    body: "A private cloud machine with a browser, so bots sign in and click through apps exactly like you do. No brittle APIs.",
    app: "HubSpot",
    email: "outbound@yourco.com",
  },
  record: {
    title: "Show it once, it remembers",
    body: "Record yourself doing a task one time. Orbit turns it into a skill any bot can run on schedule.",
    steps: ["Open Stripe refunds", "Filter amount over $50", "Export the CSV", "Post it to #finance"],
    skill: "Weekly refund sweep",
  },
  call: {
    title: "Bring a bot to the call",
    body: "Invite a bot to any meeting. It takes notes, answers from your docs, and does the follow-ups before you hang up.",
    notes: [
      "Acme wants SSO before the pilot",
      "Pilot starts Jan 6 with 12 seats",
      "Send the security review by Friday",
    ],
    actions: ["Security docs sent", "Pilot added to HubSpot"],
  },
  memory: {
    title: "Gets sharper every week",
    body: "Correct a bot once and it saves the rule. Every review makes the next run better.",
    rule: "Always CC Maya on invoices over $5k",
    weeks: [62, 71, 78, 84, 90, 96].map((value, index) => ({ label: `W${index + 1}`, value })),
  },
};

export type Plan = {
  id: string;
  name: string;
  monthly: number | null;
  annual: number | null;
  blurb: string;
  cta: string;
  href: string;
  featured?: boolean;
  highlights: string[];
};

export const plans: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    monthly: 0,
    annual: 0,
    blurb: "Hire one bot and see what it can carry.",
    cta: "Download free",
    href: "/download/",
    highlights: ["1 bot", "100 tasks a month", "Its own cloud computer", "Community support"],
  },
  {
    id: "pro",
    name: "Pro",
    monthly: 39,
    annual: 32,
    blurb: "For a small team handing off real work.",
    cta: "Start Pro",
    href: "/download/",
    featured: true,
    highlights: ["3 bots", "2,000 tasks a month", "Record up to 25 skills", "Bring bots to calls"],
  },
  {
    id: "max",
    name: "Max",
    monthly: 129,
    annual: 104,
    blurb: "A full bench of bots across every team.",
    cta: "Start Max",
    href: "/download/",
    highlights: ["10 bots", "Unlimited tasks", "Unlimited skills", "SSO and 1-year audit log"],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    monthly: null,
    annual: null,
    blurb: "Custom limits, controls and deployment.",
    cta: "Talk to sales",
    href: "/pricing/#sales",
    highlights: ["Unlimited bots", "SCIM and data residency", "Self-hosted connectors", "Dedicated success lead"],
  },
];

/** `true` renders a check, `false` a dash, strings render as-is. One value per plan, in `plans` order. */
export const comparison: { group: string; rows: { label: string; values: (string | boolean)[] }[] }[] = [
  {
    group: "Bots and work",
    rows: [
      { label: "Bots included", values: ["1", "3", "10", "Unlimited"] },
      { label: "Tasks per month", values: ["100", "2,000", "Unlimited", "Unlimited"] },
      { label: "Own cloud computer per bot", values: [true, true, true, true] },
      { label: "Recorded skills", values: ["3", "25", "Unlimited", "Unlimited"] },
      { label: "Bring a bot to calls", values: [false, true, true, true] },
      { label: "Memory and saved rules", values: [true, true, true, true] },
      { label: "Scheduled runs", values: ["Daily", "Hourly", "Every 5 min", "Custom"] },
    ],
  },
  {
    group: "Apps and integrations",
    rows: [
      { label: "Browser-based apps", values: [true, true, true, true] },
      { label: "Native integrations", values: ["10", "All", "All", "All"] },
      { label: "Custom API tools", values: [false, false, true, true] },
      { label: "Self-hosted connectors", values: [false, false, false, true] },
    ],
  },
  {
    group: "Security and admin",
    rows: [
      { label: "Approval rules", values: [true, true, true, true] },
      { label: "Audit log", values: ["7 days", "30 days", "1 year", "Custom"] },
      { label: "SAML SSO", values: [false, false, true, true] },
      { label: "SCIM provisioning", values: [false, false, false, true] },
      { label: "Data residency", values: [false, false, false, "US or EU"] },
    ],
  },
  {
    group: "Support",
    rows: [
      { label: "Help center and community", values: [true, true, true, true] },
      { label: "Email support", values: [false, true, true, true] },
      { label: "Priority response", values: [false, false, "4 hours", "1 hour"] },
      { label: "Dedicated success lead", values: [false, false, false, true] },
    ],
  },
];

export const playbooks = [
  {
    team: "Marketing",
    title: "Launch week on autopilot",
    body: "Launch Bot writes and ships every channel while Growth Data reports what landed by lunch.",
    bots: ["launch", "growth"],
    steps: ["Brief in Notion", "Post, email and thread drafted", "Published after your sign-off", "Recap with signups by channel"],
  },
  {
    team: "Product",
    title: "A weekly signal digest",
    body: "Growth Data and Support turn tickets and metrics into a ranked list of what to fix next.",
    bots: ["growth", "support"],
    steps: ["Tickets clustered by theme", "Metrics checked against baseline", "Top 3 issues filed in Linear", "Digest posted Monday 9 AM"],
  },
  {
    team: "Founders who sell",
    title: "Pipeline without a sales team",
    body: "Outbound books the meetings, Finance Ops sends the invoice the minute they sign.",
    bots: ["outbound", "finance"],
    steps: ["40 accounts researched daily", "Replies handled, calls booked", "Call briefs before every meeting", "Invoice out on signature"],
  },
];

export const faqs = [
  {
    q: "What exactly is a bot?",
    a: "A bot is an AI teammate with its own cloud computer, inbox and app logins. You give it a job, like clearing the support queue, and it works through your tools the way a person would, then reports back in Orbit.",
  },
  {
    q: "How is this different from a chatbot or Zapier?",
    a: "Chatbots answer questions and automations follow fixed triggers. Orbit bots plan multi-step work, read what is on screen, handle the unexpected, and ask you when something is outside their rules.",
  },
  {
    q: "Can a bot do something I didn't approve?",
    a: "Every bot runs inside permission boundaries you set per app. Anything that moves money, publishes publicly or grants access can require your approval, and every action is recorded in the audit log.",
  },
  {
    q: "Which apps can bots use?",
    a: "Anything that runs in a browser, plus native integrations for tools like Slack, Gmail, HubSpot, Stripe, Zendesk, Notion and Linear. Enterprise plans can add self-hosted connectors.",
  },
  {
    q: "Is my data used to train models?",
    a: "No. Your data, recordings and memories are never used to train models, and each bot's computer is wiped and rebuilt between sessions.",
  },
  {
    q: "What counts as a task?",
    a: "One job you hand a bot, from start to report, no matter how many steps it takes. Clearing a queue of 60 tickets is one task.",
  },
];

export const security = {
  pillars: [
    { id: "soc2", title: "SOC 2 Type II", body: "Audited annually by an independent firm. The full report is available under NDA.", stat: "Audited 2026" },
    { id: "encryption", title: "Encrypted everywhere", body: "AES-256 at rest with per-workspace keys, TLS 1.3 in transit, and credentials sealed in a hardware-backed vault.", stat: "AES-256 · TLS 1.3" },
    { id: "vm", title: "An isolated VM per bot", body: "Every bot works in its own sandboxed machine. Nothing is shared between bots or workspaces, and machines are wiped between sessions.", stat: "0 shared state" },
  ],
  principles: [
    { title: "Least privilege by default", body: "Bots start with read access and earn write access app by app." },
    { title: "Humans approve the big moves", body: "Money, publishing and access changes can always wait for a person." },
    { title: "Your data never trains models", body: "Not ours, not our providers'. Contractually and technically enforced." },
    { title: "Everything is on the record", body: "Every click, query and message is logged with a screenshot trail." },
  ],
  /** Events the live audit log cycles through on the security page. */
  log: [
    { bot: "support", action: "Replied to ticket #8812", tool: "zendesk", result: "ok" },
    { bot: "finance", action: "Matched payout po_3Q…f8", tool: "stripe", result: "ok" },
    { bot: "support", action: "Refund $84.00 held for approval", tool: "stripe", result: "held" },
    { bot: "outbound", action: "Logged 12 touches", tool: "hubspot", result: "ok" },
    { bot: "onboarding", action: "Admin role request sent to IT", tool: "okta", result: "held" },
    { bot: "growth", action: "Ran query trial_funnel_14d", tool: "bigquery", result: "ok" },
    { bot: "launch", action: "Publish blocked until sign-off", tool: "webflow", result: "held" },
    { bot: "travel", action: "Booked LH 2471 within policy", tool: "navan", result: "ok" },
    { bot: "growth", action: "Write to prod.events denied", tool: "bigquery", result: "denied" },
    { bot: "finance", action: "Coded 14 card expenses", tool: "quickbooks", result: "ok" },
    { bot: "outbound", action: "Stripe access denied by boundary", tool: "stripe", result: "denied" },
    { bot: "onboarding", action: "Created account priya@", tool: "workspace", result: "ok" },
  ] satisfies { bot: string; action: string; tool: ToolId; result: "ok" | "held" | "denied" }[],
  certifications: ["SOC 2 Type II", "GDPR", "CCPA", "HIPAA ready", "ISO 27001 in progress"],
};

export type Platform = {
  id: string;
  os: "macos" | "windows" | "linux";
  name: string;
  detail: string;
  file: string;
  size: string;
  requirement: string;
  /** Set to your hosted installer URL. Unset installers explain how to attach one. */
  href?: string;
};

export const platforms: Platform[] = [
  { id: "mac-arm", os: "macos", name: "macOS", detail: "Apple Silicon", file: "Orbit-2.0.0-arm64.dmg", size: "142 MB", requirement: "macOS 13 Ventura or later" },
  { id: "mac-intel", os: "macos", name: "macOS", detail: "Intel", file: "Orbit-2.0.0-x64.dmg", size: "151 MB", requirement: "macOS 13 Ventura or later" },
  { id: "windows", os: "windows", name: "Windows", detail: "x64 and ARM", file: "OrbitSetup-2.0.0.exe", size: "138 MB", requirement: "Windows 10 (22H2) or later" },
  { id: "linux", os: "linux", name: "Linux", detail: ".AppImage and .deb", file: "Orbit-2.0.0.AppImage", size: "156 MB", requirement: "Ubuntu 22.04, Fedora 39 or later" },
];

export const releases = [
  {
    version: "2.0.0",
    date: "Dec 9, 2026",
    title: "Bots get their own computers",
    notes: [
      "Every bot now works in an isolated cloud machine with a real browser",
      "Record a task once and save it as a reusable skill",
      "Invite bots to calls for live notes and follow-ups",
      "New sidebar with pinned bots and recent threads",
    ],
  },
  {
    version: "1.9.2",
    date: "Nov 18, 2026",
    title: "Faster approvals",
    notes: ["Approve refunds and publishes from a notification", "Audit log export to CSV", "Fixed a sync delay with Zendesk macros"],
  },
  {
    version: "1.9.0",
    date: "Oct 30, 2026",
    title: "Memory and rules",
    notes: ["Bots save corrections as rules you can edit", "Weekly accuracy report per bot", "Linux .deb packages"],
  },
];

export const setupSteps = [
  { id: "install", title: "Install Orbit", body: "Open the installer and drag Orbit to Applications, or run the setup on Windows and Linux." },
  { id: "sign-in", title: "Sign in with your work email", body: "Use Google, Microsoft or SSO. Your workspace is created on first sign-in." },
  { id: "hire", title: "Hire your first bot", body: "Pick a job from the directory. The bot gets its own computer in about 20 seconds." },
  { id: "connect", title: "Connect its tools", body: "Sign the bot in to the apps it needs and choose what it may do without asking." },
];

export const footer = {
  columns: [
    { title: "Product", links: [{ href: "/bots/", label: "Bots" }, { href: "/pricing/", label: "Pricing" }, { href: "/security/", label: "Security" }, { href: "/download/", label: "Download" }] },
    { title: "Bots", links: [{ href: "/bots/outbound/", label: "Outbound" }, { href: "/bots/launch/", label: "Launch Bot" }, { href: "/bots/support/", label: "Support" }, { href: "/bots/finance/", label: "Finance Ops" }] },
    { title: "Resources", links: [{ href: "/download/#releases", label: "Release notes" }, { href: "/download/#setup", label: "Setup guide" }, { href: "/security/#audit-log", label: "Audit log" }, { href: "/pricing/#compare", label: "Compare plans" }] },
  ],
};
