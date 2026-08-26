import { useQueryClient } from "@tanstack/react-query";
import {
	coursesKeys,
	sectionsKeys,
} from "#/features/instructor/courses/constants";
import { useUpdateCourse } from "#/features/instructor/courses/mutations";
import type { ICourse } from "#/features/instructor/courses/types";
import { CoursePricingForm } from "#/features/shared/courses/components/pricing-form";

const FORM_ID = "course-pricing-form";

export function PricingTab({ course }: { course: ICourse }) {
	const queryClient = useQueryClient();

	const updateMutation = useUpdateCourse(() => {
		queryClient.invalidateQueries({ queryKey: coursesKeys.detail(course.id) });
		queryClient.invalidateQueries({ queryKey: sectionsKeys.all });
	});

	return (
		<CoursePricingForm
			course={course}
			locked={course.isPublished}
			isPending={updateMutation.isPending}
			formId={FORM_ID}
			onSubmit={(data) => updateMutation.mutate({ id: course.id, data })}
		/>
	);
}
