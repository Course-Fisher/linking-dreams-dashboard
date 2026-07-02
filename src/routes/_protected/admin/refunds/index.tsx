import { createFileRoute } from "@tanstack/react-router";
import { RefundsView } from "#/features/shared/refunds/views";

export const Route = createFileRoute("/_protected/admin/refunds/")({
	component: () => <RefundsView viewerRole="admin" />,
	staticData: {
		breadcrumb: "Refunds",
	},
});
