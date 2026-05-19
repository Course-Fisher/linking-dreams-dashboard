import { createFileRoute } from "@tanstack/react-router";
import AdminInstructorsView from "#/features/admin/instructors/views";

export const Route = createFileRoute("/_protected/admin/instructors/")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div className="py-4">
			<AdminInstructorsView />
		</div>
	);
}
