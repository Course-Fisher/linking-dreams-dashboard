import { createFileRoute } from "@tanstack/react-router";
import InstructorStudentsView from "#/features/instructor/students/views";

export const Route = createFileRoute("/_protected/instructor/students/")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div className="py-4">
			<InstructorStudentsView />
		</div>
	);
}
