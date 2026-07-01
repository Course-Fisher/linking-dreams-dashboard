import { createFileRoute } from "@tanstack/react-router";
import { RefundsView } from "#/features/shared/refunds/views";

export const Route = createFileRoute("/_protected/instructor/refunds/")({
	component: RouteComponent,
	staticData: {
		breadcrumb: "Refunds",
	},
});

function RouteComponent() {
	return <RefundsView viewerRole="instructor" />;
}
