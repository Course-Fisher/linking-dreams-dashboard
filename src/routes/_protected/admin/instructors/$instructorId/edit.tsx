import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/_protected/admin/instructors/$instructorId/edit",
)({
	component: RouteComponent,
	staticData: {
		breadcrumb: "Edit",
	},
});

function RouteComponent() {
	const { instructorId } = Route.useParams();
	return <div className="py-4">{instructorId}</div>;
}
