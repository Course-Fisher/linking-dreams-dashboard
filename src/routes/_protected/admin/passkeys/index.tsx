import { createFileRoute } from "@tanstack/react-router";
import { PasskeysPage } from "#/components/shared/passkeys-page";

export const Route = createFileRoute("/_protected/admin/passkeys/")({
	component: PasskeysPage,
	staticData: {
		breadcrumb: "Passkeys",
	},
});
