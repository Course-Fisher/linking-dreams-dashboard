import { createFileRoute } from "@tanstack/react-router";
import { ShowcaseView } from "#/features/admin/showcase/views";

export const Route = createFileRoute("/_protected/admin/showcase/")({
	component: ShowcaseView,
	staticData: {
		breadcrumb: "Showcase",
	},
});
