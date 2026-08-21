import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { notificationsSearchSchema } from "#/features/admin/notifications/schema";
import { AdminNotificationsView } from "#/features/admin/notifications/views";
import { searchDefaults } from "#/lib/search-defaults";

export const Route = createFileRoute("/_protected/admin/notifications/")({
	component: AdminNotificationsView,
	validateSearch: notificationsSearchSchema,
	search: {
		middlewares: [stripSearchParams(searchDefaults(notificationsSearchSchema))],
	},
	staticData: {
		breadcrumb: ["Notifications"],
	},
});
