import { createFileRoute } from "@tanstack/react-router";
import { CourseDetailsPage } from "#/features/instructor/courses/views";

export const Route = createFileRoute(
	"/_protected/instructor/courses/$courseId/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { courseId } = Route.useParams();
	return (
		<div className="py-4">
			<CourseDetailsPage courseId={courseId} />
		</div>
	);
}
