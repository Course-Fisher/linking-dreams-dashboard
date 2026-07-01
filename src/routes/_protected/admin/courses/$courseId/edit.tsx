import { createFileRoute } from "@tanstack/react-router";
import { CourseEditPage } from "#/features/admin/courses/views";

export const Route = createFileRoute(
	"/_protected/admin/courses/$courseId/edit",
)({
	component: RouteComponent,
	staticData: {
		breadcrumb: (match) => [`Edit: ${match.params.courseId}`],
	},
});

function RouteComponent() {
	const { courseId } = Route.useParams();
	return (
		// Matches the instructor course-edit route's height treatment — see its
		// comment for the chrome breakdown; keep in sync if the shell changes.
		<div className="flex flex-col gap-4 py-4 lg:h-[calc(100svh-10rem)] lg:min-h-0">
			<CourseEditPage courseId={courseId} />
		</div>
	);
}
