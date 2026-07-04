import { ListCard } from "#/components/shared/list-card";
import { CourseForm } from "#/features/instructor/courses/components/course-form";

export function CourseCreatePage() {
	return (
		<ListCard
			title="Create Course"
			description="Start with the basics — you can add curriculum, media and pricing after."
		>
			<CourseForm />
		</ListCard>
	);
}
