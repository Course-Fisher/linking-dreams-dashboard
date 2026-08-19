import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { advertisementsSearchSchema } from "#/features/shared/advertisements/schema";
import { AdvertisementsView } from "#/features/shared/advertisements/views";
import { searchDefaults } from "#/lib/search-defaults";

export const Route = createFileRoute("/_protected/admin/advertisements/")({
	component: AdvertisementsView,
	validateSearch: advertisementsSearchSchema,
	search: {
		middlewares: [
			stripSearchParams(searchDefaults(advertisementsSearchSchema)),
		],
	},
	staticData: {
		breadcrumb: "Advertisements",
	},
});
