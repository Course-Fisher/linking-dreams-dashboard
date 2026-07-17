import { createFileRoute } from "@tanstack/react-router";
import { getCourseOptions } from "#/features/instructor/courses/queries";

export const Route = createFileRoute(
	"/_protected/instructor/courses/$courseId",
)({
	// Prefetch the course so the breadcrumb shows its title, not the raw id.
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
