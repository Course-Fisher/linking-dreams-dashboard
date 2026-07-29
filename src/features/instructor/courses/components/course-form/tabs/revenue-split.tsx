import { Cell, Pie, PieChart } from "recharts";
import { ListCard } from "#/components/shared/list-card";
import {
	type ChartConfig,
	ChartContainer,
	ChartLegend,
	ChartLegendContent,
	ChartTooltip,
	ChartTooltipContent,
} from "#/components/ui/chart";
import {
	fromMinor,
	toMinor,
} from "#/features/admin/course-modules/components/price-split/money";
import type { ICourse } from "#/features/instructor/courses/types";
import { formatMoney } from "#/lib/format";

export function RevenueSplitTab({ course }: { course: ICourse }) {
	const hasSplit = course.splitPercentage !== null;
	const percentage = Number(course.splitPercentage ?? 0);
	const coursePriceMinor = toMinor(course.price);
	const teacherMinor = Math.round(coursePriceMinor * (percentage / 100));
	const companyMinor = coursePriceMinor - teacherMinor;

	const chartConfig = {
		teacher: { label: "Teacher", color: "var(--price-split-1)" },
		company: { label: "Company", color: "var(--price-split-2)" },
	} satisfies ChartConfig;

	const chartData = [
		{ name: "teacher", value: percentage, amount: fromMinor(teacherMinor) },
		{
			name: "company",
			value: 100 - percentage,
			amount: fromMinor(companyMinor),
		},
	];

	return (
		<ListCard
			title="Revenue split"
			description="The share of every full-price enrollment you keep, as agreed with the platform. Set by the admin team."
		>
			{course.isFree ? (
				<p className="flex flex-1 items-center justify-center py-8 text-sm text-muted-foreground">
					This course is free, there's no revenue to split.
				</p>
			) : !hasSplit ? (
				<p className="flex flex-1 items-center justify-center py-8 text-sm text-muted-foreground">
					No split agreed yet, the admin team will set one before publishing.
				</p>
			) : (
				<div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-6 py-6">
					<div className="relative">
						<ChartContainer
							config={chartConfig}
							className="mx-auto aspect-square w-full max-w-[340px]"
						>
							<PieChart>
								<ChartTooltip
									content={
										<ChartTooltipContent
											formatter={(value, name) => [`${value}%`, name]}
										/>
									}
								/>
								<Pie
									data={chartData}
									dataKey="value"
									nameKey="name"
									innerRadius={90}
									outerRadius={130}
									paddingAngle={2}
									strokeWidth={0}
								>
									{chartData.map((entry) => (
										<Cell
											key={entry.name}
											fill={`var(--color-${entry.name})`}
										/>
									))}
								</Pie>
								<ChartLegend
									content={<ChartLegendContent />}
									verticalAlign="bottom"
								/>
							</PieChart>
						</ChartContainer>
						<div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
							<span className="text-3xl font-bold tabular-nums">
								{formatMoney(fromMinor(teacherMinor))}
							</span>
							<span className="mt-0.5 text-xs text-muted-foreground">
								You keep per sale
							</span>
						</div>
					</div>
					<div className="grid w-full max-w-xs grid-cols-2 gap-4 rounded-lg border bg-muted/30 p-4">
						<div className="flex flex-col items-center gap-0.5">
							<span className="text-xs text-muted-foreground">Your share</span>
							<span className="text-lg font-bold tabular-nums">
								{formatMoney(fromMinor(teacherMinor))}
							</span>
							<span className="text-xs text-muted-foreground">
								({percentage}%)
							</span>
						</div>
						<div className="flex flex-col items-center gap-0.5">
							<span className="text-xs text-muted-foreground">
								Company share
							</span>
							<span className="text-lg font-bold tabular-nums">
								{formatMoney(fromMinor(companyMinor))}
							</span>
							<span className="text-xs text-muted-foreground">
								({100 - percentage}%)
							</span>
						</div>
					</div>
				</div>
			)}
		</ListCard>
	);
}
