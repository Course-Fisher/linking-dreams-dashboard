import { createFileRoute } from "@tanstack/react-router";
import { CourseOverviewPage } from "#/features/instructor/courses/views/overview";

export const Route = createFileRoute(
	"/_protected/instructor/courses/$courseId/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { courseId } = Route.useParams();

	return (
		<div className="flex flex-col gap-4 py-4">
			<CourseOverviewPage courseId={courseId} />
		</div>
	);
}
