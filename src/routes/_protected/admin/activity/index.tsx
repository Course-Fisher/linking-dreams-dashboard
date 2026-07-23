import { createFileRoute } from "@tanstack/react-router";
import { AdminActivityView } from "#/features/admin/activity/views";

export const Route = createFileRoute("/_protected/admin/activity/")({
	component: AdminActivityView,
	staticData: {
		breadcrumb: ["Activity log"],
	},
});
