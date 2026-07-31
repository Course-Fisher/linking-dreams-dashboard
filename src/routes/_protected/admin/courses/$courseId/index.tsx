import { createFileRoute } from "@tanstack/react-router";
import { CourseOverviewPage } from "#/features/admin/courses/views/overview";

export const Route = createFileRoute("/_protected/admin/courses/$courseId/")({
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
