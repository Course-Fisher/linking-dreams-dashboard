import { createFileRoute } from "@tanstack/react-router";
import { TeamView } from "#/features/instructor/organization/views";

export const Route = createFileRoute("/_protected/instructor/team/")({
	component: TeamView,
	staticData: {
		breadcrumb: "Team",
	},
});
