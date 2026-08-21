import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { instructorNotificationsSearchSchema } from "#/features/instructor/notifications/schema";
import { InstructorNotificationsView } from "#/features/instructor/notifications/views";
import { searchDefaults } from "#/lib/search-defaults";

export const Route = createFileRoute("/_protected/instructor/notifications/")({
	component: InstructorNotificationsView,
	validateSearch: instructorNotificationsSearchSchema,
	search: {
		middlewares: [
			stripSearchParams(searchDefaults(instructorNotificationsSearchSchema)),
		],
	},
	staticData: {
		breadcrumb: ["Notifications"],
	},
});
