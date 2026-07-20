import { createFileRoute } from "@tanstack/react-router";
import { ContactView } from "#/features/admin/settings/views/contact";

export const Route = createFileRoute("/_protected/admin/contact/")({
	component: ContactView,
	staticData: {
		breadcrumb: "Contact information",
	},
});
