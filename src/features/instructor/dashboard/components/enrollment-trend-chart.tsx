import { CartesianGrid, Line, LineChart, XAxis } from "recharts";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import {
	type ChartConfig,
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from "#/components/ui/chart";

interface EnrollmentTrendChartProps {
	data: { month: string; count: number }[];
}

const chartConfig = {
	enrollments: {
		label: "Enrollments",
		color: "var(--chart-3)",
	},
} satisfies ChartConfig;

const EnrollmentTrendChart = ({ data }: EnrollmentTrendChartProps) => {
	const total = data.reduce((acc, curr) => acc + curr.count, 0);

	return (
		<Card>
			<CardHeader>
				<CardTitle>Enrollment Trend</CardTitle>
				<CardDescription>New enrollments over time</CardDescription>
			</CardHeader>
			<CardContent>
				<div className="mb-4 text-3xl font-bold tracking-tight">
					{total.toLocaleString()}
				</div>
				<ChartContainer config={chartConfig} className="aspect-auto h-62.5 w-full">
					<LineChart
						accessibilityLayer
						data={data}
						margin={{ left: 12, right: 12 }}
					>
						<CartesianGrid vertical={false} />
						<XAxis
							dataKey="month"
							tickLine={false}
							axisLine={false}
							tickMargin={8}
							minTickGap={32}
						/>
						<ChartTooltip
							content={
								<ChartTooltipContent className="w-37.5" />
							}
						/>
						<Line
							dataKey="count"
							type="monotone"
							stroke="var(--color-chart-3)"
							strokeWidth={2}
							dot={false}
						/>
					</LineChart>
				</ChartContainer>
			</CardContent>
		</Card>
	);
};

export default EnrollmentTrendChart;
