import { createFileRoute } from "@tanstack/react-router";
import { CoursesView } from "#/features/instructor/courses/views";

export const Route = createFileRoute("/_protected/instructor/courses/")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div className="py-4">
			<CoursesView />
		</div>
	);
}
