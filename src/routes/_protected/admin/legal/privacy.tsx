import { createFileRoute } from "@tanstack/react-router";
import { LegalView } from "#/features/admin/settings/views/legal";

export const Route = createFileRoute("/_protected/admin/legal/privacy")({
	component: RouteComponent,
	staticData: {
		breadcrumb: ["Legal", "Privacy policy"],
	},
});

function RouteComponent() {
	return <LegalView doc="privacy" />;
}
