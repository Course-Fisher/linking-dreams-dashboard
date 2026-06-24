import { useQuery } from "@tanstack/react-query";

import { Spinner } from "#/components/ui/spinner";
import { CourseBuilderLayout } from "#/features/shared/courses/components/course-builder/builder-layout";
import { getCourseOptions } from "#/features/shared/courses/queries";

interface CourseEditPageProps {
	courseId: string;
	isAdmin?: boolean;
}

export function CourseEditPage({ courseId, isAdmin }: CourseEditPageProps) {
	const { data: course, isLoading } = useQuery(
		getCourseOptions(!!isAdmin, courseId),
	);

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

	return (
		<CourseBuilderLayout
			course={course}
			courseId={courseId}
			isAdmin={isAdmin}
		/>
	);
}
