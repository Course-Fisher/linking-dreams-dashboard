import { createFileRoute } from "@tanstack/react-router";
import InstructorNotificationsView from "#/features/instructor/students/views/notifications";

export const Route = createFileRoute(
	"/_protected/instructor/notifications/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div>
			<InstructorNotificationsView />
		</div>
	);
}
