import type {
  Activity,
  Company,
  Contact,
  CrmData,
  Deal,
  MonthRevenue,
  Rep,
  Stage,
  StageId,
  Task,
  Thread,
} from "./types";

// Fictional sample workspace. Every company, person and figure here is
// invented; replace this module with your own data source.

export const STAGES: Stage[] = [
  { id: "lead", label: "Lead", probability: 0.1, color: "#94a3b8" },
  { id: "qualified", label: "Qualified", probability: 0.25, color: "#6366f1" },
  { id: "proposal", label: "Proposal", probability: 0.5, color: "#0070f3" },
  { id: "negotiation", label: "Negotiation", probability: 0.75, color: "#d97706" },
  { id: "won", label: "Closed Won", probability: 1, color: "#059669" },
];

export const STAGE_ORDER: StageId[] = STAGES.map((stage) => stage.id);

export const CURRENT_REP_ID = "maya";

export const REPS: Rep[] = [
  { id: "maya", name: "Maya Chen", email: "maya@harbor.app", role: "Account Executive", quota: 420_000, color: "#0070f3" },
  { id: "jonah", name: "Jonah Reyes", email: "jonah@harbor.app", role: "Account Executive", quota: 380_000, color: "#7c3aed" },
  { id: "priya", name: "Priya Nair", email: "priya@harbor.app", role: "Senior AE", quota: 520_000, color: "#059669" },
  { id: "sam", name: "Sam Okafor", email: "sam@harbor.app", role: "SDR Lead", quota: 240_000, color: "#d97706" },
];

export const COMPANIES: Company[] = [
  { id: "northwind", name: "Northwind Labs", domain: "northwindlabs.io", industry: "Developer tools", arr: 186_000, employees: 240, location: "Seattle, WA", ownerId: "maya", color: "#0ea5e9", tier: "Mid-market" },
  { id: "lumen", name: "Lumen Health", domain: "lumenhealth.co", industry: "Healthcare", arr: 412_000, employees: 1_350, location: "Boston, MA", ownerId: "priya", color: "#10b981", tier: "Enterprise" },
  { id: "atlas", name: "Atlas Freight", domain: "atlasfreight.com", industry: "Logistics", arr: 94_000, employees: 610, location: "Chicago, IL", ownerId: "jonah", color: "#f97316", tier: "Mid-market" },
  { id: "copperleaf", name: "Copperleaf Studio", domain: "copperleaf.design", industry: "Creative agency", arr: 28_000, employees: 45, location: "Austin, TX", ownerId: "maya", color: "#b45309", tier: "Startup" },
  { id: "brightwave", name: "Brightwave Energy", domain: "brightwave.energy", industry: "Clean energy", arr: 0, employees: 880, location: "Denver, CO", ownerId: "priya", color: "#eab308", tier: "Enterprise" },
  { id: "kestrel", name: "Kestrel Bank", domain: "kestrelbank.com", industry: "Financial services", arr: 268_000, employees: 2_100, location: "New York, NY", ownerId: "maya", color: "#6366f1", tier: "Enterprise" },
  { id: "fieldnote", name: "Fieldnote", domain: "fieldnote.app", industry: "Productivity", arr: 52_000, employees: 85, location: "Portland, OR", ownerId: "jonah", color: "#14b8a6", tier: "Startup" },
  { id: "orbit", name: "Orbit Retail", domain: "orbitretail.com", industry: "E-commerce", arr: 141_000, employees: 520, location: "Los Angeles, CA", ownerId: "sam", color: "#ec4899", tier: "Mid-market" },
  { id: "pinecrest", name: "Pinecrest Schools", domain: "pinecrest.edu", industry: "Education", arr: 36_000, employees: 300, location: "Madison, WI", ownerId: "sam", color: "#22c55e", tier: "Mid-market" },
  { id: "tidepool", name: "Tidepool Analytics", domain: "tidepool.ai", industry: "Data & AI", arr: 0, employees: 120, location: "San Francisco, CA", ownerId: "maya", color: "#8b5cf6", tier: "Startup" },
];

