import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { BookOpenIcon, PlusIcon } from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Skeleton } from "#/components/ui/skeleton";
import { CourseReadinessBadge } from "#/features/shared/courses/components/readiness-badge";
import { getInstructorDashboardCoursesOptions } from "../queries";

const PREVIEW_LIMIT = 6;

export function YourCourses() {
	const { data, isLoading } = useQuery(
		getInstructorDashboardCoursesOptions({ limit: PREVIEW_LIMIT }),
	);

	if (isLoading) {
		return (
			<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
				<Skeleton className="h-20" />
				<Skeleton className="h-20" />
				<Skeleton className="h-20" />
			</div>
		);
	}

	const courses = data?.data ?? [];

	if (courses.length === 0) {
		return (
			<div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-8 text-center">
				<p className="text-muted-foreground text-sm">
					You haven't created a course yet.
				</p>
				<Button asChild size="sm">
					<Link to="/instructor/courses/create">
						<PlusIcon /> Create your first course
					</Link>
				</Button>
			</div>
		);
	}

	return (
		<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
			{courses.map((course) => (
				<Link
					key={course.id}
					to="/instructor/courses/$courseId"
					params={{ courseId: course.id }}
					className="flex items-center gap-3 rounded-lg border bg-card p-3 transition-colors hover:border-foreground/20 hover:bg-accent/40"
				>
					{course.thumbnail ? (
						<img
							src={course.thumbnail}
							alt=""
							className="size-11 shrink-0 rounded-md object-cover"
						/>
					) : (
						<span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
							<BookOpenIcon className="size-4" />
						</span>
					)}
					<span className="min-w-0 flex-1">
						<span className="block truncate font-medium text-sm">
							{course.title}
						</span>
						<span className="text-muted-foreground text-xs">
							{course.sectionsCount ?? 0} sections
						</span>
					</span>
					{course.isPublished ? (
						<Badge variant="success">Live</Badge>
					) : (
						<CourseReadinessBadge course={course} linkToNextStep={false} />
					)}
				</Link>
			))}
		</div>
	);
}
