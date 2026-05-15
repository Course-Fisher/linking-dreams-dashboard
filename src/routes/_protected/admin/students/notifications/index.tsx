import { createFileRoute } from "@tanstack/react-router";
import AdminNotificationsView from "#/features/admin/notifications/notifications-view";

export const Route = createFileRoute(
	"/_protected/admin/students/notifications/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div>
			<AdminNotificationsView />
		</div>
	);
}
