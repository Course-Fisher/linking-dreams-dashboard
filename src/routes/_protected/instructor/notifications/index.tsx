import { createFileRoute } from "@tanstack/react-router";
import { InstructorNotificationsView } from "#/features/instructor/notifications/views";

export const Route = createFileRoute("/_protected/instructor/notifications/")({
	component: InstructorNotificationsView,
	staticData: {
		breadcrumb: ["Notifications"],
	},
});
