import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import * as z from "zod";
import { RefundsView } from "#/features/shared/refunds/views";
import { searchDefaults } from "#/lib/search-defaults";

const searchSchema = z.object({
	status: z
		.enum(["pending", "approved", "rejected"])
		.optional()
		.catch(undefined),
	refundId: z.string().optional().catch(undefined),
});

export const Route = createFileRoute("/_protected/admin/refunds/")({
	component: () => <RefundsView viewerRole="admin" />,
	validateSearch: searchSchema,
	search: {
		middlewares: [stripSearchParams(searchDefaults(searchSchema))],
	},
	staticData: {
		breadcrumb: "Refunds",
	},
});