export const CONTACTS: Contact[] = [
  { id: "elena", name: "Elena Park", role: "VP Engineering", companyId: "northwind", email: "elena@northwindlabs.io", phone: "+1 206 555 0142", location: "Seattle, WA", lastTouchDays: 1, ownerId: "maya", status: "champion" },
  { id: "marcus", name: "Marcus Webb", role: "Head of Procurement", companyId: "northwind", email: "marcus@northwindlabs.io", phone: "+1 206 555 0177", location: "Seattle, WA", lastTouchDays: 9, ownerId: "maya", status: "engaged" },
  { id: "ruth", name: "Dr. Ruth Alvarez", role: "Chief Medical Officer", companyId: "lumen", email: "ruth.alvarez@lumenhealth.co", phone: "+1 617 555 0109", location: "Boston, MA", lastTouchDays: 3, ownerId: "priya", status: "champion" },
  { id: "daniel", name: "Daniel Osei", role: "IT Director", companyId: "lumen", email: "d.osei@lumenhealth.co", phone: "+1 617 555 0164", location: "Boston, MA", lastTouchDays: 12, ownerId: "priya", status: "cold" },
  { id: "tom", name: "Tom Brennan", role: "COO", companyId: "atlas", email: "tom@atlasfreight.com", phone: "+1 312 555 0128", location: "Chicago, IL", lastTouchDays: 14, ownerId: "jonah", status: "cold" },
  { id: "aisha", name: "Aisha Bello", role: "Operations Manager", companyId: "atlas", email: "aisha@atlasfreight.com", phone: "+1 312 555 0190", location: "Chicago, IL", lastTouchDays: 4, ownerId: "jonah", status: "engaged" },
  { id: "leo", name: "Leo Marsh", role: "Founder", companyId: "copperleaf", email: "leo@copperleaf.design", phone: "+1 512 555 0115", location: "Austin, TX", lastTouchDays: 0, ownerId: "maya", status: "champion" },
  { id: "hannah", name: "Hannah Ito", role: "Director of Sustainability", companyId: "brightwave", email: "hannah.ito@brightwave.energy", phone: "+1 303 555 0136", location: "Denver, CO", lastTouchDays: 2, ownerId: "priya", status: "engaged" },
  { id: "victor", name: "Victor Lang", role: "CFO", companyId: "brightwave", email: "victor@brightwave.energy", phone: "+1 303 555 0151", location: "Denver, CO", lastTouchDays: 21, ownerId: "priya", status: "new" },
  { id: "grace", name: "Grace Whitfield", role: "Head of Digital", companyId: "kestrel", email: "g.whitfield@kestrelbank.com", phone: "+1 212 555 0103", location: "New York, NY", lastTouchDays: 6, ownerId: "maya", status: "champion" },
  { id: "omar", name: "Omar Haddad", role: "Security Lead", companyId: "kestrel", email: "o.haddad@kestrelbank.com", phone: "+1 212 555 0187", location: "Jersey City, NJ", lastTouchDays: 11, ownerId: "maya", status: "engaged" },
  { id: "nina", name: "Nina Kovac", role: "CEO", companyId: "fieldnote", email: "nina@fieldnote.app", phone: "+1 503 555 0124", location: "Portland, OR", lastTouchDays: 5, ownerId: "jonah", status: "engaged" },
  { id: "rafael", name: "Rafael Costa", role: "VP Growth", companyId: "orbit", email: "rafael@orbitretail.com", phone: "+1 213 555 0172", location: "Los Angeles, CA", lastTouchDays: 2, ownerId: "sam", status: "champion" },
  { id: "june", name: "June Abernathy", role: "Superintendent", companyId: "pinecrest", email: "jabernathy@pinecrest.edu", phone: "+1 608 555 0145", location: "Madison, WI", lastTouchDays: 8, ownerId: "sam", status: "engaged" },
  { id: "kai", name: "Kai Morgan", role: "Head of Data", companyId: "tidepool", email: "kai@tidepool.ai", phone: "+1 415 555 0119", location: "San Francisco, CA", lastTouchDays: 0, ownerId: "maya", status: "new" },
  { id: "sofia", name: "Sofia Lindqvist", role: "Product Ops", companyId: "tidepool", email: "sofia@tidepool.ai", phone: "+1 415 555 0181", location: "Oakland, CA", lastTouchDays: 3, ownerId: "maya", status: "engaged" },
];

