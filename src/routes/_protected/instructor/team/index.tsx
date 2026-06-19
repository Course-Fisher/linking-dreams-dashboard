// dashboard/src/routes/_protected/instructor/team/index.tsx
import { createFileRoute } from "@tanstack/react-router";
import { TeamView } from "#/features/shared/organization/views";

export const Route = createFileRoute("/_protected/instructor/team/")({
	component: TeamView,
	staticData: {
		breadcrumb: "Team",
	},
});
