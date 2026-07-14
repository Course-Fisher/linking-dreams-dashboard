import { createFileRoute } from "@tanstack/react-router";
import { UsersView } from "#/features/admin/organization/views";

export const Route = createFileRoute("/_protected/admin/users/")({
	component: UsersView,
	staticData: {
		breadcrumb: "Members",
	},
});
