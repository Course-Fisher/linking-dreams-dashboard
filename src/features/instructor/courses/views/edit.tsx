import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { BookXIcon } from "lucide-react";
import { Button } from "#/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import { Skeleton } from "#/components/ui/skeleton";
import { CourseBuilderLayout } from "#/features/instructor/courses/components/course-builder/builder-layout";
import { getCourseOptions } from "#/features/instructor/courses/queries";

export function CourseEditPage({ courseId }: { courseId: string }) {
	const { data: course, isLoading } = useQuery(getCourseOptions(courseId));

	if (isLoading) {
		return (
			<div className="flex flex-col gap-4">
				<Skeleton className="h-4 w-32" />
				<div className="flex flex-col gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
					<div className="flex flex-col gap-2">
						<Skeleton className="h-6 w-56" />
						<Skeleton className="h-4 w-48" />
					</div>
					<Skeleton className="h-9 w-full sm:w-24" />
				</div>
				<div className="flex flex-col gap-4 lg:flex-row lg:gap-6">
					<div className="hidden w-56 shrink-0 flex-col gap-2 lg:flex">
						{Array.from({ length: 6 }).map((_, i) => (
							// biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholders
							<Skeleton key={i} className="h-9 w-full" />
						))}
					</div>
					<Skeleton className="h-96 min-w-0 flex-1" />
				</div>
			</div>
		);
	}

	if (!course) {
		return (
			<Empty className="min-h-96">
				<EmptyHeader>
					<EmptyMedia variant="icon">
						<BookXIcon />
					</EmptyMedia>
					<EmptyTitle>Course not found</EmptyTitle>
					<EmptyDescription>
						This course may have been removed, or you don't have access to it.
					</EmptyDescription>
				</EmptyHeader>
				<EmptyContent>
					<Button asChild>
						<Link to="/instructor/courses">Back to courses</Link>
					</Button>
				</EmptyContent>
			</Empty>
		);
	}

	return <CourseBuilderLayout course={course} courseId={courseId} />;
}
