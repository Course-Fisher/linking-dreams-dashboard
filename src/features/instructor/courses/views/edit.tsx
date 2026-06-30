import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { BookXIcon } from "lucide-react";
import { LoadingArt } from "#/components/shared/course-illustrations";
import { EmptyState } from "#/components/shared/empty-state";
import { Button } from "#/components/ui/button";
import { CourseBuilderLayout } from "#/features/instructor/courses/components/course-builder/builder-layout";
import { getCourseOptions } from "#/features/instructor/courses/queries";

export function CourseEditPage({ courseId }: { courseId: string }) {
	const { data: course, isLoading } = useQuery(getCourseOptions(courseId));

	if (isLoading) {
		return (
			<EmptyState
				className="min-h-96"
				art={<LoadingArt />}
				title="Loading course…"
				description="Just a moment."
			/>
		);
	}

	if (!course) {
		return (
			<EmptyState
				className="min-h-96"
				icon={<BookXIcon />}
				title="Course not found"
				description="This course may have been removed, or you don't have access to it."
				action={
					<Button asChild>
						<Link to="/instructor/courses">Back to courses</Link>
					</Button>
				}
			/>
		);
	}

	return <CourseBuilderLayout course={course} courseId={courseId} />;
}
