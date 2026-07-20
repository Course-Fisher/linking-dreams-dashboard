import { createFileRoute } from "@tanstack/react-router";
import { LegalView } from "#/features/admin/settings/views/legal";

export const Route = createFileRoute("/_protected/admin/legal/terms")({
	component: RouteComponent,
	staticData: {
		breadcrumb: ["Legal", "Terms of use"],
	},
});

function RouteComponent() {
	return <LegalView doc="terms" />;
}
