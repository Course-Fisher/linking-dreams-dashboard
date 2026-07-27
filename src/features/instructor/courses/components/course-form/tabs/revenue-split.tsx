import { ListCard } from "#/components/shared/list-card";
import {
	fromMinor,
	toMinor,
} from "#/features/admin/course-modules/components/price-split/money";
import { PriceSplitBar } from "#/features/admin/course-modules/components/price-split/price-split-bar";
import type { ICourse } from "#/features/instructor/courses/types";
import { formatMoney } from "#/lib/format";

export function RevenueSplitTab({ course }: { course: ICourse }) {
	const hasSplit = course.splitPercentage !== null;
	const percentage = Number(course.splitPercentage ?? 0);
	const coursePriceMinor = toMinor(course.price);
	const teacherMinor = Math.round(coursePriceMinor * (percentage / 100));
	const companyMinor = coursePriceMinor - teacherMinor;

	return (
		<ListCard
			title="Revenue split"
			description="The share of every full-price enrollment you keep, as agreed with the platform. Set by the admin team."
		>
			{course.isFree ? (
				<p className="text-sm text-muted-foreground">
					This course is free, there's no revenue to split.
				</p>
			) : !hasSplit ? (
				<p className="text-sm text-muted-foreground">
					No split agreed yet, the admin team will set one before
					publishing.
				</p>
			) : (
				<div className="flex flex-col gap-4">
					<PriceSplitBar
						segments={[
							{
								id: "teacher",
								label: `You (${percentage}%)`,
								minor: teacherMinor,
							},
							{
								id: "company",
								label: `Company (${100 - percentage}%)`,
								minor: companyMinor,
							},
						]}
						targetMinor={coursePriceMinor}
					/>
					<div className="grid grid-cols-2 gap-4 rounded-lg border bg-muted/30 p-4">
						<div className="flex flex-col gap-1">
							<span className="text-xs text-muted-foreground">
								You keep per sale
							</span>
							<span className="text-lg font-bold tabular-nums">
								{formatMoney(fromMinor(teacherMinor))}
							</span>
						</div>
						<div className="flex flex-col gap-1">
							<span className="text-xs text-muted-foreground">
								Company keeps per sale
							</span>
							<span className="text-lg font-bold tabular-nums">
								{formatMoney(fromMinor(companyMinor))}
							</span>
						</div>
					</div>
				</div>
			)}
		</ListCard>
	);
}
