import { ChartColumnIcon } from "lucide-react";
import { CategoryBarChart } from "#/components/shared/charts";

interface RevenueByCourseChartProps {
	data: { courseId: number; courseTitle: string; amount: string }[];
}

const RevenueByCourseChart = ({ data }: RevenueByCourseChartProps) => (
	<CategoryBarChart
		title="Revenue by Course"
		description="Revenue breakdown across your courses"
		icon={ChartColumnIcon}
		colorVar="--chart-2"
		valueFormat={(n) => `$${n.toLocaleString()}`}
		data={data.map((d) => ({ label: d.courseTitle, value: Number(d.amount) }))}
	/>
);

export default RevenueByCourseChart;
