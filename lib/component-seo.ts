import { webCatalogFamilies } from "@/lib/web-catalog-data";

/**
 * Search titles and meta descriptions for every component page, keyed by
 * registry slug. Titles lead with the phrase people search for and stay short
 * enough to survive the " · beUI" suffix; descriptions name what the page
 * actually ships. `scripts/check-registry.ts` fails when a component has no
 * entry or a field runs past the limits below.
 */
export type ComponentSeo = {
  title: string;
  description: string;
};

export const SEO_TITLE_MAX = 60;
export const SEO_DESCRIPTION_MAX = 165;

export const componentSeo: Record<string, ComponentSeo> = {
  "date-time-picker": {
    title: "React Date Time Picker with Calendar and Time Wheels",
    description: "Compact React date and time picker with a calendar, hour and minute wheels, AM/PM, a Now shortcut and explicit confirmation. Free, accessible source.",
  },
  selector: {
    title: "React Selector with Search, Groups and Multiple Choices",
    description: "Searchable React selector with single or multiple choices, list and grid layouts, grouped options and detail previews. Free source with keyboard navigation.",
  },
  "workspace-sidebar": {
    title: "React Workspace Sidebar Layout with Collapsible Navigation",
    description: "Inset React workspace layout with a collapsible sidebar, header and footer slots, content scrolling and mobile navigation. Open-source Asharca workspace components.",
  },
  "workspace-tab-bar": {
    title: "React Workspace Tab Bar with Pinning and Reordering",
    description: "Browser-style React workspace tabs with pinning, closing, drag and keyboard reordering, and host-owned window actions. Free Asharca source.",
  },
  // Components
  timeline: {
    title: "Animated Horizontal Timeline Component for React",
    description:
      "React timeline whose centered event grows while neighbours dim, with tick dividers, parallax year numerals, drag momentum and keyboard control. Free, shadcn install.",
  },
  alert: {
    title: "Animated Alert Component for React and Tailwind",
    description:
      "Dismissible React alert with five variants, icon, title, action and close parts, polite or urgent announcements and a spring exit. Copy the source or use shadcn.",
  },
  collapsible: {
    title: "Animated Collapsible for React (Framer Motion)",
    description:
      "Composable React collapsible with a spring height reveal, custom triggers, controlled or uncontrolled state and focus handoff. Free source, shadcn install.",
  },
  "aspect-ratio": {
    title: "React Aspect Ratio Component with Smooth Resizing",
    description:
      "Responsive React aspect ratio frame and image that morph between ratios on a spring with cover cropping. Free, open source, copy-paste or install with shadcn.",
  },
  "arc-picker": {
    title: "Arc Picker: Radial Scroll Picker for React",
    description:
      "Curved React picker that selects labels as they cross center, with wheel, drag momentum and keyboard input and a bracket frame that morphs to each choice.",
  },
  "sortable-stack": {
    title: "Animated Sortable List for React (Drag and Drop)",
    description:
      "React sortable list with drag handles, spring layout, keyboard reordering, screen reader position announcements and undo. Copy the source or install with shadcn.",
  },
  "image-viewer": {
    title: "React Image Viewer and Lightbox with Zoom",
    description:
      "Animated React image viewer and lightbox with morphing thumbnails, swipe and keyboard navigation, zoom and pan, and focus management. Free, open source.",
  },
  "date-range-picker": {
    title: "React Date Range Picker Component (Tailwind)",
    description:
      "Composable React date range picker with inline and dropdown layouts, presets, month and year selection and full keyboard navigation. Free source, shadcn install.",
  },
  card: {
    title: "React Card Component for Tailwind and shadcn",
    description:
      "Composable React card with header, title, action, content and footer parts, compact spacing and an opt-in selectable state with press feedback. Free source.",
  },
  "color-picker": {
    title: "React Color Picker Component with Hex, RGB, HSL",
    description:
      "Animated React color picker with saturation area, hue and alpha sliders, hex, RGB and HSL fields, eye dropper, presets and keyboard control. Free and open source.",
  },
  "color-selector": {
    title: "Animated Color Swatch Selector for React",
    description:
      "React color swatch picker built on native radio inputs, with a gliding selection ring, press feedback and keyboard navigation. Copy the source or use shadcn.",
  },
  pagination: {
    title: "Animated Pagination Component for React",
    description:
      "React pagination with a gliding current-page pill, sliding page numbers, ellipsis jumps, router link support and keyboard access. Copy the source or use shadcn.",
  },
  "avatar-group": {
    title: "Animated Avatar Group Component for React",
    description:
      "React avatar stack that fans out on hover, shows names in tooltips, falls back to initials and expands from a +N count. Copy the source or use shadcn.",
  },
  breadcrumb: {
    title: "Animated Breadcrumb Component for React",
    description:
      "React breadcrumb navigation that collapses long paths into an overflow dropdown, with slide-and-fade transitions, custom separators and router link support.",
  },
  "tilt-card": {
    title: "3D Tilt Card for React with Hover Glare",
    description:
      "React 3D tilt card with perspective rotation and a cursor-tracked glare on hover, disabled on touch and for reduced motion. Free, open source, copy-paste.",
  },
  button: {
    title: "Animated Button Components for React (Framer Motion)",
    description:
      "Spring-pressed React buttons: ripple, loading and success states, magnetic pull and a metallic finish. Tailwind styled, free source, install with shadcn.",
  },
  "expanding-arrow-button": {
    title: "Animated Call to Action Buttons for React",
    description:
      "Three animated CTA buttons for React: an arrow that expands on hover, hold to confirm with a liquid fill, and slide to confirm. Free source, shadcn install.",
  },
  "expandable-control": {
    title: "Expandable Button and Chip Controls for React",
    description:
      "React button and chip that expand on click to reveal a label or trailing action with spring layout motion. Controlled or uncontrolled, free and open source.",
  },
  "adaptive-stepper": {
    title: "Animated Number Stepper Input for React",
    description:
      "React number stepper whose value rolls between steps and whose controls adapt at the min and max without shifting layout. Keyboard safe, free source.",
  },
  marquee: {
    title: "React Marquee Component: Infinite Scroll Loop",
    description:
      "Infinite horizontal or vertical React marquee for logos and testimonials, with pause on hover and adjustable speed. Tailwind styled, free source, shadcn install.",
  },
  tabs: {
    title: "Animated Tabs for React with Framer Motion",
    description:
      "Accessible React tabs with a sliding spring indicator in pill, segment and underline styles, optional icons and scrollable overflow. Free source, shadcn install.",
  },
  switch: {
    title: "Animated Toggle Switch for React and Tailwind",
    description:
      "React toggle switch with a spring-driven thumb and press feedback, accessible switch semantics and reduced-motion support. Copy the source or install with shadcn.",
  },
  input: {
    title: "Animated Input Field for React with Validation",
    description:
      "React text input with label, icons, a stable error row, error shake and a success check draw. Tailwind styled, accessible, free source and shadcn install.",
  },
  select: {
    title: "Animated Select Dropdown for React (shadcn)",
    description:
      "Composable React select whose panel unfolds from the trigger on one spring, plus a morph variant where the trigger grows into the list. Free and open source.",
  },
  combobox: {
    title: "Animated Combobox for React: Searchable Select",
    description:
      "React combobox with search, grouped filtering, keyboard navigation and a spring-animated list that opens from the input. Controlled or uncontrolled, free source.",
  },
  "multi-select": {
    title: "React Multi Select with Search and Tags",
    description:
      "Searchable React multi select with removable animated tags and a collision-aware panel that morphs open. Keyboard accessible, free source, shadcn install.",
  },
  checkbox: {
    title: "Animated Checkbox for React and Tailwind",
    description:
      "React checkbox with a draw-on checkmark, spring press feedback, indeterminate state and optional description. Accessible, free source, install with shadcn.",
  },
  radio: {
    title: "Animated Radio Group for React and Tailwind",
    description:
      "React radio group with a gliding indicator dot, press feedback, descriptions and native keyboard navigation. Free, open source, copy-paste or shadcn install.",
  },
  "bottom-sheet": {
    title: "React Bottom Sheet with Snap Points (Vaul Style)",
    description:
      "Draggable React bottom sheet with snap points, inertia, a blurred backdrop and Escape to close, in the style of Vaul. Free source, install with the shadcn CLI.",
  },
  "pull-to-refresh": {
    title: "Pull to Refresh Component for React",
    description:
      "Native-feeling React pull to refresh with touch and mouse drag resistance, threshold feedback and async refresh handling. Free source, shadcn install.",
  },
  "shared-layout-bg": {
    title: "Animated Hover Background for React Nav Items",
    description:
      "A highlight pill that glides between hovered React menu items using Framer Motion shared layout, with blur enter and exit. Free, open source, copy-paste.",
  },
  "bounce-sidebar": {
    title: "Animated Sidebar Navigation with Bouncing Indicator",
    description:
      "Vertical React navigation whose active dot jumps between items on a curved spring path. Works with links or buttons, controlled or uncontrolled, free source.",
  },
  "animated-sidebar": {
    title: "Animated Sidebar for React and Next.js (shadcn)",
    description:
      "Collapsible React sidebar with an animated icon rail, morphing nested menus, a keyboard shortcut and a focus-managed mobile sheet. Free source, shadcn install.",
  },
  "file-tree": {
    title: "Animated File Tree Component for React",
    description:
      "React file and folder tree with springing branches, a gliding selection and full keyboard navigation. Composable parts, free source and shadcn install.",
  },
  "preview-rail": {
    title: "Navigation Rail with Hover Preview for React",
    description:
      "Compact React navigation rail whose ticks form a pyramid around the hovered item and reveal a floating preview card. Vertical or horizontal, free source.",
  },
  dock: {
    title: "macOS Dock Component for React",
    description:
      "macOS-style React dock with grouped actions and a gliding active pill, built with Framer Motion and Tailwind CSS. Free, open source, copy-paste or shadcn.",
  },
  tooltip: {
    title: "Animated Tooltip for React with Floating UI",
    description:
      "Composable React tooltip with collision-aware placement, optional arrow, hoverable content, keyboard focus reveal, touch support and cursor follow. Free source.",
  },
  "context-menu": {
    title: "Animated Context Menu for React (Right Click)",
    description:
      "React right-click and long-press menu that morphs open from the pointer, with checkbox and radio items, keyboard navigation and typeahead. Free source.",
  },
  popover: {
    title: "Animated Popover for React: Gooey and Morph",
    description:
      "Two React popovers: a gooey panel that oozes out of the trigger, and a morph panel that unfolds from its corner on a spring. Portalled, free source.",
  },
  "morphing-modal": {
    title: "Morphing Modal for React with Animated Height",
    description:
      "React modal that morphs its height between inner views with a blur cross-fade, in the style of the Family wallet. Free source, install with the shadcn CLI.",
  },
  "center-morph-modal": {
    title: "Animated Modal Dialog for React (Center Unfold)",
    description:
      "Composable React modal dialog that unfolds from its center toward every edge and folds back on close, with focus management. Free source, shadcn install.",
  },
  "text-animation": {
    title: "React Text Animations: Reveal, Shimmer, Scramble",
    description:
      "Five React text animations: spring word reveal, shimmer loading text, letter cascade, character scramble and a cycling color sweep. Free, open source.",
  },
  number: {
    title: "Animated Number Counter and Ticker for React",
    description:
      "React number animations: count-up on scroll, rolling slot-machine ticker and fixed-slot digit swaps. Framer Motion and Tailwind, free source, shadcn install.",
  },
  "animated-badge": {
    title: "Animated Status Badge Component for React",
    description:
      "React status badge with animated state icons, pulse feedback and compact sizes for live, success, warning and error states. Free source, shadcn install.",
  },
  "action-swap": {
    title: "Animated Button Text and Icon Swap for React",
    description:
      "React primitives that swap button labels and icons with blur, roll or letter cascade motion, for copy, save and send states. Free source, shadcn install.",
  },
  "animated-toast-stack": {
    title: "Animated Toast Notifications for React",
    description:
      "Stacked React toast notifications with status morphs, swipe to dismiss, actions and layout-aware motion. Tailwind styled, free source, shadcn install.",
  },
  "theme-toggle": {
    title: "Animated Theme Toggle for React (View Transitions)",
    description:
      "Dark mode toggle for React and Next.js that repaints the page with a circle, rectangle or blinds reveal through the View Transition API. Free source.",
  },
  "bouncy-accordion": {
    title: "Animated Accordion Component for React",
    description:
      "Single-open React accordion with a weighted spring layout, icon rows and reduced-motion-safe reveals. Tailwind styled, free source, install with shadcn.",
  },
  drawer: {
    title: "Animated Side Drawer for React and Tailwind",
    description:
      "React side drawer that springs in from the left or right with backdrop blur, scroll lock and Escape to close. Free, open source, copy-paste or shadcn install.",
  },
  "scroll-animation": {
    title: "React Scroll Animations: Smooth Scroll, Parallax",
    description:
      "React scroll animation kit: Lenis smooth scroll, reading progress bar, parallax, scroll to and reveal on scroll. Framer Motion, free source, shadcn install.",
  },
  "range-slider": {
    title: "React Range Slider: 6 Animated Slider Designs",
    description:
      "Six animated React range sliders: stepped ticks, inline label, fluid fill, wave bars, value bubble and ruler. Keyboard accessible, free source, shadcn install.",
  },
  "wheel-picker": {
    title: "React Wheel Picker: iOS Style Scroll Picker",
    description:
      "iOS-style React wheel picker with a 3D drum, momentum flicks, snapping, keyboard control and optional tick sound. Combine wheels for date and time pickers.",
  },
  table: {
    title: "React Data Table: Virtualized, Sortable, Editable",
    description:
      "Virtualized React data table that stays smooth at 10k+ rows, with sorting, selection, column resize and reorder, inline editing and async loading. Free source.",
  },
  "shader-background": {
    title: "React Shader Background: WebGL Mesh Gradients",
    description:
      "Animated WebGL shader backgrounds for React: mesh gradient, grain, warp, waves, voronoi, dithering and 15 more from one variant prop. Free, open source.",
  },
  "cylinder-carousel": {
    title: "3D Cylinder Carousel Component for React",
    description:
      "React 3D carousel whose items line the inside of a cylinder, with drag, scroll and arrow key control and a springy snap. Free source, install with shadcn.",
  },
  loader: {
    title: "React Loader: 17 Animated Loading Spinners",
    description:
      "Seventeen React loading spinners: dots, bars, dot matrix, dither, metaballs, helix, percent and terminal ASCII styles. One size prop, currentColor, free source.",
  },

  // Charts
  "line-chart": {
    title: "Animated React Line Chart and Area Chart",
    description:
      "React line and area chart with lines that morph on new data, a snapping crosshair, animated value tooltips, series toggles and keyboard access. Free source.",
  },
  "bar-chart": {
    title: "Animated React Bar Chart Component",
    description:
      "React bar chart with grouped, stacked and horizontal layouts, bars that grow in and reorder with springs, tooltips and keyboard access. Free source, shadcn.",
  },
  sparkline: {
    title: "React Sparkline Chart Component",
    description:
      "React sparkline for stat cards and tables: a compact trend line or area with a change badge, live morphing and an optional hover readout. Free source.",
  },
  "sankey-chart": {
    title: "Animated React Sankey Chart Component",
    description:
      "React Sankey diagram with flows that draw in and morph on new data, linked node and flow highlights, tooltips and keyboard access. Free source, shadcn install.",
  },
  treemap: {
    title: "Animated React Treemap Chart Component",
    description:
      "React treemap chart with tiles that morph on data updates, nested hierarchies, tooltips, keyboard navigation and an accessible data table. Free source.",
  },
  "candlestick-chart": {
    title: "React Candlestick Chart for Live OHLC Data",
    description:
      "Animated React candlestick chart with volume bars, a live last-price line and a crosshair OHLC readout for real-time trading data. Free, open source.",
  },
  "donut-chart": {
    title: "Animated React Donut Chart Component",
    description:
      "React donut chart with rounded segments, a linked center readout, legend with share bars, keyboard focus and optional selection. Free source, shadcn install.",
  },
  "volume-profile": {
    title: "React Volume Profile Chart (Volume by Price)",
    description:
      "Animated volume profile chart for React with point of control, value area, tooltips and keyboard inspection for trading interfaces. Free, open source.",
  },
  "status-bar": {
    title: "React Uptime Status Bar Chart Component",
    description:
      "Animated uptime and status history bars for React status pages, with custom statuses, period tooltips and keyboard inspection. Free source, shadcn install.",
  },
  "composition-chart": {
    title: "React Stacked Bar and Area Chart (100% Stacked)",
    description:
      "Normalized stacked bar and area chart for React with period tooltips, series pinning, an interactive legend and keyboard inspection. Free, open source.",
  },
  "funnel-chart": {
    title: "Animated React Funnel Chart Component",
    description:
      "React funnel chart with curved stages in vertical or horizontal layouts, conversion and drop-off tooltips and animated numbers. Free source, shadcn install.",
  },
  "liquidity-heatmap": {
    title: "React Liquidity Heatmap Chart for Order Books",
    description:
      "Animated liquidity heatmap for React showing depth across price and time, with a price trace, tooltips and keyboard inspection. Free, open source.",
  },
  "bump-chart": {
    title: "React Bump Chart: Animated Ranking Chart",
    description:
      "Animated React bump chart for rankings over time, with curved paths, interactive rank dots, tooltips and series pinning. Free source, install with shadcn.",
  },
  "order-book": {
    title: "React Order Book Component with Depth Bars",
    description:
      "Animated React order book with bid and ask depth bars, spread, volume balance and average fill inspection for trading UIs. Free, open source, copy-paste.",
  },
  "heat-calendar": {
    title: "React Contribution Heatmap Calendar Component",
    description:
      "GitHub-style activity heatmap calendar for React with tooltips, range selection, a filterable legend and wave animations. Free source, install with shadcn.",
  },
  "returns-calendar": {
    title: "React Monthly Returns Calendar Heatmap",
    description:
      "Monthly returns calendar heatmap for React portfolios, with tooltips, year totals and compounded returns across a selected span. Free, open source.",
  },
  "price-target-fan": {
    title: "React Price Target Chart for Analyst Forecasts",
    description:
      "Analyst price target fan chart for React with dated price history, high, average and low targets, and a scrubbable tooltip. Free source, shadcn install.",
  },

  // AI agents
  "voice-orb": {
    title: "AI Voice Orb for React: Audio Reactive Sphere",
    description:
      "Animated AI voice orb for React: a liquid shader sphere that reacts to microphone or audio levels, with custom colors and reduced motion. Free source.",
  },
  "message-bubble": {
    title: "Chat Message Bubble Component for React",
    description:
      "React chat message bubbles for AI and messaging apps, with six styles, alignment, grouping, links and a collapsible long reply. Free source, shadcn install.",
  },
  message: {
    title: "React Chat Message Component for AI Apps",
    description:
      "Composable React chat message rows with bubbles, avatars, headers, typing indicators and a pop-in for new messages. Free source, install with shadcn.",
  },
  "message-scroller": {
    title: "Auto Scroll Chat Container for Streaming AI",
    description:
      "React chat scroll container that follows streamed AI output at the bottom and stops when the reader scrolls up, with an optional message rail. Free source.",
  },
  "prompt-input": {
    title: "AI Prompt Input Component for React Chat",
    description:
      "Auto-growing React chat input for AI apps with a model picker, actions menu, Enter to send and animated send and stop states. Free source, shadcn install.",
  },
  "todo-list": {
    title: "AI Agent Task List Component for React",
    description:
      "Collapsible React todo list for AI agent plans, with pending, in-progress and done states, morphing check marks and a progress count. Free source.",
  },
  "code-block": {
    title: "Streaming Code Block for React AI Chat",
    description:
      "Syntax-highlighted React code block that updates smoothly while AI streams code, with line numbers, highlighted lines and copy. Free source, shadcn install.",
  },
  "approval-card": {
    title: "Human in the Loop Approval UI for React Agents",
    description:
      "React approval card for AI agents: approve, reject or revise, plus single, multiple choice and multi-step questions. Free source, install with shadcn.",
  },
  "file-diff": {
    title: "React File Diff Viewer for AI Code Changes",
    description:
      "Syntax-highlighted React diff viewer that streams AI code edits line by line with live addition and deletion counts and copy. Free, open source.",
  },
  "tool-result": {
    title: "AI Tool Call Result Component for React",
    description:
      "React disclosure for AI tool calls with syntax-highlighted terminal output and API responses, success and error states, copy and retry. Free source.",
  },
  "streaming-response": {
    title: "Streaming AI Response Component for React",
    description:
      "React surface for streamed AI answers with copy, retry, feedback and an expandable source list once complete. Works with any renderer, free source.",
  },
  "image-generation": {
    title: "AI Image Generation Loading UI for React",
    description:
      "React AI image generation component with queued, generating, refining, complete and error states, no layout shift. Free source, install with shadcn.",
  },
  "tool-approval": {
    title: "AI Tool Permission Prompt for React Agents",
    description:
      "React permission card for AI agent tool calls: review parameters, then allow once, always allow or deny. Free, open source, copy-paste or shadcn install.",
  },
  citations: {
    title: "AI Citations and Sources Component for React",
    description:
      "Inline React citation links with a collapsible numbered source list and real favicons, for grounded AI answers. Free source, install with shadcn.",
  },
  "agent-activity": {
    title: "AI Agent Activity Feed for React",
    description:
      "React activity feed for AI agents showing reasoning, web searches, tool calls and traces in one stream that collapses when done. Free, open source.",
  },
  "loading-states": {
    title: "AI Loading States: Thinking Animations for React",
    description:
      "Three AI loading states for React: shimmering thinking text, live agent progress with a timer and cycling reasoning phrases. Free source, shadcn install.",
  },
  "ai-sidebar": {
    title: "AI Workspace Sidebar for React Chat Apps",
    description:
      "React sidebar for AI chat apps with folders, projects, files and bookmarks, drag to move, inline rename and keyboard control. Free, open source.",
  },
  "chat-app": {
    title: "React AI Chat App Template (shadcn)",
    description:
      "Complete React AI chat interface with sidebar, messages, streaming, planning, approvals, tool results, code, diffs and prompt input. Free source.",
  },

  // Blocks
  "infinite-masonry": {
    title: "React Masonry Grid with Infinite Scroll",
    description:
      "Virtualized React masonry layout with variable-height cards, responsive columns and infinite loading near the end. Free source, install with shadcn.",
  },
  "notification-stack": {
    title: "Stacked Notifications Component for React",
    description:
      "React notification stack that springs from a stacked summary into a readable list on hover, focus or tap. Framer Motion, free source, shadcn install.",
  },
  "project-folder": {
    title: "Animated Folder Component for React",
    description:
      "React project folder that fans out its files on hover, then expands into a focus-managed overlay and folds back on close. Free source, shadcn install.",
  },
  "card-folder": {
    title: "Animated Wallet Card Pocket for React",
    description:
      "React card folder where a card lifts out of a stitched pocket as the pocket compresses, with controlled open and detail states. Free, open source.",
  },
  "knockout-bracket": {
    title: "React Tournament Bracket and Fixtures Component",
    description:
      "Animated tournament bracket for React with round-by-round paging and a radial wheel layout, both from one rounds array. Free source, install with shadcn.",
  },
  "availability-scheduler": {
    title: "Weekly Availability Scheduler for React",
    description:
      "React weekly availability editor with per-day toggles, time ranges, a time dropdown and copy hours to other days. Free source, install with shadcn.",
  },
  swap: {
    title: "Crypto Swap Widget for React (Multi Chain)",
    description:
      "Animated cross-chain token swap widget for React with chain and token selectors, morphing views, a flip button and quote. Free, open source.",
  },
  "dynamic-island": {
    title: "Dynamic Island Component for React (iOS Style)",
    description:
      "iPhone-style Dynamic Island for React that morphs between live activity views with a bouncy resize and blur cross-fade. Free source, shadcn install.",
  },
  "command-palette": {
    title: "React Command Palette (Cmd K Menu)",
    description:
      "Cmd K command palette for React with fuzzy search, a spring-animated active row, keyboard navigation and a glass surface. Free source, shadcn install.",
  },
  "morphing-search": {
    title: "Animated Search Bar for React with Results",
    description:
      "Two React search bars: one morphs into a results panel, one docks as a pill with chips, recents and suggestions. Keyboard accessible, free source.",
  },
  "expandable-action-bar": {
    title: "Expandable Icon Action Bar for React",
    description:
      "React toolbar whose icon buttons expand into labeled controls on hover or focus with shared layout motion. Free, open source, copy-paste or shadcn.",
  },
  "overflow-actions": {
    title: "Overflow Actions Menu Button for React",
    description:
      "Connected React pill rail for primary actions that springs open to reveal more controls. Framer Motion and Tailwind, free source, shadcn install.",
  },
  "expandable-tabs": {
    title: "Expandable Icon Tabs for React",
    description:
      "React icon tab bar where the active tab expands into a labeled pill and the panel above morphs height between views. Free source, shadcn install.",
  },
  "morphing-tabs": {
    title: "Morphing Tabs Component for React",
    description:
      "Reorderable React tabs whose selected tab grows into its content surface, with a gliding active shape and shared morphs. Free, open source.",
  },
  "swipeable-list": {
    title: "React Swipeable List with Swipe Actions",
    description:
      "Mobile-style React list rows that swipe left or right to reveal action buttons like delete and archive. Touch and mouse, free source, shadcn install.",
  },
  "file-upload": {
    title: "React File Upload with Progress and Preview",
    description:
      "Two React file upload components: an attachment area with image previews and audio, and a progress queue with retry and remove. Free source.",
  },
  "prediction-market": {
    title: "Prediction Market UI Components for React",
    description:
      "React prediction market cards with outcome prices and probabilities, plus a buy and sell trade ticket with rolling amount entry. Free, open source.",
  },
  "wallet-card": {
    title: "Crypto Wallet Card Component for React",
    description:
      "React crypto wallet card with account switcher, search, animated balance, privacy toggle, copy address and send, swap and buy actions. Free source.",
  },
  "otp-input": {
    title: "Animated OTP Input for React (One Time Code)",
    description:
      "React OTP and verification code input with a gliding focus ring, rolling digits, error shake and success check. Paste support, free source, shadcn install.",
  },
  "signup-form": {
    title: "React Sign Up Form with Validation",
    description:
      "Animated React sign up form with on-blur validation, a password strength meter, password reveal and loading and success states. Free, open source.",
  },
  "card-dealer": {
    title: "Animated Card Dealer and Card Hand for React",
    description:
      "React card table with a deck, fanned hand and discard pile. Cards arc across the table, flip in flight and hop when sorted. Framer Motion, install with shadcn.",
  },
  "bloom-menu": {
    title: "Animated Bloom Menu Button for React",
    description:
      "React button that morphs into a menu and blooms open from its center with radially staggered items. Framer Motion, free source, install with shadcn.",
  },
  "feedback-widget": {
    title: "Feedback Widget Component for React",
    description:
      "React feedback widget that morphs from a corner button into a form, with sending, success and retry states. Free source, install with the shadcn CLI.",
  },
  "not-found": {
    title: "Animated 404 Page Templates for React",
    description:
      "Five animated 404 pages for React and Next.js: glitch, magnetic digits, cursor spotlight, card stack and terminal. Free source, install with shadcn.",
  },
  "bookshelf": {
    title: "React Bookshelf Component",
    description: "A shelf of book spines. Click one and it slides out and turns in 3D to show its cover while the others make room. Arrow keys browse, Escape puts it back, and...",
  },
  "dropdown-menu": {
    title: "React Dropdown Menu Component",
    description: "Composable dropdown menu that opens from its trigger, with a gliding highlight, submenus that stay open on a diagonal path, checkbox and radio items, shortcuts...",
  },
  "before-after-slider": {
    title: "React Before After Slider Component",
    description: "Compare two images with a draggable divider. Drag or click anywhere on the frame, use the arrow keys, and keep vertical page scroll on touch.",
  },
  "wave-reveal": {
    title: "React Wave Reveal Component",
    description: "Carries one screen into the next with a colourful wave: the card pulls toward the pressed button, a wave leaves from it and bends the screen as it passes, and...",
  },
  "qr-code": {
    title: "React QR Code Component",
    description: "A rounded-dot QR code on canvas that builds itself piece by piece. Dots and finder eyes fly in on curved paths, pop in behind a spreading ring, drop in behind a...",
  },
  "voice-note": {
    title: "React Voice Note Component",
    description: "A mic button that opens into a recording bar with a timer, a live waveform, discard and send. The bar springs out of the mic's circle to both sides, folds back...",
  },
  "context-meter": {
    title: "React Context Meter Component",
    description: "A pill with a ring that shows how much of a model's context window a chat uses. The pill itself morphs into a breakdown by segment with what is left, turns to...",
  },
  "flight-seat-map": {
    title: "React Flight Seat Map Component",
    description: "3D aircraft cabin for picking seats on a booking: the floor tips away like a view down the aisle, every seat stands with a seatback, headrest, screen and tray,...",
  },
  "swipe-deck": {
    title: "React Swipe Deck Component",
    description: "A stack of cards to swipe left or right, like a dating or discovery app. The top card follows the pointer and tilts from where it was grabbed, with Like and Pass...",
  },
  "crash": {
    title: "React Crash Plane Component",
    description: "A paper plane flies the multiplier up a curve through a speed field; a parachute opens where you cash out, and a crash tumbles the plane out of the sky.",
  },
  "mines": {
    title: "React Mines Component",
    description: "A mines board: pick tiles to find gems, each one raising the multiplier, and cash out before you hit a mine. Each gem you find is numbered in pick order, an odds...",
  },
  "plinko": {
    title: "React Plinko Component",
    description: "A Plinko board where balls drop through rows of pegs, bounce left or right off each one and land in a slot. Pegs flash when hit, the slot pulses on landing,...",
  },
  "slide-game": {
    title: "React Slide Component",
    description: "A slide game: set a bet and a target, then a reel of colour-coded multiplier cards races past two tabs at the center of the stage, turning in 3D as they pass,...",
  },
  "like-button": {
    title: "React Like Button Component",
    description: "A heart toggle that pops, throws a ring of sparks and rolls its count up when liked, and drains back quietly when unliked.",
  },
  "bookmark-button": {
    title: "React Bookmark Button Component",
    description: "A save toggle that drops a filled ribbon into the bookmark from above, cuts a check into it and morphs the label to Saved.",
  },
  "upvote-button": {
    title: "React Upvote Button Component",
    description: "A vote toggle that fills with colour from the bottom as the arrow shoots out the top, a +1 floats away and the count rolls up.",
  },
  "copy-button": {
    title: "React Copy Button Component",
    description: "Copies text and confirms it: the pill tints, the icon blurs into a check that draws its stroke, and Copy morphs letter by letter into Copied.",
  },
  "text-morph": {
    title: "React Text Morph Component",
    description: "Text that morphs between strings: shared letters glide into place while new ones spring up one by one and old ones drop away. For button states.",
  },
  "follow-button": {
    title: "React Follow Button Component",
    description: "Follow in three beats: the pill closes into a circle with a spinner, a check draws itself in, then it opens into Following.",
  },
  "star-rating": {
    title: "React Star Rating Component",
    description: "A star rating where a new score waves down the row: stars hop and fill in turn, the chosen one pops with sparks, and lowering it drains back.",
  },
  "add-to-cart": {
    title: "React Add to Cart Component",
    description: "An add to cart button that morphs into a quantity stepper: the pill resizes, minus and plus open out from the centre, and the count rolls.",
  },
  "delete-button": {
    title: "React Delete Button Component",
    description: "A bin button that opens into a cross and a tick to confirm, then a spinner while it deletes, then a drawn check with Deleted.",
  },
  "download-button": {
    title: "React Download Button Component",
    description: "A download where the whole button is the progress bar: colour sweeps across with drifting stripes, the label turns white as the fill passes, then it folds into a...",
  },
  "send-button": {
    title: "React Send Button Component",
    description: "A send you can watch go: the paper plane winds up and takes off with a contrail, dots bounce while it sends, a check pops in, and the plane loops back.",
  },
  "refresh-button": {
    title: "React Refresh Button Component",
    description: "Arrows that wind back, spin up into a breathing spinner arc, then coast to land upright and hand over to a check as Refresh morphs to Updated.",
  },
  "message-status": {
    title: "React Message Status Component",
    description: "Delivery badges for chat: a progress ring closes into a check badge, a second badge slides out from behind it, and both fill blue when read.",
  },
  "notification-bell": {
    title: "React Notification Bell Component",
    description: "A bell that swings from its top with ring waves and a lagging clapper; the badge pops from its shoulder, bumps on each new count, and tucks back in when read.",
  },
  "reaction-picker": {
    title: "React Reaction Picker Component",
    description: "A reaction button whose tray grows out of it in colour; the one you pick arcs onto the button, which catches it with a burst as the count rolls.",
  },
  "share-button": {
    title: "React Share Button Component",
    description: "A round share button that fans its actions out on an arc, names each on hover, and turns the chosen one into a check. You decide what each action does.",
  },
  "mute-toggle": {
    title: "React Mute Toggle Component",
    description: "A speaker that recoils as its waves fold back in and a slash cuts through it, then pumps the waves back out with a ripple on unmute.",
  },
  "lock-toggle": {
    title: "React Lock Toggle Component",
    description: "A padlock whose shackle drops home with a knock as the body fills solid and the key turns, then pops up and swings open on unlock.",
  },
  "poll-vote": {
    title: "React Poll Vote Component",
    description: "A one-tap poll: your ring fills with a check, your bar leads a wave of bars to their shares, and the percentages and vote total count up.",
  },
  "status-icon": {
    title: "React Status Icon Component",
    description: "One status icon that morphs instead of swapping: a breathing arc spins while syncing, then sweeps on to close the ring, which fills green, amber or red as a...",
  },
  "confetti": {
    title: "React Confetti Component",
    description: "Confetti for success moments, called like a toast: confetti() from any handler throws a burst from a button or a point, on one canvas that exists only while...",
  },
  "click-burst": {
    title: "React Click Burst Component",
    description: "Wrap any clickable element and each click throws a small burst of stars and dots from the point you click: a moment of delight on a check, a like or a save.",
  },
  "clap-button": {
    title: "React Clap Button Component",
    description: "A clap button with a count: each tap smacks the hands together, fans out a small burst of lines and kicks a springy +N streak bubble while the total rolls up;...",
  },
  "password-reveal": {
    title: "React Password Reveal Component",
    description: "A password input whose eye morphs shut with lashes and springs back open, while each masked dot bursts and its letter bounces in left to right, then squashes...",
  },
  "task-check": {
    title: "React Task Check Component",
    description: "A to-do row whose round box pops full with a bouncy check and a ripple, then a wavy pen stroke strikes through the task text and springs straight as it dims,...",
  },
  "resend-button": {
    title: "React Resend Button Component",
    description: "A resend code button that is its own timer: a primary tint charges across the pill as the seconds roll down, then it turns solid with a spinning arrow, sends,...",
  },
  "pin-button": {
    title: "React Pin Button Component",
    description: "A pin toggle: pinning lifts and leans the pin, then drops it into place with a bounce while a shadow grows under the tip, a ring pulses where it lands and the...",
  },
  "back-to-top": {
    title: "React Back To Top Component",
    description: "A round back to top button whose ring fills as you scroll; it springs in past a threshold, its arrow turns primary at the end, and on press the arrow launches up...",
  },
  "sound-kit": {
    title: "React Sound Kit Component",
    description: "Every beUI sound in one install, with the useSound hook and SoundProvider for app-wide volume and mute.",
  },
  "tap-sound": {
    title: "React Tap Sound Component",
    description: "A fingertip on glass: a crisp contact, a small glass ring and a soft knock, for taps and plain clicks.",
  },
  "press-sound": {
    title: "React Press Sound Component",
    description: "A physical button: a switch click over a soft thump and a little casing ring, for buttons.",
  },
  "type-sound": {
    title: "React Type Sound Component",
    description: "A keystroke with a click, a spring and a soft thock, at a little random pitch, for text fields, search and chat inputs.",
  },
  "select-sound": {
    title: "React Select Sound Component",
    description: "A crisp detent, like a dial clicking into a notch, for tabs, segmented controls and menu choices.",
  },
  "toggle-sound": {
    title: "React Toggle Sound Component",
    description: "A two-stage snap like a real switch, rising for on and falling for off, for switches and checkboxes.",
  },
  "open-sound": {
    title: "React Open Sound Component",
    description: "A soft rising whoosh that lands with a light glass touch, for menus, popovers and dialogs opening.",
  },
  "close-sound": {
    title: "React Close Sound Component",
    description: "A falling whoosh a little quicker than open, settling with a soft tap, for things closing.",
  },
  "navigate-sound": {
    title: "React Navigate Sound Component",
    description: "A quick airy slide, like a page passing under a hand, for moving between pages, steps or slides.",
  },
  "success-sound": {
    title: "React Success Sound Component",
    description: "Two soft mallet notes on a wooden bar, rising a fifth, for a saved or completed action.",
  },
  "error-sound": {
    title: "React Error Sound Component",
    description: "Two dull wooden knocks falling, each with a soft beat, for a failed action.",
  },
  "warning-sound": {
    title: "React Warning Sound Component",
    description: "Two even taps on a small glass block, for a heads-up that needs a look.",
  },
  "notify-sound": {
    title: "React Notify Sound Component",
    description: "A single small struck bell with a slow shimmer, for a new message or toast.",
  },
  "copy-sound": {
    title: "React Copy Sound Component",
    description: "Two quick rising glass ticks, for copying to the clipboard.",
  },
  "delete-sound": {
    title: "React Delete Sound Component",
    description: "A short paper crumple that drops away, for removing or trashing an item.",
  },
  "drop-sound": {
    title: "React Drop Sound Component",
    description: "A soft thud with a small bounce, for dropping a dragged item into place.",
  },
  "tick-sound": {
    title: "React Tick Sound Component",
    description: "A tiny dry metal tick, for counters, sliders, pickers and loading steps.",
  },
  "bell-sound": {
    title: "React Bell Sound Component",
    description: "A resonant brass bell chime with rich natural partials, for alarms, timers and reminders.",
  },
  "bubble-sound": {
    title: "React Bubble Sound Component",
    description: "A rounded liquid droplet pop, for incoming chat bubbles, reactions and comments.",
  },
  "burst-sound": {
    title: "React Burst Sound Component",
    description: "A celebratory triple-pop sparkle, for rewards, confetti celebrations and level-ups.",
  },
  "buzz-sound": {
    title: "React Buzz Sound Component",
    description: "A short low haptic buzz, for rejected input, validation errors or boundary collisions.",
  },
  "camera-sound": {
    title: "React Camera Sound Component",
    description: "A two-stroke mechanical shutter click: an initial mirror-flip click and a second curtain strike.",
  },
  "check-sound": {
    title: "React Check Sound Component",
    description: "A crisp tactile stroke and warm upward acoustic knock, for checking off a task.",
  },
  "chime-sound": {
    title: "React Chime Sound Component",
    description: "A three-note ascending arpeggio on tuned bells, for milestones and completions.",
  },
  "coin-sound": {
    title: "React Coin Sound Component",
    description: "A bright metallic coin chime with a high contact ping and long ringing overtone.",
  },
  "collapse-sound": {
    title: "React Collapse Sound Component",
    description: "An inward folding tone settling into a soft tap, for collapsing panels and closing drawers.",
  },
  "connect-sound": {
    title: "React Connect Sound Component",
    description: "A positive two-step connection chord, for connecting integrations, wallets and devices.",
  },
  "disconnect-sound": {
    title: "React Disconnect Sound Component",
    description: "A gentle downward release pop, for unlinking accounts or disconnecting devices.",
  },
  "dismiss-sound": {
    title: "React Dismiss Sound Component",
    description: "A quick airy flick that drops away, for dismissing toasts and notifications.",
  },
  "dock-sound": {
    title: "React Dock Sound Component",
    description: "A cushioned magnetic dock thump, for pinning side panels and minimizing windows.",
  },
  "expand-sound": {
    title: "React Expand Sound Component",
    description: "A gentle blooming whoosh opening outward, for expanding accordions, cards and sheets.",
  },
  "heart-sound": {
    title: "React Heart Sound Component",
    description: "A warm two-beat acoustic pulse, for likes, favorites and bookmark interactions.",
  },
  "lift-sound": {
    title: "React Lift Sound Component",
    description: "A soft lift click with rising resonance, for picking up or starting to drag an item.",
  },
  "lock-sound": {
    title: "React Lock Sound Component",
    description: "A solid mechanical latch engaging with a tumbler click and deep lock body thump.",
  },
  "ping-sound": {
    title: "React Ping Sound Component",
    description: "A pure high crystalline bell ring, for mentions, badges and live activity alerts.",
  },
  "pop-sound": {
    title: "React Pop Sound Component",
    description: "A rounded bubbly pop sweeping quickly upward, for chips, badges and notifications.",
  },
  "receive-sound": {
    title: "React Receive Sound Component",
    description: "Two soft descending mallet notes, for incoming chat messages and replies.",
  },
  "refresh-sound": {
    title: "React Refresh Sound Component",
    description: "A springy upward swirl with a soft release chime, for pull-to-refresh and feed updates.",
  },
  "reveal-sound": {
    title: "React Reveal Sound Component",
    description: "A soft upward glass flourish, for revealing hidden content, passwords and secret keys.",
  },
  "send-sound": {
    title: "React Send Sound Component",
    description: "An upward airy whoosh with a clean release tap, for sending messages and emails.",
  },
  "shutter-sound": {
    title: "React Shutter Sound Component",
    description: "A rapid mechanical aperture leaf snap with metallic body ring, for camera snapshots.",
  },
  "snap-sound": {
    title: "React Snap Sound Component",
    description: "A sharp mechanical latch click, for magnets, grid snapping and docking into place.",
  },
  "star-sound": {
    title: "React Star Sound Component",
    description: "A bright crystalline sparkle chime, for starring repositories and bookmarks.",
  },
  "swipe-sound": {
    title: "React Swipe Sound Component",
    description: "An airy whoosh with subtle friction contact, for gesture swipes, carousels and page turns.",
  },
  "switch-sound": {
    title: "React Switch Sound Component",
    description: "A tactile hardware rocker switch with a double micro-click, for toggle switches.",
  },
  "timer-sound": {
    title: "React Timer Sound Component",
    description: "A dry hollow woodblock pulse, for countdown timers, metronomes and turn-counters.",
  },
  "trash-sound": {
    title: "React Trash Sound Component",
    description: "A hollow wooden-metallic drop with a short textured rustle, for discarding an item.",
  },
  "unlock-sound": {
    title: "React Unlock Sound Component",
    description: "Two quick rising metal clicks, like a mechanical tumbler releasing, for unlocking.",
  },
  "whisper-sound": {
    title: "React Whisper Sound Component",
    description: "An ultra-soft acoustic puff, for subtle hover hints, tooltips and micro-badges.",
  },
};

function fitSearchCopy(value: string, max: number) {
  const text = value.replaceAll("\u2014", ",").replace(/\s+/g, " ").trim();
  return text.length <= max ? text : `${text.slice(0, max - 3).replace(/\s+\S*$/, "")}...`;
}

for (const { existingEntrySlug, entry } of webCatalogFamilies) {
  if (existingEntrySlug || componentSeo[entry.slug]) continue;
  componentSeo[entry.slug] = {
    title: fitSearchCopy(`React ${entry.name}`, SEO_TITLE_MAX),
    description: fitSearchCopy(entry.description, SEO_DESCRIPTION_MAX),
  };
}
