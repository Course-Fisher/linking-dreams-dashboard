import { createFileRoute } from "@tanstack/react-router";
import AdminStudentsView from "#/features/admin/students/views";

export const Route = createFileRoute("/_protected/admin/students/")({
	component: RouteComponent,
});
function RouteComponent() {
	return (
		<div className="py-4">
			<AdminStudentsView />
		</div>
	);
}
