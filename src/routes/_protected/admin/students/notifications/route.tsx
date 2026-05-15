import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/_protected/admin/students/notifications",
)({
	staticData: {
		breadcrumb: ["Students", "Notifications"],
	},
});
