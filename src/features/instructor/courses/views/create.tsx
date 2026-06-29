import { Link } from "@tanstack/react-router";
import { ChevronLeftIcon } from "lucide-react";
import { CourseForm } from "#/features/instructor/courses/components/course-form";

export function CourseCreatePage() {
	return (
		<div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
			<Link
				to="/instructor/courses"
				className="inline-flex w-fit items-center gap-1 rounded-sm text-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
			>
				<ChevronLeftIcon className="size-4" />
				Back to courses
			</Link>
			<CourseForm />
		</div>
	);
}
