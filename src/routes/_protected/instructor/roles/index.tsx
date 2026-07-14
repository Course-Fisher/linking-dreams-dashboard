import { createFileRoute } from "@tanstack/react-router";
import { RolesView } from "#/features/instructor/organization/views";

export const Route = createFileRoute("/_protected/instructor/roles/")({
	component: RolesView,
	staticData: {
		breadcrumb: "Roles",
	},
});