const seat = (id: string, name: string, quantity: number, unitPrice: number) => ({ id, name, quantity, unitPrice });

const INITIAL_DEALS: Deal[] = [
  {
    id: "d-northwind-platform", name: "Platform rollout", companyId: "northwind", contactId: "elena", ownerId: "maya",
    value: 96_000, stage: "negotiation", closeInDays: 9, lastTouchDays: 1, championEngaged: true,
    nextStep: "Send redlined MSA to procurement", source: "Expansion",
    lineItems: [seat("li-1", "Harbor Growth seats", 60, 1_200), seat("li-2", "Onboarding package", 1, 24_000)],
    notes: [
      { id: "n-1", body: "Elena confirmed budget is approved for Q1. Procurement (Marcus) wants a 3-year term with a price lock.", authorId: "maya", minutesAgo: 1_400 },
      { id: "n-2", body: "Security review passed on the first pass. SOC 2 report shared.", authorId: "maya", minutesAgo: 5_800 },
    ],
  },
  {
    id: "d-lumen-clinical", name: "Clinical ops expansion", companyId: "lumen", contactId: "ruth", ownerId: "priya",
    value: 184_000, stage: "proposal", closeInDays: 24, lastTouchDays: 3, championEngaged: true,
    nextStep: "Review proposal with IT on Thursday", competitor: "Salesforce", source: "Expansion",
    lineItems: [seat("li-3", "Enterprise seats", 120, 1_300), seat("li-4", "HIPAA add-on", 1, 28_000)],
    notes: [{ id: "n-3", body: "Ruth is pushing internally; Daniel in IT has concerns about SSO migration.", authorId: "priya", minutesAgo: 4_300 }],
  },
  {
    id: "d-atlas-dispatch", name: "Dispatch workspace", companyId: "atlas", contactId: "tom", ownerId: "jonah",
    value: 72_000, stage: "negotiation", closeInDays: -3, lastTouchDays: 14, championEngaged: false,
    nextStep: "", competitor: "HubSpot", source: "Outbound",
    lineItems: [seat("li-5", "Growth seats", 50, 1_200), seat("li-6", "Data migration", 1, 12_000)],
    notes: [{ id: "n-4", body: "Tom went quiet after pricing call. Aisha mentioned a reorg in ops leadership.", authorId: "jonah", minutesAgo: 18_000 }],
  },
  {
    id: "d-copperleaf-starter", name: "Studio starter plan", companyId: "copperleaf", contactId: "leo", ownerId: "maya",
    value: 14_400, stage: "won", closeInDays: -2, lastTouchDays: 0, championEngaged: true,
    nextStep: "Kickoff call with the team", source: "Inbound",
    lineItems: [seat("li-7", "Starter seats", 12, 1_200)],
    notes: [{ id: "n-5", body: "Signed! Leo wants onboarding before the holidays.", authorId: "maya", minutesAgo: 600 }],
  },
  {
    id: "d-brightwave-pilot", name: "Field team pilot", companyId: "brightwave", contactId: "hannah", ownerId: "priya",
    value: 58_000, stage: "qualified", closeInDays: 38, lastTouchDays: 2, championEngaged: true,
    nextStep: "Scope pilot success criteria with Hannah", source: "Referral",
    lineItems: [seat("li-8", "Pilot seats", 40, 1_200), seat("li-9", "Field mobile add-on", 1, 10_000)],
    notes: [],
  },
  {
    id: "d-kestrel-renewal", name: "Renewal + AI add-on", companyId: "kestrel", contactId: "grace", ownerId: "maya",
    value: 142_000, stage: "proposal", closeInDays: 12, lastTouchDays: 6, championEngaged: true,
    nextStep: "Answer security questionnaire", competitor: "Microsoft Dynamics", source: "Expansion",
    lineItems: [seat("li-10", "Enterprise seats", 90, 1_300), seat("li-11", "Harbor AI add-on", 90, 280)],
    notes: [{ id: "n-6", body: "Omar needs the data residency answers before legal will sign off.", authorId: "maya", minutesAgo: 8_700 }],
  },
  {
    id: "d-fieldnote-team", name: "Team plan upgrade", companyId: "fieldnote", contactId: "nina", ownerId: "jonah",
    value: 26_000, stage: "proposal", closeInDays: 6, lastTouchDays: 5, championEngaged: true,
    nextStep: "Confirm seat count with Nina", source: "Inbound",
    lineItems: [seat("li-12", "Growth seats", 20, 1_200), seat("li-13", "Priority support", 1, 2_000)],
    notes: [],
  },
  {
    id: "d-orbit-holiday", name: "Holiday CX rollout", companyId: "orbit", contactId: "rafael", ownerId: "sam",
    value: 64_000, stage: "negotiation", closeInDays: 4, lastTouchDays: 2, championEngaged: true,
    nextStep: "Final pricing approval from VP Finance", source: "Outbound",
    lineItems: [seat("li-14", "Growth seats", 45, 1_200), seat("li-15", "Inbox automation", 1, 10_000)],
    notes: [{ id: "n-7", body: "Rafael wants go-live before Dec 20. Agreed to 5% discount for annual prepay.", authorId: "sam", minutesAgo: 2_100 }],
  },
  {
    id: "d-pinecrest-district", name: "District-wide licence", companyId: "pinecrest", contactId: "june", ownerId: "sam",
    value: 48_000, stage: "qualified", closeInDays: 52, lastTouchDays: 8, championEngaged: false,
    nextStep: "Send education pricing one-pager", source: "Inbound",
    lineItems: [seat("li-16", "Education seats", 80, 600)],
    notes: [],
  },
  {
    id: "d-tidepool-design", name: "Design partner program", companyId: "tidepool", contactId: "kai", ownerId: "maya",
    value: 38_000, stage: "lead", closeInDays: 45, lastTouchDays: 0, championEngaged: false,
    nextStep: "Book discovery call", source: "Inbound",
    lineItems: [seat("li-17", "Growth seats", 25, 1_200), seat("li-18", "API access", 1, 8_000)],
    notes: [],
  },
  {
    id: "d-lumen-research", name: "Research team seats", companyId: "lumen", contactId: "daniel", ownerId: "priya",
    value: 34_000, stage: "lead", closeInDays: 60, lastTouchDays: 12, championEngaged: false,
    nextStep: "", source: "Expansion",
    lineItems: [seat("li-19", "Growth seats", 28, 1_200)],
    notes: [],
  },
  {
    id: "d-brightwave-enterprise", name: "Enterprise agreement", companyId: "brightwave", contactId: "victor", ownerId: "priya",
    value: 210_000, stage: "lead", closeInDays: 90, lastTouchDays: 21, championEngaged: false,
    nextStep: "Intro meeting with CFO", competitor: "Salesforce", source: "Partner",
    lineItems: [seat("li-20", "Enterprise seats", 150, 1_300), seat("li-21", "Implementation", 1, 15_000)],
    notes: [],
  },
  {
    id: "d-orbit-loyalty", name: "Loyalty team add-on", companyId: "orbit", contactId: "rafael", ownerId: "sam",
    value: 22_000, stage: "won", closeInDays: -9, lastTouchDays: 9, championEngaged: true,
    nextStep: "Expansion check-in in January", source: "Expansion",
    lineItems: [seat("li-22", "Growth seats", 18, 1_200), seat("li-23", "Setup", 1, 400)],
    notes: [],
  },
  {
    id: "d-northwind-support", name: "Support desk seats", companyId: "northwind", contactId: "marcus", ownerId: "maya",
    value: 31_000, stage: "qualified", closeInDays: 30, lastTouchDays: 9, championEngaged: false,
    nextStep: "Demo inbox automation to support leads", source: "Expansion",
    lineItems: [seat("li-24", "Growth seats", 25, 1_200), seat("li-25", "Training", 1, 1_000)],
    notes: [],
  },
  {
    id: "d-kestrel-wealth", name: "Wealth desk pilot", companyId: "kestrel", contactId: "omar", ownerId: "maya",
    value: 54_000, stage: "qualified", closeInDays: 20, lastTouchDays: 11, championEngaged: false,
    nextStep: "", competitor: "Microsoft Dynamics", source: "Referral",
    lineItems: [seat("li-26", "Enterprise seats", 40, 1_300), seat("li-27", "Compliance archive", 1, 2_000)],
    notes: [],
  },
  {
    id: "d-tidepool-analytics", name: "Analytics workspace", companyId: "tidepool", contactId: "sofia", ownerId: "maya",
    value: 19_500, stage: "lead", closeInDays: 35, lastTouchDays: 3, championEngaged: true,
    nextStep: "Share ROI calculator", source: "Inbound",
    lineItems: [seat("li-28", "Starter seats", 15, 1_300)],
    notes: [],
  },
  {
    id: "d-atlas-yard", name: "Yard ops add-on", companyId: "atlas", contactId: "aisha", ownerId: "jonah",
    value: 18_000, stage: "won", closeInDays: -20, lastTouchDays: 4, championEngaged: true,
    nextStep: "Quarterly business review", source: "Expansion",
    lineItems: [seat("li-29", "Growth seats", 15, 1_200)],
    notes: [],
  },
];

