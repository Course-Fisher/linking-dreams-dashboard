import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/_protected/instructor/students/$studentId/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { studentId } = Route.useParams();
	return <div className="py-4">{studentId}</div>;
}
