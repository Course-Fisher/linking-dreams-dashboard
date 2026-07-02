import { ChartColumnIcon } from "lucide-react";
import { CategoryBarChart } from "#/components/shared/charts";

interface TotalVisitorsProps {
	data: { courseId: number; courseTitle: string; amount: string }[];
}

const TotalVisitorsChart = ({ data }: TotalVisitorsProps) => (
	<CategoryBarChart
		title="Revenue by Course"
		description="Revenue breakdown across courses"
		icon={ChartColumnIcon}
		colorVar="--chart-2"
		valueFormat={(n) => `$${n.toLocaleString()}`}
		data={data.map((d) => ({ label: d.courseTitle, value: Number(d.amount) }))}
	/>
);

export default TotalVisitorsChart;
