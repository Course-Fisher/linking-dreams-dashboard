import { TrendingUpIcon } from "lucide-react";
import { TrendAreaChart } from "#/components/shared/charts";
import { momTrend } from "#/components/shared/stat-card";
import { formatMoney } from "#/lib/format";
import type { MonthlyRevenuePoint } from "../../types";

interface RevenueTrendChartProps {
	data: MonthlyRevenuePoint[];
}

/** Monthly revenue as a gradient area with a MoM delta. Shared by both roles. */
export function RevenueTrendChart({ data }: RevenueTrendChartProps) {
	return (
		<TrendAreaChart
			title="Revenue Trend"
			description="Monthly revenue over time"
			icon={TrendingUpIcon}
			colorVar="--chart-1"
			valueFormat={formatMoney}
			delta={momTrend(data)}
			data={data.map((d) => ({ label: d.month, value: Number(d.amount) }))}
		/>
	);
}
