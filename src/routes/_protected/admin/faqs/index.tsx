import { createFileRoute } from "@tanstack/react-router";
import { FaqsView } from "#/features/admin/faqs/views";

export const Route = createFileRoute("/_protected/admin/faqs/")({
	component: FaqsView,
	staticData: {
		breadcrumb: "FAQs",
	},
});
