import { TrendingUpIcon } from "lucide-react";
import { TrendAreaChart } from "#/components/shared/charts";
import { momTrend } from "#/components/shared/stat-card";

interface RevenueTrendChartProps {
	data: { month: string; amount: string }[];
}

const RevenueTrendChart = ({ data }: RevenueTrendChartProps) => (
	<TrendAreaChart
		title="Revenue Trend"
		description="Monthly revenue over time"
		icon={TrendingUpIcon}
		colorVar="--chart-1"
		valueFormat={(n) => `$${n.toLocaleString()}`}
		delta={momTrend(data)}
		data={data.map((d) => ({ label: d.month, value: Number(d.amount) }))}
	/>
);

export default RevenueTrendChart;
