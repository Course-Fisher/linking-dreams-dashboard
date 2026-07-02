import { createFileRoute } from "@tanstack/react-router";
import { CourseDetailsPage } from "#/features/admin/courses/views";

export const Route = createFileRoute("/_protected/admin/courses/$courseId/")({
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
