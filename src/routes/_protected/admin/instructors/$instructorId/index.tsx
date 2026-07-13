import { createFileRoute } from "@tanstack/react-router";
import { InstructorDetailView } from "#/features/admin/instructors/views/detail";

export const Route = createFileRoute(
	"/_protected/admin/instructors/$instructorId/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { instructorId } = Route.useParams();
	return <InstructorDetailView instructorId={instructorId} />;
}
