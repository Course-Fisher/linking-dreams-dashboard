import { createFileRoute } from "@tanstack/react-router";
import CourseDetailsView from "#/features/shared/courses/views/details";

export const Route = createFileRoute(
	"/_protected/instructor/courses/$courseId/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { courseId } = Route.useParams();

	return (
		<div className="py-4">
			<CourseDetailsView courseId={courseId} />
		</div>
	);
}
