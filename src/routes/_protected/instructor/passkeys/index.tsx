import { createFileRoute } from "@tanstack/react-router";
import { PasskeysPage } from "#/components/shared/passkeys-page";

export const Route = createFileRoute("/_protected/instructor/passkeys/")({
	component: PasskeysPage,
	staticData: {
		breadcrumb: "Passkeys",
	},
});