const INITIAL_TASKS: Task[] = [
  { id: "t-1", title: "Send redlined MSA to Marcus", kind: "email", due: "today", priority: "high", dealId: "d-northwind-platform", done: false },
  { id: "t-2", title: "Call Tom Brennan to re-open Atlas pricing", kind: "call", due: "today", priority: "high", dealId: "d-atlas-dispatch", done: false },
  { id: "t-3", title: "Answer Kestrel security questionnaire", kind: "todo", due: "today", priority: "high", dealId: "d-kestrel-renewal", done: false },
  { id: "t-4", title: "Kickoff call with Copperleaf", kind: "meeting", due: "today", priority: "medium", dealId: "d-copperleaf-starter", done: true },
  { id: "t-5", title: "Book discovery call with Kai at Tidepool", kind: "email", due: "today", priority: "medium", dealId: "d-tidepool-design", done: false },
  { id: "t-6", title: "Prep pilot success criteria for Brightwave", kind: "todo", due: "tomorrow", priority: "medium", dealId: "d-brightwave-pilot", done: false },
  { id: "t-7", title: "Send education pricing to Pinecrest", kind: "email", due: "week", priority: "low", dealId: "d-pinecrest-district", done: false },
];

const INITIAL_THREADS: Thread[] = [
  {
    id: "th-northwind", subject: "Re: MSA redlines and term length", contactId: "marcus", dealId: "d-northwind-platform",
    day: "Today", unread: true, intent: "Wants a 3-year price lock before signing", sentiment: "positive",
    messages: [
      { id: "m-1", from: "me", authorName: "Maya Chen", body: "Hi Marcus — attaching the order form for the 60-seat rollout. Happy to walk through any redlines.", time: "Tue 4:12 PM" },
      { id: "m-2", from: "them", authorName: "Marcus Webb", body: "Thanks Maya. Legal is mostly fine with the MSA. Two asks before we sign: can you lock pricing for a 3-year term, and could you confirm onboarding can start the week of January 6? If both work we can get signatures by Friday.", time: "9:41 AM" },
    ],
  },
  {
    id: "th-kestrel", subject: "Data residency questions", contactId: "omar", dealId: "d-kestrel-renewal",
    day: "Today", unread: true, intent: "Needs data residency answers for legal", sentiment: "concerned",
    messages: [
      { id: "m-3", from: "them", authorName: "Omar Haddad", body: "Hi Maya, before legal signs the renewal we need to know where Harbor AI processes customer data. Do you offer US-only residency? Also, is model training disabled for our workspace by default?", time: "8:15 AM" },
    ],
  },
  {
    id: "th-tidepool", subject: "Design partner program", contactId: "kai", dealId: "d-tidepool-design",
    day: "Today", unread: false, intent: "Interested; asking for a discovery call slot", sentiment: "positive",
    messages: [
      { id: "m-4", from: "them", authorName: "Kai Morgan", body: "Saw the Harbor launch post — we'd love to join the design partner program. Could we grab 30 minutes next week? Our team is 25 people and we live in spreadsheets right now.", time: "7:02 AM" },
    ],
  },
  {
    id: "th-orbit", subject: "Holiday go-live timeline", contactId: "rafael", dealId: "d-orbit-holiday",
    day: "Yesterday", unread: false, intent: "Confirming go-live before Dec 20", sentiment: "positive",
    messages: [
      { id: "m-5", from: "them", authorName: "Rafael Costa", body: "Finance approved the annual prepay with the 5% discount. Can your team guarantee go-live before December 20? That is our hard deadline for holiday traffic.", time: "Yesterday 3:30 PM" },
      { id: "m-6", from: "me", authorName: "Sam Okafor", body: "Great news Rafael. Looping in Maya to confirm onboarding capacity.", time: "Yesterday 4:02 PM" },
    ],
  },
  {
    id: "th-atlas", subject: "Pricing follow-up", contactId: "tom", dealId: "d-atlas-dispatch",
    day: "Earlier this week", unread: false, intent: "Went quiet after pricing; budget concern", sentiment: "concerned",
    messages: [
      { id: "m-7", from: "me", authorName: "Jonah Reyes", body: "Hi Tom, following up on the pricing call. Is the 50-seat proposal still the right shape?", time: "Mon 10:20 AM" },
      { id: "m-8", from: "them", authorName: "Tom Brennan", body: "Jonah — we're reorganizing ops leadership, so budget is under review. Is there any flexibility on seat count or a phased rollout?", time: "Mon 6:48 PM" },
    ],
  },
  {
    id: "th-lumen", subject: "SSO migration concerns", contactId: "daniel", dealId: "d-lumen-clinical",
    day: "Earlier this week", unread: true, intent: "IT worried about SSO migration effort", sentiment: "concerned",
    messages: [
      { id: "m-9", from: "them", authorName: "Daniel Osei", body: "Before we expand, I need a realistic plan for moving 120 users to SSO without downtime. Who on your side owns the migration, and how long did it take for similar hospitals?", time: "Tue 11:05 AM" },
    ],
  },
  {
    id: "th-copperleaf", subject: "Welcome to Harbor 🎉", contactId: "leo", dealId: "d-copperleaf-starter",
    day: "Yesterday", unread: false, intent: "Ready to onboard the team", sentiment: "positive",
    messages: [
      { id: "m-10", from: "me", authorName: "Maya Chen", body: "Welcome aboard Leo! I'll send a kickoff invite for tomorrow.", time: "Yesterday 9:10 AM" },
      { id: "m-11", from: "them", authorName: "Leo Marsh", body: "Perfect. Could you also share the import template so we can bring our client list over before kickoff?", time: "Yesterday 9:44 AM" },
    ],
  },
  {
    id: "th-pinecrest", subject: "Education pricing", contactId: "june", dealId: "d-pinecrest-district",
    day: "Earlier this week", unread: false, intent: "Asking for education discount details", sentiment: "neutral",
    messages: [
      { id: "m-12", from: "them", authorName: "June Abernathy", body: "Do you have education pricing for 80 staff accounts? The board meets in January and I need a number to bring to them.", time: "Wed 2:14 PM" },
    ],
  },
];

