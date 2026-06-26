import { createFileRoute } from "@tanstack/react-router";
import { CoursesView } from "#/features/admin/courses/views";

export const Route = createFileRoute("/_protected/admin/courses/")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div className="py-4">
			<CoursesView />
		</div>
	);
}
