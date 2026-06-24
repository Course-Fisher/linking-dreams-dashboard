import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/instructor/enrollments")({
	staticData: {
		breadcrumb: ["Enrollments"],
	},
});
