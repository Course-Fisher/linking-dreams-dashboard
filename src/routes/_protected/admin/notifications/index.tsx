import { createFileRoute } from "@tanstack/react-router";
import { notificationsSearchSchema } from "#/features/admin/notifications/schema";
import { AdminNotificationsView } from "#/features/admin/notifications/views";

export const Route = createFileRoute("/_protected/admin/notifications/")({
	component: AdminNotificationsView,
	validateSearch: notificationsSearchSchema,
	staticData: {
		breadcrumb: ["Notifications"],
	},
});
