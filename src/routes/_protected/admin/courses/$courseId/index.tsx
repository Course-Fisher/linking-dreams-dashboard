import { createFileRoute } from "@tanstack/react-router";
import { CourseDetailPage } from "#/features/admin/courses/views/course-detail";

export const Route = createFileRoute("/_protected/admin/courses/$courseId/")({
	component: RouteComponent,
});

function RouteComponent() {
	const { courseId } = Route.useParams();

	return <CourseDetailPage courseId={courseId} />;
}
