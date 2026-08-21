import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import * as z from "zod";
import { TransactionsView } from "#/features/shared/transactions/views";
import { searchDefaults } from "#/lib/search-defaults";

const searchSchema = z.object({
	status: z
		.enum(["pending", "completed", "failed", "refunded"])
		.optional()
		.catch(undefined),
	transactionId: z.string().optional().catch(undefined),
});

export const Route = createFileRoute("/_protected/admin/transactions/")({
	component: TransactionsView,
	validateSearch: searchSchema,
	search: {
		middlewares: [stripSearchParams(searchDefaults(searchSchema))],
	},
	staticData: {
		breadcrumb: "Transactions",
	},
});
