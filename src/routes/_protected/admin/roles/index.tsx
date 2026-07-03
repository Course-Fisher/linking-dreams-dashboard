import { createFileRoute } from "@tanstack/react-router";
import { RolesView } from "#/features/admin/organization/views";

export const Route = createFileRoute("/_protected/admin/roles/")({
	component: RolesView,
	staticData: {
		breadcrumb: "Roles",
	},
});
