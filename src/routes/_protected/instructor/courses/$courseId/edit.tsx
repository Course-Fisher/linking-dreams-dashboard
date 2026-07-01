import { createFileRoute } from "@tanstack/react-router";
import { CourseEditPage } from "#/features/instructor/courses/views";

export const Route = createFileRoute(
	"/_protected/instructor/courses/$courseId/edit",
)({
	component: RouteComponent,
	staticData: {
		breadcrumb: () => ["Edit"],
	},
});

function RouteComponent() {
	const { courseId } = Route.useParams();

	return (
		// 5rem = chrome above/around this page that isn't part of it: 4rem
		// header + 1rem bottom padding from the instructor shell's content
		// wrapper. Keep in sync if that shell changes.
		<div className="flex flex-col gap-4 py-4 lg:h-[calc(100svh-6rem)] lg:min-h-0">
			<CourseEditPage courseId={courseId} />
		</div>
	);
}
