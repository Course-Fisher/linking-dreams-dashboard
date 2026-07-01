import { CourseForm } from "#/features/instructor/courses/components/course-form";

export function CourseCreatePage() {
	return (
		<div className="flex size-full flex-col gap-4">
			<CourseForm />
		</div>
	);
}
