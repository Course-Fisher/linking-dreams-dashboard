import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/_protected/instructor/students/notifications",
)({
	staticData: {
		breadcrumb: ["Students", "Notifications"],
	},
});
