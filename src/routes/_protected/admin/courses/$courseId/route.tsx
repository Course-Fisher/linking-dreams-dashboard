import { createFileRoute } from "@tanstack/react-router";
import { getCourseOptions } from "#/features/admin/courses/queries";

export const Route = createFileRoute("/_protected/admin/courses/$courseId")({
	// Prefetch the course so the breadcrumb can show its title instead of the
	// raw id. Failure falls back to a generic label (the page's own query
	// surfaces the error).
	loader: async ({ context, params }) => {
		try {
			const course = await context.queryClient.ensureQueryData(
				getCourseOptions(params.courseId),
			);
			return { title: course.title };
		} catch {
			return { title: undefined };
		}
	},
	staticData: {
		breadcrumb: (match) => [
			(match.loaderData as { title?: string } | undefined)?.title ?? "Course",
		],
	},
});
