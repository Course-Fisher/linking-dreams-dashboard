import { createFileRoute } from "@tanstack/react-router";
import CoursesView from "#/features/shared/courses/views";

export const Route = createFileRoute("/_protected/admin/courses/")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div className="py-4">
			<CoursesView isAdmin />
		</div>
	);
}
