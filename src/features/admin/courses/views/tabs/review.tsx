"use client";

import { useState } from "react";
import { ListCard } from "#/components/shared/list-card";
import { Button } from "#/components/ui/button";
import {
	fromMinor,
	toMinor,
} from "#/features/admin/course-modules/components/price-split/money";
import { PriceSplitBar } from "#/features/admin/course-modules/components/price-split/price-split-bar";
import type { ICourse } from "#/features/admin/courses/types";
import { ReviewThread } from "#/features/shared/course-review/components/review-thread";
import { SetSplitDialog } from "#/features/shared/course-review/components/set-split-dialog";
import { useSetSplit } from "#/features/shared/course-review/mutations";
import type { ReviewRole } from "#/features/shared/course-review/services";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { formatMoney } from "#/lib/format";

const role: ReviewRole = "admin";

export function CourseReviewTab({
	course,
	courseId,
}: {
	course: ICourse;
	courseId: string;
}) {
	const [isSplitOpen, setIsSplitOpen] = useState(false);
	const canUpdate = useHasPermission("courses", "update");
	const setSplit = useSetSplit(courseId, {
		onSuccess: () => setIsSplitOpen(false),
	});

	const hasSplit = course.splitPercentage !== null;
	const percentage = Number(course.splitPercentage ?? 0);
	const coursePriceMinor = toMinor(course.price);
	const teacherMinor = Math.round(coursePriceMinor * (percentage / 100));
	const companyMinor = coursePriceMinor - teacherMinor;

	return (
		<ListCard
			title="Review"
			description="Feedback, revenue split, and the approve/reject decision for this course."
			action={
				!course.isFree &&
				canUpdate && (
					<Button
						size="sm"
						variant="outline"
						onClick={() => setIsSplitOpen(true)}
					>
						{hasSplit ? "Edit split" : "Set split"}
					</Button>
				)
			}
		>
			<div className="flex flex-col gap-4">
				{course.isFree ? (
					<p className="text-sm text-muted-foreground">
						This course is free, there's no revenue to split.
					</p>
				) : !hasSplit ? (
					<p className="text-sm text-muted-foreground">
						No split agreed yet, set one before publishing.
					</p>
				) : (
					<div className="flex flex-col gap-4">
						<PriceSplitBar
							segments={[
								{
									id: "teacher",
									label: `Teacher (${percentage}%)`,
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
									Teacher keeps per sale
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

				<ReviewThread
					role={role}
					courseId={courseId}
					status={course.status}
					splitPercentage={course.splitPercentage}
					isPublished={course.isPublished}
				/>
			</div>

			<SetSplitDialog
				isOpen={isSplitOpen}
				onOpenChange={setIsSplitOpen}
				isPending={setSplit.isPending}
				currentPercentage={course.splitPercentage}
				onConfirm={(pct) => setSplit.mutate(pct)}
			/>
		</ListCard>
	);
}
