import { ChartColumnIcon } from "lucide-react";
import { CategoryBarChart } from "#/components/shared/charts";
import type { CourseRevenuePoint } from "../../types";

interface RevenueByCourseChartProps {
	data: CourseRevenuePoint[];
	/** Copy differs by role ("across courses" vs "across your courses"). */
	description?: string;
}

/** Per-course revenue breakdown as vertical bars. */
export function RevenueByCourseChart({
	data,
	description = "Revenue breakdown across courses",
}: RevenueByCourseChartProps) {
	return (
		<CategoryBarChart
			title="Revenue by Course"
			description={description}
			icon={ChartColumnIcon}
			colorVar="--chart-2"
			valueFormat={(n) => `$${n.toLocaleString()}`}
			data={data.map((d) => ({
				label: d.courseTitle,
				value: Number(d.amount),
			}))}
		/>
	);
}
