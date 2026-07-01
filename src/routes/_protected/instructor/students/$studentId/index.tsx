import { createFileRoute } from "@tanstack/react-router";
import { StudentDetailView } from "#/features/instructor/students/views/detail";

export const Route = createFileRoute(
	"/_protected/instructor/students/$studentId/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { studentId } = Route.useParams();
	return <StudentDetailView studentId={studentId} />;
}
