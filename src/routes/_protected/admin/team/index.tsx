// dashboard/src/routes/_protected/admin/team/index.tsx
import { createFileRoute } from "@tanstack/react-router";
import { TeamView } from "#/features/admin/organization/views";

export const Route = createFileRoute("/_protected/admin/team/")({
	component: TeamView,
	staticData: {
		breadcrumb: "Team",
	},
});
