import { createFileRoute } from "@tanstack/react-router";
import AdminFinanceView from "#/features/admin/finance/views";

export const Route = createFileRoute("/_protected/admin/finance/")({
	component: AdminFinanceView,
	staticData: {
		breadcrumb: ["Finance"],
	},
});
