import { createFileRoute } from "@tanstack/react-router";
import { SettingsView } from "#/features/admin/settings/views";

export const Route = createFileRoute("/_protected/admin/settings/")({
	component: SettingsView,
	staticData: { breadcrumb: "Settings" },
});