const INITIAL_ACTIVITIES: Activity[] = [
  { id: "a-1", kind: "stage", text: "moved Studio starter plan to Closed Won", actorId: "maya", dealId: "d-copperleaf-starter", minutesAgo: 35 },
  { id: "a-2", kind: "email", text: "received a reply from Marcus Webb about MSA redlines", actorId: "maya", dealId: "d-northwind-platform", minutesAgo: 52 },
  { id: "a-3", kind: "call", text: "logged a 24 min call with Rafael Costa", actorId: "sam", dealId: "d-orbit-holiday", minutesAgo: 140 },
  { id: "a-4", kind: "meeting", text: "booked a pilot scoping session with Hannah Ito", actorId: "priya", dealId: "d-brightwave-pilot", minutesAgo: 210 },
  { id: "a-5", kind: "note", text: "added a note on Clinical ops expansion", actorId: "priya", dealId: "d-lumen-clinical", minutesAgo: 380 },
  { id: "a-6", kind: "stage", text: "moved Holiday CX rollout to Negotiation", actorId: "sam", dealId: "d-orbit-holiday", minutesAgo: 1_380 },
  { id: "a-7", kind: "email", text: "sent pricing follow-up to Tom Brennan", actorId: "jonah", dealId: "d-atlas-dispatch", minutesAgo: 4_100 },
];

