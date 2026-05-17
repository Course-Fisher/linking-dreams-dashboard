import { createFileRoute } from "@tanstack/react-router";

import { AdminTransactionsView } from "#/features/admin/transactions/views";

export const Route = createFileRoute("/_protected/admin/transactions/")({
	component: AdminTransactionsView,
});
