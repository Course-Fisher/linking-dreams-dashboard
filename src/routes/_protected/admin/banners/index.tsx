import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import * as z from "zod";
import { BannersView } from "#/features/admin/banners/views";
import { searchDefaults } from "#/lib/search-defaults";

const searchSchema = z.object({
	q: z.string().catch("").default(""),
	status: z.enum(["all", "published", "draft"]).catch("all").default("all"),
});

export const Route = createFileRoute("/_protected/admin/banners/")({
	component: BannersView,
	validateSearch: searchSchema,
	search: {
		middlewares: [stripSearchParams(searchDefaults(searchSchema))],
	},
	staticData: {
		breadcrumb: "Banners",
	},
});
