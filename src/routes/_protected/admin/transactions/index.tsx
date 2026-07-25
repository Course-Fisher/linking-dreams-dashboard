import { createFileRoute } from "@tanstack/react-router";
import * as z from "zod";
import { TransactionsView } from "#/features/shared/transactions/views";

const searchSchema = z.object({
	status: z
		.enum(["pending", "completed", "failed", "refunded"])
		.optional()
		.catch(undefined),
	transactionId: z.string().optional().catch(undefined),
});

export const Route = createFileRoute("/_protected/admin/transactions/")({
	component: TransactionsView,
	validateSearch: (search) => searchSchema.parse(search),
	staticData: {
		breadcrumb: "Transactions",
	},
});
