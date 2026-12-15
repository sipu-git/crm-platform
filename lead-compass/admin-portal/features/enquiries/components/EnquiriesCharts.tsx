import { ArrowDownToLine, CheckCircle2, Clock3, Globe2, Megaphone, Handshake, Users, CalendarDays } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { EnquirySource, EnquirySummary } from "@/features/enquiries/types/enquiry.types";
import { formatEnquiryMonth } from "@/features/enquiries/utils/enquiry-month";

interface EnquiriesChartsProps {
  summary: EnquirySummary;
}

const SOURCES: Array<{ key: EnquirySource; label: string; icon: typeof Globe2 }> = [
  { key: "WEBSITE", label: "Website", icon: Globe2 },
  { key: "SOCIAL_MEDIA", label: "Social media", icon: Megaphone },
  { key: "REFERAL", label: "Referral", icon: Users },
  { key: "EVENT", label: "Event", icon: CalendarDays },
  { key: "WEBINAR", label: "Webinar", icon: CalendarDays },
  { key: "OTHER", label: "Other", icon: Handshake },
];

function SummaryCard({ label, value, detail, icon: Icon, tone }: {
  label: string;
  value: number;
  detail: string;
  icon: typeof Globe2;
  tone: string;
}) {
  return (
    <Card className="border-border/70">
      <CardContent className="flex items-start justify-between gap-3 p-4 md:p-5">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums tracking-tight">{value.toLocaleString()}</p>
          <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
        </div>
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${tone}`}><Icon className="h-5 w-5" /></span>
      </CardContent>
    </Card>
  );
}

export default function EnquiriesCharts({ summary }: EnquiriesChartsProps) {
  const month = new Date(`${formatEnquiryMonth()}-01T00:00:00`).toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const sourceRows = SOURCES.filter(({ key }) => (summary.bySource[key] ?? 0) > 0);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Total enquiries" value={summary.total} detail="In System" icon={ArrowDownToLine} tone="bg-primary/10 text-primary" />
        <SummaryCard label="Enquiries this month" value={summary.thisMonth.total} detail={month} icon={CalendarDays} tone="bg-violet-500/10 text-violet-600" />
        <SummaryCard label="Approved this month" value={summary.thisMonth.approved} detail={month} icon={CheckCircle2} tone="bg-emerald-500/10 text-emerald-600" />
        <SummaryCard label="In review this month" value={summary.thisMonth.inReview} detail={month} icon={Clock3} tone="bg-emerald-500/10 text-emerald-600" />
      </div>
    </div>
  );
}
