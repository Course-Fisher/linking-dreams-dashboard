import { UsersIcon } from "lucide-react";
import { TrendAreaChart } from "#/components/shared/charts";
import { momTrend } from "#/components/shared/stat-card";
import type { EnrollmentTrendPoint } from "../../types";

interface EnrollmentTrendChartProps {
	data: EnrollmentTrendPoint[];
}

/** New enrollments per month as a gradient area with a MoM delta. */
export function EnrollmentTrendChart({ data }: EnrollmentTrendChartProps) {
	return (
		<TrendAreaChart
			title="Enrollment Trend"
			description="New enrollments over time"
			icon={UsersIcon}
			colorVar="--chart-3"
			delta={momTrend(data.map((d) => ({ amount: String(d.count) })))}
			data={data.map((d) => ({ label: d.month, value: d.count }))}
		/>
	);
}
