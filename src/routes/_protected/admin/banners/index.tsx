import { createFileRoute } from "@tanstack/react-router";
import { BannersView } from "#/features/admin/banners/views";

export const Route = createFileRoute("/_protected/admin/banners/")({
	component: BannersView,
	staticData: {
		breadcrumb: "Banners",
	},
});
