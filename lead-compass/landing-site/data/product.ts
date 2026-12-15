import {
  Activity,
  BarChart3,
  BellRing,
  Building2,
  CalendarDays,
  Check,
  CircleDollarSign,
  ClipboardList,
  FileText,
  Headset,
  Mail,
  MessageSquareText,
  Network,
  Settings2,
  ShieldCheck,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";

export type ProductModule = {
  name: string;
  description: string;
  icon: LucideIcon;
  tone: string;
};

export const productModules: ProductModule[] = [
  {
    name: "Enquiries & leads",
    description: "Capture, qualify, assign, and follow every opportunity from first touch.",
    icon: Network,
    tone: "lavender",
  },
  {
    name: "Companies & contacts",
    description: "Keep people, accounts, and project context connected in one place.",
    icon: Building2,
    tone: "peach",
  },
  {
    name: "Deals & pipeline",
    description: "Move work through clear stages with a shared, drag-and-drop pipeline.",
    icon: BarChart3,
    tone: "mint",
  },
  {
    name: "Conversations",
    description: "Bring email history and AI-assisted replies into the customer record.",
    icon: MessageSquareText,
    tone: "mint",
  },
  {
    name: "Activities & calendar",
    description: "Turn next steps into tasks, events, and timely follow-ups.",
    icon: CalendarDays,
    tone: "yellow",
  },
  {
    name: "Invoices & revenue",
    description: "Create invoices from customer work and track payment status.",
    icon: CircleDollarSign,
    tone: "rose",
  },
  {
    name: "Role-based dashboards",
    description: "Give each team a focused view of performance and priorities.",
    icon: BarChart3,
    tone: "mint",
  },
  {
    name: "Team & permissions",
    description: "Invite teammates and keep access aligned with their role.",
    icon: Users,
    tone: "mint",
  },
  {
    name: "Audit & notifications",
    description: "See important changes and keep the team in sync as work moves.",
    icon: BellRing,
    tone: "peach",
  },
  {
    name: "Workspace settings",
    description: "Manage profile, preferences, imports, and workspace details.",
    icon: Settings2,
    tone: "lavender",
  },
  {
    name: "AI sales assistant",
    description: "Summarize conversations and draft helpful customer replies.",
    icon: Sparkles,
    tone: "yellow",
  },
  {
    name: "Client workspace",
    description: "Offer client users a focused dashboard for shared business activity.",
    icon: Headset,
    tone: "rose",
  },
];

export const lifecycle = [
  {
    number: "01",
    title: "Capture",
    description: "Bring enquiries in and give each new opportunity a clear owner.",
    icon: ClipboardList,
    tone: "lavender",
  },
  {
    number: "02",
    title: "Understand",
    description: "Connect the people, company, conversation, and activity around it.",
    icon: Users,
    tone: "peach",
  },
  {
    number: "03",
    title: "Move forward",
    description: "Track deal progress, assign next steps, and follow the pipeline.",
    icon: Activity,
    tone: "mint",
  },
  {
    number: "04",
    title: "Deliver & grow",
    description: "Create invoices, review outcomes, and build the next relationship.",
    icon: FileText,
    tone: "mint",
  },
];

export const workflowRows = [
  {
    title: "New enquiry received",
    detail: "Website form · 2 min ago",
    state: "New",
    icon: Mail,
    tone: "lavender",
  },
  {
    title: "Discovery call scheduled",
    detail: "Today · 2:30 PM",
    state: "Calendar",
    icon: CalendarDays,
    tone: "peach",
  },
  {
    title: "Proposal sent to Northstar",
    detail: "Enterprise plan · $12,400",
    state: "Proposal",
    icon: FileText,
    tone: "mint",
  },
  {
    title: "Follow-up task completed",
    detail: "Alex Morgan · just now",
    state: "Done",
    icon: Check,
    tone: "mint",
  },
];

export const trustNotes = [
  "Role-aware workspaces",
  "Connected customer records",
  "A clear view of every next step",
];

export const privacyNote = {
  title: "Clarity at every level",
  text: "Role-based access, team visibility, and an audit trail help everyone work with confidence.",
  icon: ShieldCheck,
};
