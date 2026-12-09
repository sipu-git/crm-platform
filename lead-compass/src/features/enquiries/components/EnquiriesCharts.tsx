import { BarChart } from "@mui/x-charts/BarChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { EnquirySummary } from "@/features/enquiries/types/enquiry.types";
import { STATUS_META, STATUS_ORDER } from "@/features/enquiries/utils/enquiries.constants";

interface EnquiriesChartsProps {
  summary: EnquirySummary;
}

const SUMMARY_VALUE_BY_STATUS = {
  PENDING: "pending",
  IN_REVIEW: "inReview",
  APPROVED: "approved",
  REJECTED: "rejected",
} as const;

const STATUS_BAR_COLORS = {
  PENDING: "#EA8A12",
  IN_REVIEW: "#4F46E5",
  APPROVED: "#059669",
  REJECTED: "#E11D48",
} as const;

export default function EnquiriesCharts({ summary }: EnquiriesChartsProps) {
  const chartData = STATUS_ORDER.map((status) => ({
    status: STATUS_META[status].label,
    count: summary[SUMMARY_VALUE_BY_STATUS[status]],
    fill: STATUS_BAR_COLORS[status],
  }));
  const statusLabels = chartData.map(({ status }) => status);
  const maxCount = Math.max(...chartData.map(({ count }) => count), 0);
  const series = chartData.map((entry, index) => ({
    id: entry.status,
    label: entry.status,
    data: chartData.map((_, rowIndex) => rowIndex === index ? entry.count : null),
    color: entry.fill,
    stack: "enquiry-status",
    barLabel: "value" as const,
    barLabelPlacement: "outside" as const,
    valueFormatter: (value: number | null) => value == null ? "" : `${value} enquiries`,
  }));

  return (
    <Card className="border-border/70">
      <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
        <div>
          <CardTitle className="text-sm font-semibold">Enquiries by status</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">Current enquiry distribution</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-xs text-muted-foreground">Total enquiries</p>
          <p className="text-xl font-semibold tabular-nums">{summary.total}</p>
        </div>
      </CardHeader>
      <CardContent className="pt-2">
        <BarChart
          height={300}
          layout="horizontal"
          series={series}
          yAxis={[{ scaleType: "band", data: statusLabels, width: 100, categoryGapRatio: 0.6 }]}
          xAxis={[{ min: 0, max: Math.max(1, Math.ceil(maxCount * 1.2)), tickMinStep: 1 }]} 
          grid={{ vertical: true }}
          hideLegend
          margin={{ left: 4, right: 44, top: 16, bottom: 16 }}
          sx={{
            "& .MuiChartsAxis-tickLabel": { fill: "var(--muted-foreground)", fontSize: 12 },
            "& .MuiChartsAxis-line": { stroke: "rgba(148, 163, 184, 0.35)" },
            "& .MuiChartsGrid-line": { stroke: "var(--border)", strokeDasharray: "3 3" },
          }}
          aria-label="Enquiry counts by status"
        />
      </CardContent>
    </Card>
  );
}
