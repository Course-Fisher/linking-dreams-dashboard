import { createFileRoute } from "@tanstack/react-router";
import CourseDetailsView from "#/features/common/views/courses/details";

export const Route = createFileRoute("/_protected/admin/courses/$courseId/")({
	component: RouteComponent,
});

function RouteComponent() {
	const { courseId } = Route.useParams();

	return (
		<div>
			<CourseDetailsView courseId={courseId} isAdmin />
		</div>
	);
}
