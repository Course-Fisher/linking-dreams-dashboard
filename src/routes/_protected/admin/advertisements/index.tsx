import { createFileRoute } from "@tanstack/react-router";
import { AdvertisementsView } from "#/features/shared/advertisements/views";

export const Route = createFileRoute("/_protected/admin/advertisements/")({
	component: AdvertisementsView,
	staticData: {
		breadcrumb: "Advertisements",
	},
});
