import { createFileRoute } from "@tanstack/react-router";
import { TransactionsView } from "#/features/shared/transactions/views";

export const Route = createFileRoute("/_protected/admin/transactions/")({
	component: TransactionsView,
	staticData: {
		breadcrumb: "Transactions",
	},
});
