import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/_protected/admin/instructors/$instructorId/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { instructorId } = Route.useParams();
	return <div>{instructorId}</div>;
}
