import { useQuery } from "@tanstack/react-query";
import { Spinner } from "#/components/ui/spinner";
import { CourseBuilderLayout } from "#/features/instructor/courses/components/course-builder/builder-layout";
import { getCourseOptions } from "#/features/instructor/courses/queries";

export function CourseEditPage({ courseId }: { courseId: string }) {
	const { data: course, isLoading } = useQuery(getCourseOptions(courseId));

	if (isLoading) {
		return (
			<div className="flex items-center justify-center min-h-96">
				<Spinner className="size-8" />
			</div>
		);
	}

	if (!course) {
		return (
			<div className="text-center py-8 text-muted-foreground">
				Course not found
			</div>
		);
	}

	return <CourseBuilderLayout course={course} courseId={courseId} />;
}
