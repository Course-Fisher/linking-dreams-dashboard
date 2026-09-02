"use client";

import { ListCard } from "#/components/shared/list-card";
import { ReviewThread } from "#/features/shared/course-review/components/review-thread";
import type { ReviewRole } from "#/features/shared/course-review/services";

const role: ReviewRole = "instructor";

export function CourseReviewTab({ courseId }: { courseId: string }) {
	return (
		<ListCard
			title="Review"
			description="Feedback and the approve/reject decision for this course."
			scrollBody={false}
		>
			<ReviewThread role={role} courseId={courseId} />
		</ListCard>
	);
}
