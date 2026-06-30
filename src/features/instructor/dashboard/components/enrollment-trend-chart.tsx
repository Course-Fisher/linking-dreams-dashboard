import { UsersIcon } from "lucide-react";
import { TrendAreaChart } from "#/components/shared/charts";
import { momTrend } from "#/components/shared/stat-card";

interface EnrollmentTrendChartProps {
	data: { month: string; count: number }[];
}

const EnrollmentTrendChart = ({ data }: EnrollmentTrendChartProps) => (
	<TrendAreaChart
		title="Enrollment Trend"
		description="New enrollments over time"
		icon={UsersIcon}
		colorVar="--chart-3"
		delta={momTrend(data.map((d) => ({ amount: String(d.count) })))}
		data={data.map((d) => ({ label: d.month, value: d.count }))}
	/>
);

export default EnrollmentTrendChart;