export const MONTHLY_REVENUE: MonthRevenue[] = [
  { month: "Jan", won: 82_000, target: 90_000 },
  { month: "Feb", won: 96_000, target: 95_000 },
  { month: "Mar", won: 121_000, target: 105_000 },
  { month: "Apr", won: 88_000, target: 110_000 },
  { month: "May", won: 134_000, target: 115_000 },
  { month: "Jun", won: 142_000, target: 125_000 },
  { month: "Jul", won: 118_000, target: 130_000 },
  { month: "Aug", won: 157_000, target: 135_000 },
  { month: "Sep", won: 171_000, target: 145_000 },
  { month: "Oct", won: 149_000, target: 150_000 },
  { month: "Nov", won: 188_000, target: 160_000 },
  { month: "Dec", won: 54_400, target: 170_000 },
];

/** Closed deals this year by outcome, used by the win/loss report. */
export const WIN_LOSS = {
  won: 46,
  lost: 29,
  reasons: [
    { label: "Price", count: 11 },
    { label: "Chose competitor", count: 8 },
    { label: "No decision", count: 6 },
    { label: "Timing", count: 4 },
  ],
};

export function createInitialData(): CrmData {
  return structuredClone({
    deals: INITIAL_DEALS,
    tasks: INITIAL_TASKS,
    threads: INITIAL_THREADS,
    activities: INITIAL_ACTIVITIES,
  });
}

export const companyById = new Map(COMPANIES.map((company) => [company.id, company]));
export const contactById = new Map(CONTACTS.map((contact) => [contact.id, contact]));
export const repById = new Map(REPS.map((rep) => [rep.id, rep]));
export const stageById = new Map(STAGES.map((stage) => [stage.id, stage]));

export function getCompany(id: string): Company {
  const company = companyById.get(id);
  if (!company) throw new Error(`Unknown company ${id}`);
  return company;
}

export function getContact(id: string): Contact {
  const contact = contactById.get(id);
  if (!contact) throw new Error(`Unknown contact ${id}`);
  return contact;
}

export function getRep(id: string): Rep {
  const rep = repById.get(id);
  if (!rep) throw new Error(`Unknown rep ${id}`);
  return rep;
}

export function getStage(id: StageId): Stage {
  const stage = stageById.get(id);
  if (!stage) throw new Error(`Unknown stage ${id}`);
  return stage;
}
