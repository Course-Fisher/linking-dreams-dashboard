import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { EmptyState } from "#/components/shared/empty-state";
import { LoadingArt } from "#/components/shared/empty-state-art";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { CourseBuilderLayout } from "#/features/instructor/courses/components/course-builder/builder-layout";
import { getCourseOptions } from "#/features/instructor/courses/queries";
import { CourseNotFoundArt } from "#/features/shared/courses/components/course-illustrations";

export function CourseEditPage({ courseId }: { courseId: string }) {
	const { data: course, isLoading } = useQuery(getCourseOptions(courseId));

	// Loading / not-found share the builder's full-height card frame so the
	// shell stays identical across states instead of a bare centered art.
	if (isLoading) {
		return (
			<Card className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
				<EmptyState
					className="flex-1"
					art={<LoadingArt />}
					title="Loading course…"
				/>
			</Card>
		);
	}

	if (!course) {
		return (
			<Card className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
				<EmptyState
					className="flex-1"
					art={<CourseNotFoundArt />}
					title="Course not found"
					action={
						<Button asChild>
							<Link to="/instructor/courses">Back to courses</Link>
						</Button>
					}
				/>
			</Card>
		);
	}

	return <CourseBuilderLayout course={course} courseId={courseId} />;
}
