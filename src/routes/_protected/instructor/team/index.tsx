import { createFileRoute } from "@tanstack/react-router";
import { TeamView } from "#/features/shared/organization/views";

export const Route = createFileRoute("/_protected/instructor/team/")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div className="py-4">
			<TeamView />
		</div>
	);
}
