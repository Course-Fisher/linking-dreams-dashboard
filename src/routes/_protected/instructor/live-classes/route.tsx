import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/instructor/live-classes")({
	staticData: {
		breadcrumb: ["Live Classes"],
	},
});
