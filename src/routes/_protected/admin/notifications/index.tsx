import { createFileRoute } from "@tanstack/react-router";
import { AdminNotificationsView } from "#/features/admin/notifications/views";

export const Route = createFileRoute("/_protected/admin/notifications/")({
	component: AdminNotificationsView,
	staticData: {
		breadcrumb: ["Notifications"],
	},
});
