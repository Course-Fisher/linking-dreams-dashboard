"use client";

import { MessagesSquareIcon } from "lucide-react";
import { ListCard } from "#/components/shared/list-card";
import type { ICourse } from "#/features/instructor/courses/types";
import { ReviewThread } from "#/features/shared/course-review/components/review-thread";
import type { ReviewRole } from "#/features/shared/course-review/services";

const role: ReviewRole = "instructor";

export function CourseReviewTab({
	course,
	courseId,
}: {
	course: ICourse;
	courseId: string;
}) {
	return (
		<ListCard
			fill={false}
			icon={<MessagesSquareIcon className="size-5" />}
			title="Review"
			description="Feedback and revenue-split negotiation for this course."
		>
			<ReviewThread
				role={role}
				courseId={courseId}
				status={course.status}
				splitPercentage={course.splitPercentage}
				isPublished={course.isPublished}
			/>
		</ListCard>
	);
}
