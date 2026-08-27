import { useState } from "react";
import { Pie, PieChart } from "recharts";
import { ListCard } from "#/components/shared/list-card";
import { Button } from "#/components/ui/button";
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
import type { ICourse } from "#/features/admin/courses/types";
import { SetSplitDialog } from "#/features/shared/course-review/components/set-split-dialog";
import { useSetSplit } from "#/features/shared/course-review/mutations";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { formatMoney } from "#/lib/format";

export function RevenueSplitTab({ course }: { course: ICourse }) {
	const [isOpen, setIsOpen] = useState(false);
	const canUpdate = useHasPermission("courses", "update");
	const setSplit = useSetSplit(course.id, {
		onSuccess: () => setIsOpen(false),
	});

	const hasSplit = course.splitPercentage != null;
	const percentage = Number(course.splitPercentage ?? 0);
	const listPriceMinor = toMinor(course.price);
	const discountedMinor = toMinor(course.discountedPrice);
	const payableMinor =
		discountedMinor > 0 && discountedMinor < listPriceMinor
			? discountedMinor
			: listPriceMinor;
	const teacherMinor = Math.round(payableMinor * (percentage / 100));
	const companyMinor = payableMinor - teacherMinor;

	const chartConfig = {
		teacher: { label: "Teacher", color: "var(--price-split-1)" },
		company: { label: "Company", color: "var(--price-split-2)" },
	} satisfies ChartConfig;

	const chartData = [
		{
			name: "teacher",
			value: percentage,
			fill: "var(--color-teacher)",
		},
		{
			name: "company",
			value: 100 - percentage,
			fill: "var(--color-company)",
		},
	];

	return (
		<ListCard
			title="Revenue split"
			description="The share of every enrollment the teacher keeps, as agreed outside the app. Calculated on the price a student actually pays, the discounted price when one is set. Feeds the teacher's ledger in Finance."
			action={
				canUpdate && (
					<Button size="sm" variant="outline" onClick={() => setIsOpen(true)}>
						{hasSplit ? "Edit split" : "Set split"}
					</Button>
				)
			}
		>
			{course.isFree ? (
				<p className="flex flex-1 items-center justify-center py-8 text-sm text-muted-foreground">
					This course is free, there's no revenue to split.
				</p>
			) : !hasSplit ? (
				<p className="flex flex-1 items-center justify-center py-8 text-sm text-muted-foreground">
					No split agreed yet, set one before publishing.
				</p>
			) : (
				<div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-6 py-6">
					<ChartContainer
						config={chartConfig}
						className="mx-auto aspect-square max-h-[300px] w-full"
					>
						<PieChart>
							<ChartTooltip
								cursor={false}
								content={
									<ChartTooltipContent
										hideLabel
										formatter={(value, name) => [`${value}% `, name]}
									/>
								}
							/>
							<Pie data={chartData} dataKey="value" nameKey="name" />
							<ChartLegend
								content={<ChartLegendContent />}
								verticalAlign="bottom"
							/>
						</PieChart>
					</ChartContainer>
					<div className="grid w-full max-w-xs grid-cols-2 gap-4 rounded-lg border bg-muted/30 p-4">
						<div className="flex flex-col items-center gap-0.5">
							<span className="text-xs text-muted-foreground">
								Teacher share
							</span>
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

			<SetSplitDialog
				isOpen={isOpen}
				onOpenChange={setIsOpen}
				isPending={setSplit.isPending}
				currentPercentage={course.splitPercentage}
				onConfirm={(pct) => setSplit.mutate(pct)}
			/>
		</ListCard>
	);
}
