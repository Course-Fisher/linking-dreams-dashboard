import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/admin/live-classes")({
	staticData: {
		breadcrumb: ["Live Classes"],
	},
});
