import { useQueryClient } from "@tanstack/react-query";
import { coursesKeys, sectionsKeys } from "#/features/admin/courses/constants";
import { useUpdateCourse } from "#/features/admin/courses/mutations";
import type { ICourse } from "#/features/admin/courses/types";
import { CoursePricingForm } from "#/features/shared/courses/components/pricing-form";
import { useHasPermission } from "#/features/shared/organization/use-permission";

const FORM_ID = "course-pricing-form";

export function PricingTab({ course }: { course: ICourse }) {
	const queryClient = useQueryClient();
	const canUpdate = useHasPermission("courses", "update");

	const updateMutation = useUpdateCourse(() => {
		queryClient.invalidateQueries({ queryKey: coursesKeys.detail(course.id) });
		queryClient.invalidateQueries({ queryKey: sectionsKeys.all });
	});

	return (
		<CoursePricingForm
			course={course}
			locked={course.isPublished || !canUpdate}
			lockedReason={
				course.isPublished
					? undefined
					: "You don't have permission to change this course's pricing."
			}
			isPending={updateMutation.isPending}
			formId={FORM_ID}
			onSubmit={(data) => updateMutation.mutate({ id: course.id, data })}
		/>
	);
}
